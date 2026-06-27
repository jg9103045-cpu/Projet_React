import { createContext, useContext } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'

const DataContext = createContext(null)

const SEED_PATIENTS = [
  { id: 'p1', nom: 'Diop', prenom: 'Awa', sexe: 'F', dateNaissance: '1990-04-12', telephone: '77 123 45 67', email: 'awa.diop@mail.com', adresse: 'Dakar, Plateau' },
  { id: 'p2', nom: 'Fall', prenom: 'Moussa', sexe: 'M', dateNaissance: '1985-09-23', telephone: '76 234 56 78', email: 'moussa.fall@mail.com', adresse: 'Pikine' },
  { id: 'p3', nom: 'Ndiaye', prenom: 'Fatou', sexe: 'F', dateNaissance: '2001-01-05', telephone: '70 345 67 89', email: 'fatou.ndiaye@mail.com', adresse: 'Guédiawaye' },
]

const SEED_DOCTORS = [
  { id: 'd1', nom: 'Sow', prenom: 'Ibrahima', specialite: 'Cardiologie', telephone: '77 987 65 43', email: 'i.sow@clinique.com' },
  { id: 'd2', nom: 'Ba', prenom: 'Mariama', specialite: 'Pédiatrie', telephone: '76 876 54 32', email: 'm.ba@clinique.com' },
  { id: 'd3', nom: 'Gueye', prenom: 'Cheikh', specialite: 'Dermatologie', telephone: '70 765 43 21', email: 'c.gueye@clinique.com' },
]

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

const SEED_APPOINTMENTS = [
  { id: 'a1', patientId: 'p1', doctorId: 'd1', date: todayISO(), heure: '09:00', motif: 'Contrôle de routine', statut: 'planifié' },
  { id: 'a2', patientId: 'p2', doctorId: 'd2', date: todayISO(), heure: '11:30', motif: 'Vaccination', statut: 'planifié' },
  { id: 'a3', patientId: 'p3', doctorId: 'd3', date: '2026-07-02', heure: '15:00', motif: 'Consultation peau', statut: 'planifié' },
]

function genId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`
}

export function DataProvider({ children }) {
  const [patients, setPatients] = useLocalStorage('clinic_patients', SEED_PATIENTS)
  const [doctors, setDoctors] = useLocalStorage('clinic_doctors', SEED_DOCTORS)
  const [appointments, setAppointments] = useLocalStorage('clinic_appointments', SEED_APPOINTMENTS)

  // --- Patients ---
  const addPatient = (data) => setPatients((prev) => [...prev, { id: genId('p'), ...data }])
  const updatePatient = (id, data) => setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)))
  const deletePatient = (id) => {
    setPatients((prev) => prev.filter((p) => p.id !== id))
    setAppointments((prev) => prev.filter((a) => a.patientId !== id))
  }

  // --- Médecins ---
  const addDoctor = (data) => setDoctors((prev) => [...prev, { id: genId('d'), ...data }])
  const updateDoctor = (id, data) => setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, ...data } : d)))
  const deleteDoctor = (id) => {
    setDoctors((prev) => prev.filter((d) => d.id !== id))
    setAppointments((prev) => prev.filter((a) => a.doctorId !== id))
  }

  // --- Rendez-vous ---
  const addAppointment = (data) => setAppointments((prev) => [...prev, { id: genId('a'), statut: 'planifié', ...data }])
  const updateAppointment = (id, data) => setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...data } : a)))
  const cancelAppointment = (id) => setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, statut: 'annulé' } : a)))
  const deleteAppointment = (id) => setAppointments((prev) => prev.filter((a) => a.id !== id))

  // --- Helpers ---
  const getPatientName = (id) => {
    const p = patients.find((p) => p.id === id)
    return p ? `${p.prenom} ${p.nom}` : 'Patient inconnu'
  }
  const getDoctorName = (id) => {
    const d = doctors.find((d) => d.id === id)
    return d ? `Dr ${d.prenom} ${d.nom}` : 'Médecin inconnu'
  }

  const value = {
    patients, addPatient, updatePatient, deletePatient,
    doctors, addDoctor, updateDoctor, deleteDoctor,
    appointments, addAppointment, updateAppointment, cancelAppointment, deleteAppointment,
    getPatientName, getDoctorName,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData doit être utilisé dans DataProvider')
  return ctx
}
