const VALID_VISIT_TYPES = new Set(['in-person', 'video'])

export function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body ?? {}

  if (!doctorId || typeof doctorId !== 'string' || !doctorId.trim()) {
    return res.status(400).json({
      success: false,
      message: 'doctorId is required.',
    })
  }

  const parsedDate = date ? new Date(date) : null
  if (!date || !parsedDate || Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'A valid appointment date is required.',
    })
  }

  if (!timeSlot || typeof timeSlot !== 'string' || !timeSlot.trim()) {
    return res.status(400).json({
      success: false,
      message: 'timeSlot is required.',
    })
  }

  if (
    visitType !== undefined &&
    !VALID_VISIT_TYPES.has(String(visitType).toLowerCase())
  ) {
    return res.status(400).json({
      success: false,
      message: 'visitType must be either "in-person" or "video".',
    })
  }

  return next()
}
