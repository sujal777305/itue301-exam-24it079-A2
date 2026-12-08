import crypto from 'node:crypto'
import Appointment from '../models/Appointment.js'
import Doctor from '../models/Doctor.js'

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
}

function normalizeDateUTC(dateInput) {
  const str = String(dateInput).trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return new Date(`${str}T00:00:00.000Z`)
  }
  const parsed = new Date(str)
  if (Number.isNaN(parsed.getTime())) {
    return null
  }
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()),
  )
}

function computeServerFee(consultationFee, visitType) {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8)
  }
  return consultationFee
}

function generateAppointmentNo() {
  const timePart = Date.now().toString(36).toUpperCase()
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase()
  return `APT-${timePart}-${randPart}`
}

export async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body ?? {}

    const doctor = await Doctor.findById(doctorId)
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      })
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor is currently unavailable.',
      })
    }

    const normalizedDate = normalizeDateUTC(date)
    if (!normalizedDate) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment date.',
      })
    }

    const resolvedVisitType =
      visitType !== undefined ? String(visitType).toLowerCase() : 'in-person'
    const normalizedSlot = String(timeSlot).trim()

    const conflict = await Appointment.findOne({
      doctorId: doctor._id,
      date: normalizedDate,
      timeSlot: normalizedSlot,
      status: { $ne: 'cancelled' },
    })

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor.',
      })
    }

    // Fee is always computed on the server; client-provided fee is ignored.
    const fee = computeServerFee(doctor.consultationFee, resolvedVisitType)

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId: doctor._id,
      date: normalizedDate,
      timeSlot: normalizedSlot,
      visitType: resolvedVisitType,
      fee,
      status: 'booked',
    })

    return res.status(201).json({
      success: true,
      appointmentNo: appointment.appointmentNo,
      data: appointment,
    })
  } catch (err) {
    return next(err)
  }
}

export async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization')

    return res.status(200).json({
      success: true,
      data: appointments,
    })
  } catch (err) {
    return next(err)
  }
}

export async function cancelAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id)
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      })
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only cancel your own appointments.',
      })
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status "${appointment.status}".`,
      })
    }

    appointment.status = 'cancelled'
    await appointment.save()

    return res.status(200).json({
      success: true,
      data: appointment,
    })
  } catch (err) {
    return next(err)
  }
}

export async function updateAppointmentStatus(req, res, next) {
  try {
    const nextStatus = req.body?.status
    if (!nextStatus || typeof nextStatus !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Target status is required.',
      })
    }

    const appointment = await Appointment.findById(req.params.id)
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      })
    }

    const expectedNext = NEXT_STATUS[appointment.status]
    if (!expectedNext || expectedNext !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${appointment.status}" to "${nextStatus}".`,
      })
    }

    appointment.status = nextStatus
    await appointment.save()

    return res.status(200).json({
      success: true,
      data: appointment,
    })
  } catch (err) {
    return next(err)
  }
}
