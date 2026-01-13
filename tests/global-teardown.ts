import { FullConfig } from '@playwright/test'
import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function globalTeardown(config: FullConfig) {
  console.log('\n🧹 Cleaning up test environment...\n')

  // Stop Nuxt process
  const nuxtProcess = (global as any).__NUXT_PROCESS__
  if (nuxtProcess) {
    console.log('   Stopping Nuxt server...')
    nuxtProcess.kill('SIGTERM')

    // Wait a bit then force kill if still running
    await new Promise(resolve => setTimeout(resolve, 2000))
    try {
      nuxtProcess.kill('SIGKILL')
    } catch {
      // Process already dead
    }
  }

  // Stop MongoDB Memory Server
  const mongoServer = (global as any).__MONGO_SERVER__
  if (mongoServer) {
    console.log('   Stopping MongoDB Memory Server...')
    await mongoServer.stop()
  }

  // Clean up temp env file
  const envTestPath = path.join(__dirname, '../.env.test')
  if (fs.existsSync(envTestPath)) {
    fs.unlinkSync(envTestPath)
  }

  console.log('\n✅ Cleanup complete!\n')
}

export default globalTeardown
