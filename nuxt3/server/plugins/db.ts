import mongoose from 'mongoose'

export default defineNitroPlugin(async () => {
  const config = useRuntimeConfig()

  // Enable mongoose debug to see actual queries
  mongoose.set('debug', (collectionName: string, method: string, query: any) => {
    console.log(`[Mongoose] ${collectionName}.${method}`, JSON.stringify(query).slice(0, 200))
  })

  try {
    await mongoose.connect(config.mongodbUri, {
      // Connection pool settings
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    })
    console.log('MongoDB connected successfully')
    console.log('MongoDB connection state:', mongoose.connection.readyState)
  } catch (error) {
    console.error('MongoDB connection error:', error)
  }
})
