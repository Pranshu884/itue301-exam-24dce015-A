import { useAuth } from '../context/AuthContext';

const VISIT_STAGES = [
  {
    step: 'booked',
    title: 'Booked',
    description: 'Patient has confirmed a morning slot via MediSlot.',
  },
  {
    step: 'checked-in',
    title: 'Checked-In',
    description: 'Patient has arrived at the reception desk or joined video lobby.',
  },
  {
    step: 'in-consultation',
    title: 'In Consultation',
    description: 'Doctor is currently consulting with the patient.',
  },
  {
    step: 'completed',
    title: 'Completed',
    description: 'Consultation finished and visit notes recorded.',
  },
];

const DoctorPanel = () => {
  const { user } = useAuth();

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1>Doctor Consultation Panel</h1>
          <p className="page-subtitle">
            Signed in as {user?.name || 'Doctor'} — manage patient visit progression and availability.
          </p>
        </div>
      </div>

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.65rem', fontWeight: 400 }}>
          Visit Status Workflow (Placeholder)
        </h2>
        <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
          Appointments advance strictly forward through the clinical stages below via{' '}
          <code>PATCH /api/v1/appointments/:id/status</code>.
        </p>

        <div className="appointments-grid">
          {VISIT_STAGES.map((stage, index) => (
            <div
              key={stage.step}
              style={{
                padding: '1.1rem',
                borderRadius: '12px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-canvas)',
              }}
            >
              <span className="role-chip">Stage {index + 1}</span>
              <h3 style={{ margin: '0.6rem 0 0.35rem', fontSize: '1.05rem' }}>
                {stage.title}
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                }}
              >
                {stage.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default DoctorPanel;
