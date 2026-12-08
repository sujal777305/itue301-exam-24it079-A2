import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { createUser, findUserByEmail, sanitizeUser } from '../data/store.js'

const SALT_ROUNDS = 10

function signToken(user) {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not configured')
  }
  return jwt.sign({ id: user.id, role: user.role }, secret, {
    expiresIn: '1h',
  })
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {}

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name is required.',
      })
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Email is required.',
      })
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()
    if (findUserByEmail(normalizedEmail)) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
    // Registration always creates patient accounts; client-provided roles are ignored.
    const user = createUser({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'patient',
    })

    const token = signToken(user)
    return res.status(201).json({
      success: true,
      data: {
        user: sanitizeUser(user),
        token,
      },
    })
  } catch (err) {
    return next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {}

    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      })
    }

    const user = findUserByEmail(email)
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const token = signToken(user)
    return res.status(200).json({
      success: true,
      data: {
        user: sanitizeUser(user),
        token,
      },
    })
  } catch (err) {
    return next(err)
  }
}
