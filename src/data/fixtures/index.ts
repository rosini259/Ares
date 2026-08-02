import { seedDatabase, createId, type Database } from './seed'

const database: Database = seedDatabase()

export { createId }

export function getDatabase(): Database {
  return database
}

export function resetDatabase(): void {
  const fresh = seedDatabase()
  Object.assign(database, fresh)
}
