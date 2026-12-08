import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import Doctor from './models/Doctor.js'

const SEED_DOCTORS = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Mehta',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Pediatrics',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rajesh Kulkarni',
    specialization: 'Orthopedics',
    consultationFee: 1000,
    isAvailable: false,
  },
]

async function seedDoctors() {
  try {
    await connectDB()
    let inserted = 0

    for (const doctorData of SEED_DOCTORS) {
      const existing = await Doctor.findOne({
        name: doctorData.name,
        specialization: doctorData.specialization,
      })

      if (!existing) {
        await Doctor.create(doctorData)
        inserted += 1
      }
    }

    console.log(
      `Seed complete. Inserted ${inserted} doctor(s); existing records preserved.`,
    )
  } catch (err) {
    console.error('Seeding failed:', err.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

seedDoctors()
