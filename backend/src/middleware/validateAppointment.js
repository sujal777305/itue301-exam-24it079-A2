const VALID_VISIT_TYPES = new Set(['in-person', 'video'])

export function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body ?? {}

  if (!doctorId || typeof doctorId !== 'string' || !doctorId.trim()) {
    return res.status(400).json({
      success: false,
      message: 'doctorId is required.',
    })
  }

  if (!date || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
    return res.status(400).json({
      success: false,
      message: 'date is required in YYYY-MM-DD format.',
    })
  }

  if (!timeSlot || typeof timeSlot !== 'string' || !timeSlot.trim()) {
    return res.status(400).json({
      success: false,
      message: 'timeSlot is required.',
    })
  }

  if (!visitType || !VALID_VISIT_TYPES.has(String(visitType).toLowerCase())) {
    return res.status(400).json({
      success: false,
      message: 'visitType must be either "in-person" or "video".',
    })
  }

  return next()
}
