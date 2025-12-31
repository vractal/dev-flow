import { writeFile, mkdir, access, readFile } from 'fs/promises'
import { join, extname } from 'path'
import type { MultiPartData } from 'h3'

const UPLOAD_PATH = 'public/uploads'

async function ensureDir(dir: string) {
  try {
    await access(dir)
  } catch {
    await mkdir(dir, { recursive: true })
  }
}

function generateFilename(originalName: string): string {
  const ext = extname(originalName)
  const baseName = originalName.replace(ext, '').replace(/[^a-zA-Z0-9-_]/g, '_')
  const timestamp = Date.now()
  return `${baseName}-${timestamp}${ext}`
}

export async function saveFile(
  file: MultiPartData,
  type: 'images' | 'documents'
): Promise<{ title: string; url: string; thumb?: string }> {
  const filename = generateFilename(file.filename || 'file')

  if (type === 'images') {
    const imagesDir = join(process.cwd(), UPLOAD_PATH, 'images')
    const thumbsDir = join(imagesDir, 'thumbs')

    await ensureDir(imagesDir)
    await ensureDir(thumbsDir)

    const filePath = join(imagesDir, filename)
    const thumbPath = join(thumbsDir, filename)

    // Save original file
    await writeFile(filePath, file.data)

    // For now, use the same file as thumb (can add sharp later for resizing)
    await writeFile(thumbPath, file.data)

    return {
      title: file.filename || '',
      url: `/uploads/images/${filename}`,
      thumb: `/uploads/images/thumbs/${filename}`,
    }
  } else {
    const docsDir = join(process.cwd(), UPLOAD_PATH, 'documents')
    await ensureDir(docsDir)

    const filePath = join(docsDir, filename)
    await writeFile(filePath, file.data)

    return {
      title: file.filename || '',
      url: `/uploads/documents/${filename}`,
    }
  }
}

// Optional S3 upload (when configured)
export async function uploadToS3(
  filePath: string,
  targetKey: string
): Promise<void> {
  const config = useRuntimeConfig()

  if (!config.spacesKey || !config.spacesSecret) {
    // S3 not configured, skip
    return
  }

  // Dynamic import to avoid requiring AWS SDK when not used
  try {
    const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3')

    const s3Client = new S3Client({
      endpoint: process.env.STORAGE_BUCKET_ENDPOINT,
      region: 'us-east-1',
      credentials: {
        accessKeyId: config.spacesKey,
        secretAccessKey: config.spacesSecret,
      },
    })

    const fileData = await readFile(filePath)

    await s3Client.send(
      new PutObjectCommand({
        Bucket: config.defaultStorageBucket,
        Key: targetKey,
        Body: fileData,
        ACL: 'public-read',
      })
    )
  } catch (error) {
    console.warn('S3 upload skipped (SDK not installed or error):', error)
  }
}
