import { useMemo, useState } from 'react'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { exportAppointmentsToPdf } from '../utils/exportPdf'

function emptyAppointment(patients, doctors) {
  return {
    patientId: patients[0]?.id || '',
    doctorId: doctors[0]?.id || '',
    date: new Date().toISOString().slice(0, 10),
    heure: '09:00',
    motif: '',
    statut: 'planifié',
  }
}

export default function Appointments() {
  const { patients, doctors, appointments, addAppointment, updateAppointment, cancelAppointment, deleteAppointment, getPatientName, getDoctorName } = useData()
  const { isAdmin } = useAuth()
  const { addToast } = useToast()

  const [search, setSearch] = useState('')
  const [statutFilter, setStatutFilter] = useState('tous')
  const [dateFilter, setDateFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyAppointment(patients, doctors))
  const [toCancel, setToCancel] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  const filtered = useMemo(() => {
    return appointments
      .filter((a) => {
        const text = `${getPatientName(a.patientId)} ${getDoctorName(a.doctorId)} ${a.motif}`.toLowerCase()
        const matchesSearch = text.includes(search.toLowerCase())
        const matchesStatut = statutFilter === 'tous' || a.statut === statutFilter
        const matchesDate = !dateFilter || a.date === dateFilter
        return matchesSearch && matchesStatut && matchesDate
      })
      .sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure))
  }, [appointments, search, statutFilter, dateFilter, getPatientName, getDoctorName])

  const openAdd = () => {
    setEditingId(null)
    setForm(emptyAppointment(patients, doctors))
    setModalOpen(true)
  }

  const openEdit = (a) => {
    setEditingId(a.id)
    setForm(a)
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.patientId || !form.doctorId) {
      addToast('Veuillez sélectionner un patient et un médecin.', 'danger')
      return
    }
    if (editingId) {
      updateAppointment(editingId, form)
      addToast('Rendez-vous modifié avec succès.')
    } else {
      addAppointment(form)
      addToast('Rendez-vous planifié avec succès.')
    }
    setModalOpen(false)
  }

  const confirmCancel = () => {
    cancelAppointment(toCancel.id)
    addToast('Rendez-vous annulé.', 'danger')
    setToCancel(null)
  }

  const confirmDelete = () => {
    deleteAppointment(toDelete.id)
    addToast('Rendez-vous supprimé définitivement.', 'danger')
    setToDelete(null)
  }

  const noPeople = patients.length === 0 || doctors.length === 0

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Rendez-vous</h1>
          <p className="page-subtitle">{appointments.length} rendez-vous enregistré(s)</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-ghost" onClick={() => exportAppointmentsToPdf(filtered, getPatientName, getDoctorName)}>
            ⤓ Exporter en PDF
          </button>
          <button className="btn btn-primary" onClick={openAdd} disabled={noPeople} title={noPeople ? 'Ajoutez un patient et un médecin avant de planifier' : ''}>
            + Planifier un rendez-vous
          </button>
        </div>
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Rechercher par patient, médecin, motif…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statutFilter} onChange={(e) => setStatutFilter(e.target.value)}>
          <option value="tous">Tous les statuts</option>
          <option value="planifié">Planifié</option>
          <option value="terminé">Terminé</option>
          <option value="annulé">Annulé</option>
        </select>
        <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        {dateFilter && <button className="btn btn-ghost" onClick={() => setDateFilter('')}>Réinitialiser la date</button>}
      </div>

      <div className="panel">
        {filtered.length === 0 ? (
          <p className="empty-state">Aucun rendez-vous ne correspond à votre recherche.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Heure</th>
                <th>Patient</th>
                <th>Médecin</th>
                <th>Motif</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td>{a.date}</td>
                  <td>{a.heure}</td>
                  <td>{getPatientName(a.patientId)}</td>
                  <td>{getDoctorName(a.doctorId)}</td>
                  <td>{a.motif}</td>
                  <td><span className={`badge badge-${a.statut}`}>{a.statut}</span></td>
                  <td className="actions-cell">
                    <button className="icon-btn" onClick={() => openEdit(a)} title="Modifier">✎</button>
                    {a.statut === 'planifié' && (
                      <button className="icon-btn icon-btn-warn" onClick={() => setToCancel(a)} title="Annuler">⊘</button>
                    )}
                    {isAdmin && (
                      <button className="icon-btn icon-btn-danger" onClick={() => setToDelete(a)} title="Supprimer">🗑</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title={editingId ? 'Modifier le rendez-vous' : 'Planifier un rendez-vous'} onClose={() => setModalOpen(false)}>
          <form className="form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label className="field">
                <span>Patient</span>
                <select required value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Médecin</span>
                <select required value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })}>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>Dr {d.prenom} {d.nom} — {d.specialite}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>Date</span>
                <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </label>
              <label className="field">
                <span>Heure</span>
                <input type="time" required value={form.heure} onChange={(e) => setForm({ ...form, heure: e.target.value })} />
              </label>
            </div>
            <label className="field">
              <span>Motif</span>
              <input required value={form.motif} onChange={(e) => setForm({ ...form, motif: e.target.value })} placeholder="Ex : Consultation de suivi" />
            </label>
            <label className="field">
              <span>Statut</span>
              <select value={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.value })}>
                <option value="planifié">Planifié</option>
                <option value="terminé">Terminé</option>
                <option value="annulé">Annulé</option>
              </select>
            </label>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Annuler</button>
              <button type="submit" className="btn btn-primary">{editingId ? 'Enregistrer' : 'Planifier'}</button>
            </div>
          </form>
        </Modal>
      )}

      {toCancel && (
        <ConfirmDialog
          message={`Annuler le rendez-vous de ${getPatientName(toCancel.patientId)} le ${toCancel.date} à ${toCancel.heure} ?`}
          onConfirm={confirmCancel}
          onCancel={() => setToCancel(null)}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          message="Supprimer définitivement ce rendez-vous de l'historique ?"
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  )
}
