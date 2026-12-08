import jwt from 'jsonwebtoken'

export function authGuard(req, res, next) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Provide a Bearer token.',
    })
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is missing.',
    })
  }

  try {
    const secret = process.env.JWT_SECRET
    if (!secret) {
      throw new Error('JWT_SECRET is not configured')
    }
    const decoded = jwt.verify(token, secret)
    req.user = {
      id: decoded.id,
      role: decoded.role,
    }
    return next()
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    })
  }
}
