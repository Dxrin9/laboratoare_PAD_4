import { useState } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Dialog } from './components/common/Dialog'
import { Layout } from './components/layout/Layout'
import { MedicineForm } from './components/medicine/MedicineForm'
import { useTracker } from './hooks/useTracker'
import { Inventory } from './pages/Inventory'
import { Overview } from './pages/Overview'
import { Progress } from './pages/Progress'
import { TodayPlan } from './pages/TodayPlan'
import { removeMedicine, removeSamples, saveMedicine, toggleDose } from './services/tracker'
import type { Dose, Medicine } from './types/tracker'

type Modal = { kind: 'form'; medicine?: Medicine } | { kind: 'delete'; medicine: Medicine } | { kind: 'samples' }

function Tracker() {
  const { data, updateData, today, hour, storageError } = useTracker()
  const [modal, setModal] = useState<Modal>()
  const hasSamples = [data.medicines, data.schedules, data.intakes].some((items) => items.some(({ sample }) => sample))
  const close = () => setModal(undefined)
  const toggle = (dose: Dose) => updateData((current) => toggleDose(current, dose))

  return (
    <Layout today={today} storageError={storageError} hasSamples={hasSamples}
      onAdd={() => setModal({ kind: 'form' })} onClear={() => setModal({ kind: 'samples' })}>
      <Routes>
        <Route path="/" element={<Overview data={data} today={today} hour={hour} onToggle={toggle} />} />
        <Route path="/today" element={<TodayPlan data={data} today={today} onToggle={toggle} />} />
        <Route path="/inventory" element={<Inventory medicines={data.medicines} today={today}
          onEdit={(medicine) => setModal({ kind: 'form', medicine })} onDelete={(medicine) => setModal({ kind: 'delete', medicine })} />} />
        <Route path="/progress" element={<Progress data={data} today={today} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {modal?.kind === 'form' && <MedicineForm medicine={modal.medicine} onClose={close}
        initialTimes={data.schedules.filter((schedule) => schedule.medicineId === modal.medicine?.id && !schedule.endsBefore).map(({ time }) => time).sort()}
        onSave={(input, times) => {
          updateData((current) => saveMedicine(current, input, times, today, modal.medicine?.id))
          close()
        }} />}
      {modal?.kind === 'delete' && <Dialog title="Delete medicine?" onClose={close}>
        <p>Remove <strong>{modal.medicine.name}</strong> from your inventory and daily plan? Recorded doses will stay in your history.</p>
        <div className="dialog-actions"><button className="button secondary" onClick={close}>Cancel</button>
          <button className="button danger" onClick={() => {
            updateData((current) => removeMedicine(current, modal.medicine.id, today))
            close()
          }}>Delete medicine</button></div>
      </Dialog>}
      {modal?.kind === 'samples' && <Dialog title="Remove sample data?" onClose={close}>
        <p>This clears the sample medicines and their intake history. Medicines you add or edit are kept.</p>
        <div className="dialog-actions"><button className="button secondary" onClick={close}>Cancel</button>
          <button className="button danger" onClick={() => {
            updateData(removeSamples)
            close()
          }}>Remove sample data</button></div>
      </Dialog>}
    </Layout>
  )
}

export default function App() {
  return <HashRouter><Tracker /></HashRouter>
}
