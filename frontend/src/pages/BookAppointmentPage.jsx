import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const getTodayString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const BookAppointmentPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayString);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      setDoctorsLoading(true);
      setDoctorsError('');
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load doctors.');
        }
        const list = data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable) || list[0];
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        setDoctorsError(err.message || 'Unable to load doctor list.');
      } finally {
        setDoctorsLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  // Derived directly during render (not stored in separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setBookedAppointmentNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not book appointment.');
      }

      setBookedAppointmentNo(data.appointment.appointmentNo);
    } catch (err) {
      setSubmitError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Book an Appointment</h1>
          <p className="page-subtitle">
            Choose a specialist, select a morning slot, and confirm your visit type.
          </p>
        </div>
      </div>

      <div className="booking-grid">
        <section className="card">
          {doctorsLoading ? (
            <div className="loading-box">Loading available specialists...</div>
          ) : doctorsError ? (
            <div className="alert alert-error">{doctorsError}</div>
          ) : (
            <form className="form-stack" onSubmit={handleSubmit}>
              {submitError && <div className="alert alert-error">{submitError}</div>}
              {bookedAppointmentNo && (
                <div className="alert alert-success">
                  Appointment confirmed! Your Appointment No is{' '}
                  <strong>{bookedAppointmentNo}</strong>.
                </div>
              )}

              <div className="field-group">
                <label htmlFor="doctor">Select Doctor</label>
                <select
                  id="doctor"
                  className="input-control"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    -- Choose a specialist --
                  </option>
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                      {!doc.isAvailable ? ' [Unavailable]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="date">Appointment Date</label>
                <input
                  id="date"
                  type="date"
                  className="input-control"
                  min={getTodayString()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label htmlFor="timeSlot">Morning Time Slot</label>
                <div className="slot-grid" id="timeSlot">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`slot-chip ${timeSlot === slot ? 'selected' : ''}`}
                      onClick={() => setTimeSlot(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field-group">
                <label>Visit Type</label>
                <div className="visit-toggle">
                  <button
                    type="button"
                    className={`visit-option ${
                      visitType === 'in-person' ? 'selected' : ''
                    }`}
                    onClick={() => setVisitType('in-person')}
                  >
                    <strong>In-Person Visit</strong>
                    <span>Standard clinic consultation</span>
                  </button>
                  <button
                    type="button"
                    className={`visit-option ${
                      visitType === 'video' ? 'selected' : ''
                    }`}
                    onClick={() => setVisitType('video')}
                  >
                    <strong>Video Consultation</strong>
                    <span>20% discount applied automatically</span>
                  </button>
                </div>
              </div>

              <div className="fee-summary-box">
                <div>
                  <span style={{ fontWeight: 600, display: 'block' }}>
                    Payable fee: ₹{payableFee !== null ? payableFee : '___'}
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {visitType === 'video'
                      ? 'Includes 20% video consultation discount'
                      : 'Standard in-clinic consultation fee'}
                  </span>
                </div>
                <span className="fee-amount">
                  ₹{payableFee !== null ? payableFee : '___'}
                </span>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !doctorId}
              >
                {submitting ? 'Confirming Slot...' : 'Confirm Appointment'}
              </button>
            </form>
          )}
        </section>

        <aside className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.65rem', fontWeight: 400 }}>
            Clinic Specialists
          </h2>
          <p className="page-subtitle" style={{ marginBottom: '1.1rem' }}>
            Live availability and base consultation rates.
          </p>

          <div className="form-stack">
            {doctors.map((doc) => (
              <div
                key={doc._id}
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  background:
                    doc._id === doctorId ? 'var(--bg-subtle)' : 'var(--bg-canvas)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <strong style={{ display: 'block', fontSize: '0.94rem' }}>
                    {doc.name}
                  </strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {doc.specialization} · ₹{doc.consultationFee}
                  </span>
                </div>
                <span
                  className="status-pill"
                  style={{
                    backgroundColor: doc.isAvailable ? '#DCFCE7' : '#F1F5F9',
                    color: doc.isAvailable ? '#15803D' : '#475569',
                  }}
                >
                  {doc.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
};

export default BookAppointmentPage;
