import bcrypt from 'bcryptjs'

/**
 * Hashes a plaintext password using bcrypt.
 * @param password - The plaintext password to hash.
 * @returns Promise<string> - The hashed password.
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10
  return bcrypt.hash(password, saltRounds)
}

/**
 * Compares a plaintext password with a bcrypt hash.
 * @param password - The plaintext password to compare.
 * @param hash - The bcrypt hash to compare against.
 * @returns Promise<boolean> - True if the password matches the hash, else false.
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash)
}
