function notImplemented(res, action) {
  return res.status(501).json({
    success: false,
    message: `${action} is not implemented in the authentication and middleware foundation phase.`,
  })
}

export function listDoctors(_req, res) {
  return notImplemented(res, 'GET /api/v1/doctors')
}

export function updateDoctor(_req, res) {
  return notImplemented(res, 'PATCH /api/v1/doctors/:id')
}
