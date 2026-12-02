import { useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import type { Medicine, MedicineInput } from '../../types/tracker'
import { isDateKey } from '../../utils/dates'
import { validQuantity } from '../../utils/tracker'
import { Dialog } from '../common/Dialog'

export function MedicineForm({ medicine, initialTimes, onClose, onSave }: {
  medicine?: Medicine
  initialTimes: string[]
  onClose: () => void
  onSave: (input: MedicineInput, times: string[]) => void
}) {
  const [times, setTimes] = useState(() => initialTimes.map((time, id) => ({ id, time })))
  const [nextTimeId, setNextTimeId] = useState(initialTimes.length)
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const value = (field: string) => String(fields.get(field) ?? '').trim()
    const input = {
      name: value('name'),
      dosage: value('dosage'),
      category: value('category'),
      quantity: Number(value('quantity')),
      unit: value('unit'),
      expirationDate: value('expirationDate'),
    }
    const scheduled = times.map(({ time }) => time)

    if (!input.name || !input.dosage || !input.category || !input.unit || !value('quantity') || !validQuantity(input.quantity) || !isDateKey(input.expirationDate)) {
      setError('Complete every field and enter a whole quantity of zero or more.')
      return
    }
    if (scheduled.some((time) => !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) || new Set(scheduled).size !== scheduled.length) {
      setError('Enter a different time for each scheduled dose.')
      return
    }
    onSave(input, scheduled)
  }

  return (
    <Dialog title={medicine ? 'Edit medicine' : 'Add medicine'} onClose={onClose}>
      <form onSubmit={submit} className="medicine-form">
        <label className="full-field">Medicine name<input required name="name" defaultValue={medicine?.name} maxLength={80} placeholder="e.g. Vitamin D3" /></label>
        <label>Dosage<input required name="dosage" defaultValue={medicine?.dosage} maxLength={60} placeholder="e.g. 1 capsule" /></label>
        <label>Category<input required name="category" defaultValue={medicine?.category} maxLength={50} placeholder="e.g. Vitamins" /></label>
        <label>Quantity<input required name="quantity" defaultValue={medicine?.quantity} type="number" min="0" step="1" /></label>
        <label>Unit<input required name="unit" defaultValue={medicine?.unit} maxLength={30} placeholder="e.g. Capsules" /></label>
        <label className="full-field">Expiration date<input required name="expirationDate" defaultValue={medicine?.expirationDate} type="date" min="1000-01-01" max="9999-12-31" /></label>
        <fieldset className="schedule-fields full-field">
          <legend>Daily schedule <span className="muted">(optional)</span></legend>
          {times.map(({ id, time }, index) => (
            <div className="schedule-field" key={id}>
              <input aria-label={`Dose time ${index + 1}`} type="time" value={time} required onChange={(event) => {
                const newTime = event.target.value
                setTimes((existing) => existing.map((field) => field.id === id ? { id, time: newTime } : field))
              }} />
              <button type="button" className="icon-button" aria-label={`Remove dose time ${index + 1}`} onClick={() => setTimes((existing) => existing.filter((field) => field.id !== id))}><X size={18} /></button>
            </div>
          ))}
          <button type="button" className="text-button" onClick={() => {
            setTimes([...times, { id: nextTimeId, time: '' }])
            setNextTimeId(nextTimeId + 1)
          }}><Plus size={17} /> Add time</button>
        </fieldset>
        {error && <p className="notice full-field" role="alert">{error}</p>}
        <div className="dialog-actions full-field">
          <button type="button" className="button secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button primary">{medicine ? 'Save changes' : 'Save medicine'}</button>
        </div>
      </form>
    </Dialog>
  )
}
