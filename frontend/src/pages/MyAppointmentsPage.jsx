import { useState } from 'react'
import AppointmentCard from '../components/AppointmentCard'

export default function MyAppointmentsPage() {
  const [appointments] = useState([])
  const [loading] = useState(false)
  const [error] = useState('')

  const handleCancel = (appointmentNo) => {
    void appointmentNo
  }

  return (
    <main className="page">
      <h1>My Appointments</h1>
      {loading && <p className="muted">Loading appointments…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && appointments.length === 0 && (
        <p className="muted">No appointments yet. Booking API is not connected in Task 1.</p>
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
