import { useState } from 'react'
import AppointmentCard from '../components/AppointmentCard'
import { useAuth } from '../context/AuthContext'

export default function DoctorPanel() {
  const { user } = useAuth()
  const [appointments] = useState([])
  const [loading] = useState(false)
  const [error] = useState('')

  const handleCancel = (appointmentNo) => {
    void appointmentNo
  }

  return (
    <main className="page">
      <h1>Doctor Panel</h1>
      <p className="muted">Welcome, {user?.name || 'Doctor'}.</p>
      {loading && <p className="muted">Loading clinic appointments…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && appointments.length === 0 && (
        <p className="muted">No appointments to display yet.</p>
      )}
      <section className="card-grid">
        {appointments.map((appointment) => (
          <AppointmentCard
            key={appointment.appointmentNo}
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorName}
            department={appointment.department}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            payableFee={appointment.payableFee}
            patientName={appointment.patientName}
            onCancel={handleCancel}
          />
        ))}
      </section>
    </main>
  )
}
