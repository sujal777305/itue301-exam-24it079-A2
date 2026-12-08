import cors from 'cors'
import express from 'express'
import { requestLogger } from './middleware/requestLogger.js'
import appointmentRoutes from './routes/appointmentRoutes.js'
import authRoutes from './routes/authRoutes.js'
import doctorRoutes from './routes/doctorRoutes.js'

const app = express()

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  }),
)
app.use(express.json())
app.use(requestLogger)

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/doctors', doctorRoutes)
app.use('/api/v1/appointments', appointmentRoutes)

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  })
})

// Global error handler (must be last, with 4 parameters)
app.use((err, _req, res, _next) => {
  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors || {})
      .map((item) => item.message)
      .filter(Boolean)
    return res.status(400).json({
      success: false,
      message: messages.join(' ') || 'Validation failed.',
    })
  }

  if (err?.code === 11000) {
    const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {})
    const fieldLabel = duplicateFields.length ? duplicateFields.join(', ') : 'resource'
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${fieldLabel}.`,
    })
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid value for ${err.path || 'parameter'}.`,
    })
  }

  const status = Number.isInteger(err?.statusCode) ? err.statusCode : 500
  const message =
    status < 500 && err?.message ? err.message : 'Internal server error.'

  return res.status(status).json({
    success: false,
    message,
  })
})

export default app
