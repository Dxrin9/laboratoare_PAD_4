const dayInMs = 86_400_000

export function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function localDate(key: string): Date {
  return new Date(`${key}T12:00:00`)
}

export function addDays(key: string, amount: number): string {
  const date = localDate(key)
  date.setDate(date.getDate() + amount)
  return dateKey(date)
}

export function daysBetween(first: string, last: string): number {
  return (Date.parse(last) - Date.parse(first)) / dayInMs
}

export function isDateKey(key: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && dateKey(localDate(key)) === key
}

export function weekOf(key: string): string[] {
  const monday = addDays(key, -((localDate(key).getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index))
}

export function formatDate(key: string, options: Intl.DateTimeFormatOptions): string {
  return localDate(key).toLocaleDateString('en-US', options)
}

export function formatTime(key: string): string {
  const [hour, minute] = key.split(':').map(Number)
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`
}
