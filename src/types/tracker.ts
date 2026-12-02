export interface MedicineInput {
  name: string
  dosage: string
  category: string
  quantity: number
  unit: string
  expirationDate: string
}

export interface Medicine extends MedicineInput {
  id: string
  createdAt: string
  sample?: boolean
}

export interface Schedule {
  id: string
  medicineId: string
  name: string
  dosage: string
  time: string
  startsOn: string
  endsBefore?: string
  sample?: boolean
}

export interface IntakeRecord {
  medicineId: string
  name: string
  dosage: string
  date: string
  time: string
  sample?: boolean
}

export interface Dose extends IntakeRecord {
  id: string
  taken: boolean
}

export interface TrackerData {
  medicines: Medicine[]
  schedules: Schedule[]
  intakes: IntakeRecord[]
}

export type ExpirationStatus = 'expired' | 'expiring-soon' | 'valid'
