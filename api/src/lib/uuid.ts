import { v7 as uuidv7 } from 'uuid'

/**
 * Generate a UUID (using UUIDv7).
 */
export function generateUuid(): string {
  return uuidv7()
}
