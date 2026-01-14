import mongoose from 'mongoose'
import { existsSync } from 'fs'
import { resolve } from 'path'

// Import all models to register them with mongoose
// This is required for production builds where tree-shaking removes unused imports
import '~/server/models/ApiToken'
import '~/server/models/Card'
import '~/server/models/Comment'
import '~/server/models/Folder'
import '~/server/models/Note'
import '~/server/models/Organization'
import '~/server/models/Profile'
import '~/server/models/Project'
import '~/server/models/Report'
import '~/server/models/TimeEntry'

export default defineNitroPlugin(async () => {
  const config = useRuntimeConfig()

  // Enable mongoose debug to see actual queries
  mongoose.set('debug', (collectionName: string, method: string, query: any) => {
    console.log(`[Mongoose] ${collectionName}.${method}`, JSON.stringify(query).slice(0, 200))
  })

  // Build connection options
  const connectionOptions: mongoose.ConnectOptions = {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  }

  // Load TLS certificate if it exists (for DigitalOcean managed MongoDB)
  const certPaths = [
    resolve(process.cwd(), 'ca-certificate-mongo.crt'),
    resolve('/app', 'ca-certificate-mongo.crt'), // Docker path
  ]

  for (const certPath of certPaths) {
    if (existsSync(certPath)) {
      console.log(`Loading MongoDB TLS certificate from: ${certPath}`)
      connectionOptions.tls = true
      connectionOptions.tlsCAFile = certPath
      break
    }
  }

  try {
    await mongoose.connect(config.mongodbUri, connectionOptions)
    console.log('MongoDB connected successfully')
    console.log('MongoDB connection state:', mongoose.connection.readyState)
  } catch (error) {
    console.error('MongoDB connection error:', error)
  }
})
