import { useEffect, useState } from 'react'
import { TIME_SLOTS } from '../constants/timeSlots'
import { getApiUrl } from '../api/config'
import { calculatePayableFee } from '../utils/fees'

function parseDoctors(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.doctors)) return payload.doctors
  return []
}

function getDoctorId(doctor) {
  return doctor._id || doctor.id || doctor.doctorId
}

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [doctor, setDoctor] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')

  useEffect(() => {
    const controller = new AbortController()

    async function loadDoctors() {
      setLoading(true)
      setError('')
      try {
        const response = await fetch(getApiUrl('/api/v1/doctors'), {
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error('Unable to load doctors.')
        }
        const payload = await response.json()
        setDoctors(parseDoctors(payload))
      } catch (err) {
        if (err.name === 'AbortError') return
        setError(err.message || 'Unable to load doctors.')
        setDoctors([])
      } finally {
        setLoading(false)
      }
    }

    loadDoctors()
    return () => controller.abort()
  }, [])

  const selectedDoctor = doctors.find((item) => getDoctorId(item) === doctor)
  const payableFee = selectedDoctor
    ? calculatePayableFee(selectedDoctor.consultationFee, visitType)
    : null

  const handleSubmit = (event) => {
    event.preventDefault()
  }

  return (
    <main className="page page-narrow">
      <h1>Book Appointment</h1>
      {loading && <p className="muted">Loading doctors…</p>}
      {error && <p className="error">{error}</p>}
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Doctor
          <select
            value={doctor}
            onChange={(event) => setDoctor(event.target.value)}
            disabled={loading || !!error}
            required
          >
            <option value="">Select a doctor</option>
            {doctors.map((item) => (
              <option key={getDoctorId(item)} value={getDoctorId(item)}>
                {item.name}
                {item.department ? ` — ${item.department}` : ''}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </label>
        <label>
          Time slot
          <select
            value={timeSlot}
            onChange={(event) => setTimeSlot(event.target.value)}
            required
          >
            <option value="">Select a slot</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend>Visit type</legend>
          <label className="inline">
            <input
              type="radio"
              name="visitType"
              value="in-person"
              checked={visitType === 'in-person'}
              onChange={(event) => setVisitType(event.target.value)}
            />
            In-person
          </label>
          <label className="inline">
            <input
              type="radio"
              name="visitType"
              value="video"
              checked={visitType === 'video'}
              onChange={(event) => setVisitType(event.target.value)}
            />
            Video
          </label>
        </fieldset>
        <p className="fee">
          Payable fee:{' '}
          <strong>{payableFee == null ? '—' : `₹${payableFee}`}</strong>
        </p>
        <button type="submit" className="btn btn-primary" disabled>
          Book (Task 2)
        </button>
      </form>
    </main>
  )
}
