import { saveFile } from '~/server/utils/upload'

export default defineEventHandler(async (event) => {
  const formData = await readMultipartFormData(event)

  if (!formData || !formData.length) {
    throw createError({
      statusCode: 400,
      message: 'No file provided',
    })
  }

  const file = formData.find((f) => f.name === 'file')

  if (!file || !file.data) {
    throw createError({
      statusCode: 400,
      message: 'No file found in request',
    })
  }

  try {
    const result = await saveFile(file, 'documents')
    setResponseStatus(event, 201)
    return result
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || 'Upload failed',
    })
  }
})
