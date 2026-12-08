const STATUS_COLOR_MAP = {
  booked: { bg: '#DBEAFE', text: '#1D4ED8' },
  'checked-in': { bg: '#CCFBF1', text: '#0F766E' },
  'in-consultation': { bg: '#FFEDD5', text: '#C2410C' },
  completed: { bg: '#DCFCE7', text: '#15803D' },
  cancelled: { bg: '#F1F5F9', text: '#475569' },
};

const formatDateDDMMYYYY = (dateValue) => {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const badgeStyle = STATUS_COLOR_MAP[status] || {
    bg: '#F1F5F9',
    text: '#334155',
  };

  return (
    <article className="appointment-card">
      <div className="card-top">
        <div>
          <span className="appt-no">{appointmentNo}</span>
          <h3 className="doctor-title">{doctorName}</h3>
        </div>

        <div className="badge-row">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="card-meta">
        <div>
          <span className="meta-label">Date</span>
          <strong>{formatDateDDMMYYYY(date)}</strong>
        </div>
        <div>
          <span className="meta-label">Time Slot</span>
          <strong>{timeSlot}</strong>
        </div>
        <div>
          <span className="meta-label">Visit Type</span>
          <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
        </div>
        <div>
          <span className="meta-label">Fee</span>
          <strong>₹{fee}</strong>
        </div>
      </div>

      <div className="card-footer">
        <span className="fee-tag">Total: ₹{fee}</span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
};

export default AppointmentCard;
