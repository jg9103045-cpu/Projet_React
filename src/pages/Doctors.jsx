import { useMemo, useState } from 'react'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

const EMPTY_DOCTOR = { nom: '', prenom: '', specialite: '', telephone: '', email: '' }
const SPECIALITES = ['Cardiologie', 'Pédiatrie', 'Dermatologie', 'Gynécologie', 'Médecine générale', 'Orthopédie', 'Ophtalmologie']

export default function Doctors() {
  const { doctors, addDoctor, updateDoctor, deleteDoctor } = useData()
  const { isAdmin } = useAuth()
  const { addToast } = useToast()

  const [search, setSearch] = useState('')
  const [specialiteFilter, setSpecialiteFilter] = useState('toutes')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_DOCTOR)
  const [toDelete, setToDelete] = useState(null)

  const specialitesDisponibles = useMemo(() => {
    const set = new Set([...SPECIALITES, ...doctors.map((d) => d.specialite)])
    return Array.from(set).filter(Boolean)
  }, [doctors])

  const filtered = useMemo(() => {
    return doctors.filter((d) => {
      const matchesSearch = `${d.prenom} ${d.nom} ${d.specialite}`.toLowerCase().includes(search.toLowerCase())
      const matchesSpecialite = specialiteFilter === 'toutes' || d.specialite === specialiteFilter
      return matchesSearch && matchesSpecialite
    })
  }, [doctors, search, specialiteFilter])

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_DOCTOR)
    setModalOpen(true)
  }

  const openEdit = (d) => {
    setEditingId(d.id)
    setForm(d)
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingId) {
      updateDoctor(editingId, form)
      addToast('Médecin modifié avec succès.')
    } else {
      addDoctor(form)
      addToast('Médecin ajouté avec succès.')
    }
    setModalOpen(false)
  }

  const confirmDelete = () => {
    deleteDoctor(toDelete.id)
    addToast('Médecin supprimé.', 'danger')
    setToDelete(null)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Médecins</h1>
          <p className="page-subtitle">{doctors.length} médecin(s) enregistré(s)</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Ajouter un médecin</button>
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Rechercher par nom ou spécialité…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={specialiteFilter} onChange={(e) => setSpecialiteFilter(e.target.value)}>
          <option value="toutes">Toutes spécialités</option>
          {specialitesDisponibles.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="panel">
        {filtered.length === 0 ? (
          <p className="empty-state">Aucun médecin ne correspond à votre recherche.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nom complet</th>
                <th>Spécialité</th>
                <th>Téléphone</th>
                <th>Email</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <tr key={d.id}>
                  <td>Dr {d.prenom} {d.nom}</td>
                  <td><span className="tag">{d.specialite}</span></td>
                  <td>{d.telephone}</td>
                  <td>{d.email}</td>
                  <td className="actions-cell">
                    <button className="icon-btn" onClick={() => openEdit(d)} title="Modifier">✎</button>
                    {isAdmin && (
                      <button className="icon-btn icon-btn-danger" onClick={() => setToDelete(d)} title="Supprimer">🗑</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title={editingId ? 'Modifier le médecin' : 'Ajouter un médecin'} onClose={() => setModalOpen(false)}>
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
            <label className="field">
              <span>Spécialité</span>
              <input required list="specialites-list" value={form.specialite} onChange={(e) => setForm({ ...form, specialite: e.target.value })} />
              <datalist id="specialites-list">
                {SPECIALITES.map((s) => <option key={s} value={s} />)}
              </datalist>
            </label>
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
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Annuler</button>
              <button type="submit" className="btn btn-primary">{editingId ? 'Enregistrer' : 'Ajouter'}</button>
            </div>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          message={`Supprimer Dr ${toDelete.prenom} ${toDelete.nom} ? Ses rendez-vous seront aussi supprimés.`}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  )
}
