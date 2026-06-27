import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext'

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export default function Dashboard() {
  const { patients, doctors, appointments, getPatientName, getDoctorName } = useData()

  const today = todayISO()
  const todaysAppointments = useMemo(
    () => appointments.filter((a) => a.date === today && a.statut !== 'annulé'),
    [appointments, today]
  )
  const activeAppointments = appointments.filter((a) => a.statut !== 'annulé')

  const stats = [
    { label: 'Patients', value: patients.length, icon: '⚕', to: '/patients' },
    { label: 'Médecins', value: doctors.length, icon: '✚', to: '/medecins' },
    { label: 'Rendez-vous (total)', value: activeAppointments.length, icon: '▤', to: '/rendez-vous' },
    { label: "Rendez-vous aujourd'hui", value: todaysAppointments.length, icon: '◷', to: '/rendez-vous' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Tableau de bord</h1>
          <p className="page-subtitle">Vue d'ensemble de l'activité de la clinique — {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <Link to={s.to} key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="panel">
        <h2>Rendez-vous du jour</h2>
        {todaysAppointments.length === 0 ? (
          <p className="empty-state">Aucun rendez-vous prévu aujourd'hui.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Heure</th>
                <th>Patient</th>
                <th>Médecin</th>
                <th>Motif</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {todaysAppointments
                .sort((a, b) => a.heure.localeCompare(b.heure))
                .map((a) => (
                  <tr key={a.id}>
                    <td>{a.heure}</td>
                    <td>{getPatientName(a.patientId)}</td>
                    <td>{getDoctorName(a.doctorId)}</td>
                    <td>{a.motif}</td>
                    <td><span className={`badge badge-${a.statut}`}>{a.statut}</span></td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
