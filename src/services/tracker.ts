import type { Dose, Medicine, MedicineInput, Schedule, TrackerData } from '../types/tracker'
import { addDays, dateKey } from '../utils/dates'

export const storageKey = 'medicine-tracker-v1'

function emptyTracker(): TrackerData {
  return { medicines: [], schedules: [], intakes: [] }
}

function sampleTracker(today: string): TrackerData {
  const samples = [
    { name: 'Vitamin D3', dosage: '1 capsule', category: 'Vitamins', quantity: 18, unit: 'Capsules', days: 12, time: '08:00' },
    { name: 'Omega-3', dosage: '1 softgel', category: 'Supplements', quantity: 20, unit: 'Softgels', days: 68, time: '09:00' },
    { name: 'Vitamin C', dosage: '1 tablet', category: 'Vitamins', quantity: 24, unit: 'Tablets', days: 95, time: '13:00' },
    { name: 'Magnesium', dosage: '1 tablet', category: 'Supplements', quantity: 8, unit: 'Tablets', days: 24, time: '18:00' },
    { name: 'Zinc', dosage: '1 tablet', category: 'Supplements', quantity: 16, unit: 'Tablets', days: 110, time: '21:00' },
  ]
  const start = addDays(today, -6)
  const medicines = samples.map(({ days, time: _time, ...fields }, index) => ({
    ...fields, id: `sample-${index}`, sample: true, createdAt: start, expirationDate: addDays(today, days),
  }))
  const schedules = medicines.map(({ id, name, dosage }, index) => ({
    id: `sample-schedule-${index}`, medicineId: id, name, dosage, time: samples[index].time, startsOn: start, sample: true,
  }))
  const intakes = [4, 3, 4, 5, 3, 5, 3].flatMap((count, index) => schedules.slice(0, count).map(({ medicineId, name, dosage, time }) => ({
    medicineId, name, dosage, time, date: addDays(start, index), sample: true,
  })))

  return { medicines, schedules, intakes }
}

export function loadTracker(today: string): TrackerData {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw === null) return sampleTracker(today)
    const data: TrackerData = JSON.parse(raw)
    if (Array.isArray(data?.medicines) && Array.isArray(data.schedules) && Array.isArray(data.intakes)) return data
  } catch {
    // The app can still run when storage is unavailable.
  }
  return emptyTracker()
}

export function persistTracker(data: TrackerData): void {
  localStorage.setItem(storageKey, JSON.stringify(data))
}

export function saveMedicine(data: TrackerData, input: MedicineInput, times: string[], day: string, id?: string): TrackerData {
  const previous = data.medicines.find((medicine) => medicine.id === id)
  const medicine: Medicine = { ...input, id: previous?.id ?? crypto.randomUUID(), createdAt: previous?.createdAt ?? day }
  const schedules = data.schedules.map((schedule) => {
    if (schedule.medicineId !== medicine.id || schedule.endsBefore) return schedule
    const unchanged = times.includes(schedule.time) && schedule.name === medicine.name && schedule.dosage === medicine.dosage
    return unchanged ? { ...schedule, sample: undefined } : { ...schedule, endsBefore: day, sample: undefined }
  })

  for (const time of new Set(times)) {
    if (schedules.some((schedule) => schedule.medicineId === medicine.id && schedule.time === time && !schedule.endsBefore)) continue
    const schedule: Schedule = { id: crypto.randomUUID(), medicineId: medicine.id, name: medicine.name, dosage: medicine.dosage, time, startsOn: day }
    schedules.push(schedule)
  }

  return {
    medicines: previous ? data.medicines.map((item) => item.id === id ? medicine : item) : [...data.medicines, medicine],
    schedules,
    intakes: previous?.sample ? data.intakes.map((record) => record.medicineId === id ? { ...record, sample: undefined } : record) : data.intakes,
  }
}

export function removeMedicine(data: TrackerData, id: string, day: string): TrackerData {
  return {
    ...data,
    medicines: data.medicines.filter((item) => item.id !== id),
    schedules: data.schedules.map((schedule) => schedule.medicineId === id && !schedule.endsBefore ? { ...schedule, endsBefore: day } : schedule),
  }
}

export function toggleDose(data: TrackerData, dose: Dose): TrackerData {
  const { medicineId, name, dosage, date, time, sample } = dose
  if (date !== dateKey(new Date())) return data
  const matches = (record: TrackerData['intakes'][number]) => record.medicineId === medicineId && record.date === date && record.time === time
  const intakes = data.intakes.some(matches)
    ? data.intakes.filter((record) => !matches(record))
    : [...data.intakes, { medicineId, name, dosage, date, time, sample }]

  return { ...data, intakes }
}

export function removeSamples(data: TrackerData): TrackerData {
  return {
    medicines: data.medicines.filter((item) => !item.sample),
    schedules: data.schedules.filter((item) => !item.sample),
    intakes: data.intakes.filter((item) => !item.sample),
  }
}
