function notImplemented(res, action) {
  return res.status(501).json({
    success: false,
    message: `${action} is not implemented in the authentication and middleware foundation phase.`,
  })
}

export function createAppointment(_req, res) {
  return notImplemented(res, 'POST /api/v1/appointments')
}

export function getMyAppointments(_req, res) {
  return notImplemented(res, 'GET /api/v1/appointments/my')
}

export function cancelAppointment(_req, res) {
  return notImplemented(res, 'PATCH /api/v1/appointments/:id/cancel')
}

export function updateAppointmentStatus(_req, res) {
  return notImplemented(res, 'PATCH /api/v1/appointments/:id/status')
}
