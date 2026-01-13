import { MongoMemoryServer } from 'mongodb-memory-server'

let mongoServer: MongoMemoryServer | null = null

export async function startTestDatabase(): Promise<string> {
  mongoServer = await MongoMemoryServer.create()
  const uri = mongoServer.getUri()
  return uri
}

export async function stopTestDatabase(): Promise<void> {
  if (mongoServer) {
    await mongoServer.stop()
    mongoServer = null
  }
}

export function getTestDatabaseUri(): string {
  if (!mongoServer) {
    throw new Error('Test database not started. Call startTestDatabase() first.')
  }
  return mongoServer.getUri()
}
