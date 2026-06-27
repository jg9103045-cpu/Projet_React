import { useMemo, useState } from 'react'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

const EMPTY_PATIENT = { nom: '', prenom: '', sexe: 'F', dateNaissance: '', telephone: '', email: '', adresse: '' }

export default function Patients() {
  const { patients, addPatient, updatePatient, deletePatient } = useData()
  const { isAdmin } = useAuth()
  const { addToast } = useToast()

  const [search, setSearch] = useState('')
  const [sexFilter, setSexFilter] = useState('tous')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_PATIENT)
  const [toDelete, setToDelete] = useState(null)

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      const matchesSearch =
        `${p.prenom} ${p.nom} ${p.telephone} ${p.email}`.toLowerCase().includes(search.toLowerCase())
      const matchesSex = sexFilter === 'tous' || p.sexe === sexFilter
      return matchesSearch && matchesSex
    })
  }, [patients, search, sexFilter])

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_PATIENT)
    setModalOpen(true)
  }

  const openEdit = (p) => {
    setEditingId(p.id)
    setForm(p)
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingId) {
      updatePatient(editingId, form)
      addToast('Patient modifié avec succès.')
    } else {
      addPatient(form)
      addToast('Patient ajouté avec succès.')
    }
    setModalOpen(false)
  }

  const confirmDelete = () => {
    deletePatient(toDelete.id)
    addToast('Patient supprimé.', 'danger')
    setToDelete(null)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Patients</h1>
          <p className="page-subtitle">{patients.length} patient(s) enregistré(s)</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Ajouter un patient</button>
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Rechercher par nom, téléphone, email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={sexFilter} onChange={(e) => setSexFilter(e.target.value)}>
          <option value="tous">Tous</option>
          <option value="F">Femmes</option>
          <option value="M">Hommes</option>
        </select>
      </div>

      <div className="panel">
        {filtered.length === 0 ? (
          <p className="empty-state">Aucun patient ne correspond à votre recherche.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nom complet</th>
                <th>Sexe</th>
                <th>Naissance</th>
                <th>Téléphone</th>
                <th>Email</th>
                <th>Adresse</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>{p.prenom} {p.nom}</td>
                  <td>{p.sexe}</td>
                  <td>{p.dateNaissance}</td>
                  <td>{p.telephone}</td>
                  <td>{p.email}</td>
                  <td>{p.adresse}</td>
                  <td className="actions-cell">
                    <button className="icon-btn" onClick={() => openEdit(p)} title="Modifier">✎</button>
                    {isAdmin && (
                      <button className="icon-btn icon-btn-danger" onClick={() => setToDelete(p)} title="Supprimer">🗑</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title={editingId ? 'Modifier le patient' : 'Ajouter un patient'} onClose={() => setModalOpen(false)}>
          <form className="form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label className="field">
                <span>Prénom</span>
                <input required value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} />
              </label>
              <label className="field">
                <span>Nom</span>
                <input required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>Sexe</span>
                <select value={form.sexe} onChange={(e) => setForm({ ...form, sexe: e.target.value })}>
                  <option value="F">Féminin</option>
                  <option value="M">Masculin</option>
                </select>
              </label>
              <label className="field">
                <span>Date de naissance</span>
                <input type="date" value={form.dateNaissance} onChange={(e) => setForm({ ...form, dateNaissance: e.target.value })} />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>Téléphone</span>
                <input required value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
              </label>
              <label className="field">
                <span>Email</span>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </label>
            </div>
            <label className="field">
              <span>Adresse</span>
              <input value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} />
            </label>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Annuler</button>
              <button type="submit" className="btn btn-primary">{editingId ? 'Enregistrer' : 'Ajouter'}</button>
            </div>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          message={`Supprimer le patient ${toDelete.prenom} ${toDelete.nom} ? Ses rendez-vous seront aussi supprimés.`}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  )
}
