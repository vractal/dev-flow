import { MongoMemoryServer } from 'mongodb-memory-server'
import { chromium, FullConfig } from '@playwright/test'
import { spawn, ChildProcess, execSync } from 'child_process'
import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let mongoServer: MongoMemoryServer
let nuxtProcess: ChildProcess

// Kill any process on a given port
function killProcessOnPort(port: number): void {
  try {
    const result = execSync(`lsof -ti :${port}`, { encoding: 'utf8' })
    const pids = result.trim().split('\n').filter(Boolean)
    for (const pid of pids) {
      try {
        execSync(`kill -9 ${pid}`)
        console.log(`   Killed lingering process ${pid} on port ${port}`)
      } catch {
        // Process already dead
      }
    }
  } catch {
    // No process on port
  }
}

// Test user credentials
export const TEST_USER = {
  email: 'test@devflow.test',
  password: 'TestPassword123!',
  name: 'Test User',
}

async function globalSetup(config: FullConfig) {
  console.log('\n🚀 Starting test environment...\n')

  // 0. Pre-cleanup: Kill any lingering processes
  console.log('🧹 Pre-cleanup: checking for lingering processes...')
  killProcessOnPort(3000)  // Nuxt dev server
  killProcessOnPort(24678) // Nuxt HMR WebSocket

  // 1. Start MongoDB Memory Server
  console.log('📦 Starting MongoDB Memory Server...')
  mongoServer = await MongoMemoryServer.create()
  const mongoUri = mongoServer.getUri()
  console.log(`   MongoDB running at: ${mongoUri}`)

  // 2. Start Nuxt dev server with test database
  console.log('🖥️  Starting Nuxt dev server...')

  // Create clean environment without existing MONGODB_URI
  const cleanEnv = { ...process.env }
  delete cleanEnv.MONGODB_URI
  delete cleanEnv.NUXT_MONGODB_URI

  nuxtProcess = spawn('yarn', ['dev'], {
    cwd: path.join(__dirname, '..'),
    env: {
      ...cleanEnv,
      MONGODB_URI: mongoUri,
      NUXT_MONGODB_URI: mongoUri, // Nuxt 3 uses NUXT_ prefix for runtime config
      NODE_ENV: 'test',
    },
    stdio: ['pipe', 'pipe', 'pipe'],
  })

  // Log Nuxt output for debugging
  nuxtProcess.stdout?.on('data', (data: Buffer) => {
    const output = data.toString()
    if (output.includes('MongoDB') || output.includes('error') || output.includes('Error')) {
      console.log(`   [Nuxt] ${output.trim()}`)
    }
  })
  nuxtProcess.stderr?.on('data', (data: Buffer) => {
    const output = data.toString()
    if (output.includes('MongoDB') || output.includes('error') || output.includes('Error')) {
      console.log(`   [Nuxt Error] ${output.trim()}`)
    }
  })

  // Store process for teardown
  ;(global as any).__NUXT_PROCESS__ = nuxtProcess
  ;(global as any).__MONGO_SERVER__ = mongoServer

  // Wait for server to be ready
  await waitForServer('http://localhost:3000', 120000)
  console.log('   Nuxt server ready!\n')

  // 3. Register a new user through the UI
  console.log('📝 Registering test user...')
  const browser = await chromium.launch()
  const page = await browser.newPage()

  await page.goto('http://localhost:3000/register')
  await page.waitForLoadState('networkidle')

  // Fill registration form (Nome, Email, Senha)
  await page.fill('input[placeholder="Nome"]', TEST_USER.name)
  await page.fill('input[placeholder="Email"]', TEST_USER.email)
  await page.fill('input[placeholder="Senha"]', TEST_USER.password)

  // Submit registration
  await page.click('button[type="submit"]')

  // Wait for the spinner to appear (indicates form submission started)
  await page.waitForTimeout(500)

  // Check for error message
  const errorMessage = await page.locator('.error-message').textContent().catch(() => null)
  if (errorMessage) {
    console.error(`   Registration error: ${errorMessage}`)
  }

  // Registration auto-logs in and redirects to /admin
  // Wait for redirect (registration + auto-login)
  try {
    await page.waitForURL(url => !url.pathname.includes('/register') && !url.pathname.includes('/login'), { timeout: 30000 })
    console.log(`   Registered and logged in! Redirected to: ${page.url()}`)
  } catch (e) {
    // Take screenshot for debugging
    await page.screenshot({ path: 'tests/debug-registration-failed.png' })
    console.log(`   Current URL: ${page.url()}`)
    console.log(`   Page content: ${await page.content().then(c => c.substring(0, 500))}`)
    throw e
  }

  // 4. Complete onboarding (create organization)
  console.log('🏢 Completing onboarding...')
  const onboardingOverlay = page.locator('.onboarding-overlay')
  if (await onboardingOverlay.isVisible({ timeout: 3000 }).catch(() => false)) {
    // Click "Continuar" on first screen
    await page.click('button:has-text("Continuar")')

    // Fill organization form
    await page.fill('input[placeholder="Nome da Organização"]', 'Test Organization')
    await page.fill('input[placeholder="Descrição"]', 'Test organization for E2E tests')

    // Click "Criar Organização"
    await page.click('button:has-text("Criar Organização")')

    // Wait for onboarding to close
    await onboardingOverlay.waitFor({ state: 'hidden', timeout: 10000 })
    console.log('   Organization created!')
  }

  // 5. Save authentication state
  const storageStatePath = path.join(__dirname, '../playwright/.auth/user.json')
  fs.mkdirSync(path.dirname(storageStatePath), { recursive: true })
  await page.context().storageState({ path: storageStatePath })
  console.log('   Authentication state saved!\n')

  await browser.close()

  console.log('✅ Test environment ready!\n')
}

async function waitForServer(url: string, timeout: number): Promise<void> {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    try {
      const response = await fetch(url)
      if (response.ok || response.status === 404) {
        return
      }
    } catch {
      // Server not ready yet
    }
    await new Promise(resolve => setTimeout(resolve, 1000))
  }
  throw new Error(`Server at ${url} did not start within ${timeout}ms`)
}

export default globalSetup
