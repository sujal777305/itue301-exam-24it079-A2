import crypto from 'node:crypto'

export const users = []

export function createUser({ name, email, passwordHash, role = 'patient' }) {
  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash,
    role,
  }
  users.push(user)
  return user
}

export function findUserByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase()
  return users.find((user) => user.email === normalized) || null
}

export function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}
