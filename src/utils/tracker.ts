import type { Dose, ExpirationStatus, IntakeRecord, Medicine, Schedule } from '../types/tracker'
import { daysBetween } from './dates'

export function expirationStatus(expiration: string, today: string): ExpirationStatus {
  const days = daysBetween(today, expiration)
  if (days < 0) return 'expired'
  return days <= 30 ? 'expiring-soon' : 'valid'
}

export function validQuantity(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0
}

export function adherence(taken: number, scheduled: number): number {
  return scheduled === 0 ? 0 : Math.round((taken / scheduled) * 100)
}

export function findMedicines(medicines: Medicine[], query: string): Medicine[] {
  const term = query.trim().toLowerCase()
  return medicines.filter((medicine) => medicine.name.toLowerCase().includes(term))
}

export function schedulesForDate(schedules: Schedule[], date: string): Schedule[] {
  return schedules.filter(({ startsOn, endsBefore }) => startsOn <= date && (!endsBefore || date < endsBefore))
}

function doseId({ medicineId, date, time }: IntakeRecord): string {
  return `${medicineId}/${date}/${time}`
}

export function dosesForDate(schedules: Schedule[], intakes: IntakeRecord[], date: string): Dose[] {
  const doses = new Map<string, Dose>()

  for (const { medicineId, name, dosage, time, sample } of schedulesForDate(schedules, date)) {
    const dose = { medicineId, name, dosage, date, time, sample }
    const id = doseId(dose)
    doses.set(id, { ...dose, id, taken: false })
  }

  for (const record of intakes.filter((entry) => entry.date === date)) {
    const id = doseId(record)
    doses.set(id, { ...record, id, taken: true })
  }

  return [...doses.values()].sort((first, second) => first.time.localeCompare(second.time) || first.name.localeCompare(second.name))
}

export function summarizeDoses(doses: Dose[]) {
  const taken = doses.filter((dose) => dose.taken).length
  return { total: doses.length, taken, percent: adherence(taken, doses.length) }
}
