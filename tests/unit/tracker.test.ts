import { describe, expect, it } from 'vitest'
import type { Medicine, Schedule } from '../../src/types/tracker'
import { removeMedicine, saveMedicine } from '../../src/services/tracker'
import { adherence, dosesForDate, expirationStatus, findMedicines, schedulesForDate, validQuantity } from '../../src/utils/tracker'

const today = '2026-12-02'
const medicine: Medicine = {
  id: 'first', createdAt: '2026-12-01', name: 'Vitamin D3', dosage: '1 capsule',
  category: 'Vitamins', quantity: 10, unit: 'Capsules', expirationDate: '2027-02-01',
}
const schedule: Schedule = {
  id: 'schedule-1', medicineId: medicine.id, name: medicine.name, dosage: medicine.dosage,
  time: '08:00', startsOn: '2026-12-01',
}

describe('tracker rules', () => {
  it('UT-01 classifies expired, expiring soon and valid medicines at the boundaries', () => {
    expect(expirationStatus('2026-12-01', today)).toBe('expired')
    expect(expirationStatus(today, today)).toBe('expiring-soon')
    expect(expirationStatus('2027-01-01', today)).toBe('expiring-soon')
    expect(expirationStatus('2027-01-02', today)).toBe('valid')
  })

  it('UT-02 accepts whole nonnegative stock quantities', () => {
    expect([0, 12, -1, 1.5, NaN].map(validQuantity)).toEqual([true, true, false, false, false])
  })

  it('UT-03 rounds adherence and handles an empty schedule', () => {
    expect(adherence(2, 3)).toBe(67)
git    expect(adherence(0, 0)).toBe(0)
  })

  it('UT-04 searches medicine names case-insensitively', () => {
    expect(findMedicines([medicine], '  ITAMIN ')).toEqual([medicine])
    expect(findMedicines([medicine], 'capsule')).toEqual([])
  })

  it('UT-05 filters daily schedules with inclusive start and exclusive end dates', () => {
    const ended = { ...schedule, endsBefore: '2026-12-03' }
    expect(schedulesForDate([ended], '2026-11-30')).toEqual([])
    expect(schedulesForDate([ended], today)).toEqual([ended])
    expect(schedulesForDate([ended], '2026-12-03')).toEqual([])
  })

  it('retains recorded and historic doses after a schedule is edited and then removed', () => {
    const record = { medicineId: medicine.id, name: medicine.name, dosage: medicine.dosage, date: today, time: schedule.time }
    const data = { medicines: [medicine], schedules: [schedule], intakes: [record] }
    const edited = saveMedicine(data, { ...medicine, dosage: '2 capsules' }, ['08:00', '18:00'], today, medicine.id)
    expect(dosesForDate(edited.schedules, edited.intakes, today).map(({ time, taken }) => [time, taken])).toEqual([['08:00', true], ['18:00', false]])

    const removed = removeMedicine(edited, medicine.id, today)
    expect(dosesForDate(removed.schedules, removed.intakes, today)).toHaveLength(1)
    expect(dosesForDate(removed.schedules, removed.intakes, '2026-12-01')).toHaveLength(1)
    expect(dosesForDate(removed.schedules, removed.intakes, '2026-12-03')).toEqual([])
  })
})
