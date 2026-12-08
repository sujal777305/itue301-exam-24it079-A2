import { Router } from 'express'
import {
  cancelAppointment,
  createAppointment,
  getMyAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js'
import { authGuard } from '../middleware/authGuard.js'
import { authorize } from '../middleware/authorize.js'
import { validateAppointment } from '../middleware/validateAppointment.js'

const router = Router()

router.post('/', authGuard, authorize('patient'), validateAppointment, createAppointment)
router.get('/my', authGuard, authorize('patient'), getMyAppointments)
router.patch('/:id/cancel', authGuard, authorize('patient', 'doctor'), cancelAppointment)
router.patch('/:id/status', authGuard, authorize('doctor'), updateAppointmentStatus)

export default router
