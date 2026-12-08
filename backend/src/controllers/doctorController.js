import Doctor from '../models/Doctor.js'

export async function listDoctors(_req, res, next) {
  try {
    const doctors = await Doctor.find().sort({ name: 1 })
    return res.status(200).json({
      success: true,
      data: doctors,
    })
  } catch (err) {
    return next(err)
  }
}

export async function updateDoctor(req, res, next) {
  try {
    const allowedFields = ['name', 'specialization', 'consultationFee', 'isAvailable']
    const updates = {}
    for (const field of allowedFields) {
      if (req.body && req.body[field] !== undefined) {
        updates[field] = req.body[field]
      }
    }

    const doctor = await Doctor.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      })
    }

    return res.status(200).json({
      success: true,
      data: doctor,
    })
  } catch (err) {
    return next(err)
  }
}
