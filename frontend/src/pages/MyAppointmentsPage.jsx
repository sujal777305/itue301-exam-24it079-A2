import { useEffect, useState } from 'react'
import { getApiUrl } from '../api/config'
import AppointmentCard from '../components/AppointmentCard'
import { STATUS_COLOURS } from '../constants/statusColours'
import { useAuth } from '../context/AuthContext'

function parseAppointments(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.appointments)) return payload.appointments
  return []
}

function parseAppointment(payload) {
  if (payload?.appointment && typeof payload.appointment === 'object') {
    return payload.appointment
  }
  if (payload?.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return payload.data
  }
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    return payload
  }
  return null
}

async function readErrorMessage(response, fallback) {
  try {
    const payload = await response.json()
    return payload?.message || payload?.error || fallback
  } catch {
    return fallback
  }
}

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelError, setCancelError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [visitTypeFilter, setVisitTypeFilter] = useState('all')

  useEffect(() => {
    const controller = new AbortController()

    async function loadAppointments() {
      setLoading(true)
      setError('')
      try {
        const response = await fetch(getApiUrl('/api/v1/appointments/my'), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        })

        if (response.status === 401) {
          logout()
          return
        }

        if (!response.ok) {
          const message = await readErrorMessage(
            response,
            'Unable to load appointments.',
          )
          throw new Error(message)
        }

        const payload = await response.json()
        setAppointments(parseAppointments(payload))
      } catch (err) {
        if (err.name === 'AbortError') return
        setError(err.message || 'Unable to load appointments.')
        setAppointments([])
      } finally {
        setLoading(false)
      }
    }

    loadAppointments()
    return () => controller.abort()
  }, [token, logout])

  const handleCancel = async (appointment) => {
    const appointmentId =
      appointment._id || appointment.id || appointment.appointmentNo
    if (!appointmentId) return

    setCancelError('')
    try {
      const response = await fetch(
        getApiUrl(`/api/v1/appointments/${appointmentId}/cancel`),
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      if (response.status === 401) {
        logout()
        return
      }

      if (!response.ok) {
        const message = await readErrorMessage(
          response,
          'Unable to cancel appointment.',
        )
        throw new Error(message)
      }

      const payload = await response.json()
      const updated = parseAppointment(payload)

      setAppointments((prev) =>
        prev.map((item) => {
          const itemId = item._id || item.id || item.appointmentNo
          const updatedId = updated?._id || updated?.id || updated?.appointmentNo
          if (itemId === appointmentId || (updatedId && itemId === updatedId)) {
            if (!updated) {
              return { ...item, status: 'cancelled' }
            }
            const preservedDoctor =
              typeof updated.doctorId === 'string' &&
              item.doctorId &&
              typeof item.doctorId === 'object'
                ? item.doctorId
                : updated.doctorId ?? item.doctorId
            return { ...item, ...updated, doctorId: preservedDoctor }
          }
          return item
        }),
      )
    } catch (err) {
      setCancelError(err.message || 'Unable to cancel appointment.')
    }
  }

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesStatus =
      statusFilter === 'all' ||
      String(appointment.status || '').toLowerCase() === statusFilter
    const matchesVisitType =
      visitTypeFilter === 'all' ||
      String(appointment.visitType || '').toLowerCase() === visitTypeFilter
    return matchesStatus && matchesVisitType
  })

  return (
    <main className="page">
      <h1>My Appointments</h1>
      <div className="filters">
        <label>
          Status
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            {Object.keys(STATUS_COLOURS).map((statusKey) => (
              <option key={statusKey} value={statusKey}>
                {statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Visit type
          <select
            value={visitTypeFilter}
            onChange={(event) => setVisitTypeFilter(event.target.value)}
          >
            <option value="all">All visit types</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
      </div>
      {loading && <p className="muted">Loading appointments…</p>}
      {error && <p className="error">{error}</p>}
      {cancelError && <p className="error">{cancelError}</p>}
      {!loading && !error && appointments.length === 0 && (
        <p className="muted">No appointments found.</p>
      )}
      {!loading &&
        !error &&
        appointments.length > 0 &&
        filteredAppointments.length === 0 && (
          <p className="muted">No appointments match the selected filters.</p>
        )}
      <section className="card-grid">
        {filteredAppointments.map((appointment) => (
          <AppointmentCard
            key={appointment._id || appointment.id || appointment.appointmentNo}
            appointmentNo={appointment.appointmentNo}
            doctorName={
              appointment.doctorName ||
              appointment.doctorId?.name ||
              appointment.doctor?.name
            }
            department={
              appointment.department ||
              appointment.doctorId?.specialization ||
              appointment.doctorId?.department ||
              appointment.doctor?.specialization ||
              appointment.doctor?.department
            }
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            payableFee={appointment.payableFee ?? appointment.fee}
            patientName={
              appointment.patientName ||
              appointment.patientId?.name ||
              appointment.patient?.name
            }
            onCancel={() => handleCancel(appointment)}
          />
        ))}
      </section>
    </main>
  )
}
