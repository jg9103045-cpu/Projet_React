import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export function exportAppointmentsToPdf(appointments, getPatientName, getDoctorName) {
  const doc = new jsPDF()

  doc.setFontSize(16)
  doc.text('MediFlow — Liste des rendez-vous', 14, 18)
  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 14, 24)

  const rows = appointments.map((a) => [
    a.date,
    a.heure,
    getPatientName(a.patientId),
    getDoctorName(a.doctorId),
    a.motif,
    a.statut,
  ])

  autoTable(doc, {
    startY: 30,
    head: [['Date', 'Heure', 'Patient', 'Médecin', 'Motif', 'Statut']],
    body: rows,
    headStyles: { fillColor: [45, 106, 106] },
    styles: { fontSize: 9 },
  })

  doc.save(`rendez-vous_${new Date().toISOString().slice(0, 10)}.pdf`)
}
