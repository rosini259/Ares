import { seedDatabase, createId, type Database } from './seed'
import { ids } from './ids'

const database: Database = seedDatabase()

export { createId, ids }

export function getDatabase(): Database {
  return database
}

export function resetDatabase(): void {
  const fresh = seedDatabase()
  Object.assign(database, fresh)
}
