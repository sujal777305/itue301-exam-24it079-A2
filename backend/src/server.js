import 'dotenv/config'
import app from './app.js'
import { connectDB } from './config/db.js'

const PORT = Number(process.env.PORT) || 5000

async function start() {
  try {
    await connectDB()
    console.log('Connected to MongoDB')
    app.listen(PORT, () => {
      console.log(`MediSlot backend listening on port ${PORT}`)
    })
  } catch (err) {
    console.error('Failed to start server:', err.message)
    process.exit(1)
  }
}

start()
