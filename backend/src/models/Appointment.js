import mongoose from 'mongoose'

export const ALLOWED_TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
]

export const APPOINTMENT_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
]

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, 'Appointment number is required.'],
      unique: true,
      trim: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient ID is required.'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor ID is required.'],
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required.'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required.'],
      enum: {
        values: ALLOWED_TIME_SLOTS,
        message: 'Invalid time slot.',
      },
    },
    visitType: {
      type: String,
      enum: {
        values: ['in-person', 'video'],
        message: 'Visit type must be either in-person or video.',
      },
      default: 'in-person',
    },
    fee: {
      type: Number,
      required: [true, 'Fee is required.'],
      min: [0, 'Fee must be at least 0.'],
    },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: 'booked',
    },
  },
  {
    timestamps: true,
  },
)

appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $ne: 'cancelled' } },
  },
)

appointmentSchema.index({ patientId: 1, date: -1 })

const Appointment = mongoose.model('Appointment', appointmentSchema)

export default Appointment
