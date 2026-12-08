import { STATUS_COLOURS } from '../constants/statusColours'
import { formatDateDDMMYYYY } from '../utils/dates'

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  department,
  date,
  timeSlot,
  visitType,
  status,
  payableFee,
  patientName,
  onCancel,
}) {
  const statusKey = String(status || '').toLowerCase()
  const badgeColour = STATUS_COLOURS[statusKey] || '#475569'
  const isVideo = String(visitType || '').toLowerCase() === 'video'
  const isBooked = statusKey === 'booked'

  return (
    <article className="card appointment-card">
      <div className="card-header">
        <h3>#{appointmentNo}</h3>
        <span className="status-badge" style={{ backgroundColor: badgeColour }}>
          {status}
        </span>
      </div>
      <dl className="details">
        {patientName && (
          <>
            <dt>Patient</dt>
            <dd>{patientName}</dd>
          </>
        )}
        <dt>Doctor</dt>
        <dd>{doctorName}</dd>
        {department && (
          <>
            <dt>Department</dt>
            <dd>{department}</dd>
          </>
        )}
        <dt>Date</dt>
        <dd>{formatDateDDMMYYYY(date)}</dd>
        <dt>Time</dt>
        <dd>{timeSlot}</dd>
        <dt>Visit</dt>
        <dd>
          {visitType}
          {isVideo && <span className="video-tag">VIDEO</span>}
        </dd>
        {payableFee != null && payableFee !== '' && (
          <>
            <dt>Payable</dt>
            <dd>₹{payableFee}</dd>
          </>
        )}
      </dl>
      {isBooked && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel?.(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </article>
  )
}
