// @vitest-environment jsdom

import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../../src/App'
import { storageKey } from '../../src/services/tracker'
import type { TrackerData } from '../../src/types/tracker'
import { addDays, dateKey } from '../../src/utils/dates'
import '../setup'

function stored(): TrackerData {
  return JSON.parse(localStorage.getItem(storageKey) ?? '{}')
}

function start(route = '/inventory', sample = false) {
  window.location.hash = route
  if (!sample) localStorage.setItem(storageKey, JSON.stringify({ medicines: [], schedules: [], intakes: [] }))
  return { user: userEvent.setup(), ...render(<App />) }
}

async function addMedicine(user: ReturnType<typeof userEvent.setup>, time?: string) {
  await user.click(screen.getByRole('button', { name: 'Add medicine' }))
  const form = within(screen.getByRole('dialog'))
  await user.type(form.getByLabelText('Medicine name'), 'Test Vitamin')
  await user.type(form.getByLabelText('Dosage'), '1 capsule')
  await user.type(form.getByLabelText('Category'), 'Vitamins')
  await user.type(form.getByLabelText('Quantity'), '12')
  await user.type(form.getByLabelText('Unit'), 'Capsules')
  fireEvent.change(form.getByLabelText('Expiration date'), { target: { value: addDays(dateKey(new Date()), 21) } })
  if (time) {
    await user.click(form.getByRole('button', { name: 'Add time' }))
    fireEvent.change(form.getByLabelText('Dose time 1'), { target: { value: time } })
  }
  await user.click(form.getByRole('button', { name: 'Save medicine' }))
}

describe('Medicine Tracker', () => {
  it('IT-01 adds a medicine and supports searching and filtering the inventory', async () => {
    const { user } = start()
    await addMedicine(user)
    expect(screen.getByRole('rowheader', { name: /Test Vitamin/ })).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Filter by expiration status'), 'valid')
    expect(screen.queryByText('Test Vitamin')).not.toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Filter by expiration status'), 'expiring-soon')
    await user.type(screen.getByLabelText('Search medicines'), 'vitamin')
    expect(screen.getByText('Test Vitamin')).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Search medicines'))
    await user.type(screen.getByLabelText('Search medicines'), 'other')
    expect(screen.queryByText('Test Vitamin')).not.toBeInTheDocument()
  })

  it('IT-02 edits a medicine and updates its persisted quantity', async () => {
    const { user } = start()
    await addMedicine(user)
    await user.click(screen.getByRole('button', { name: 'Edit Test Vitamin' }))
    const quantity = within(screen.getByRole('dialog')).getByLabelText('Quantity')
    await user.clear(quantity)
    await user.type(quantity, '4')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(screen.getByText('4 capsules')).toBeInTheDocument()
    expect(stored().medicines[0].quantity).toBe(4)
  })

  it('IT-03 deletes a medicine, cancels its upcoming dose and refreshes overview statistics', async () => {
    const { user } = start()
    await addMedicine(user, '08:00')
    await user.click(screen.getByRole('button', { name: 'Delete Test Vitamin' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete medicine' }))
    await user.click(screen.getByRole('link', { name: 'Overview' }))
    expect(screen.getByText('In inventory').parentElement).toHaveTextContent('0')
    expect(screen.getByText('No doses scheduled for this day.')).toBeInTheDocument()
    expect(stored().medicines).toEqual([])
  })

  it('IT-04 records a dose, updates daily adherence, and shows the intake in weekly history', async () => {
    const { user } = start()
    await addMedicine(user, '08:00')
    await user.click(screen.getByRole('link', { name: 'Today’s Plan' }))
    await user.click(screen.getByRole('button', { name: /Mark taken: Test Vitamin/ }))
    expect(screen.getByRole('img', { name: '100% complete' })).toBeInTheDocument()
    expect(stored().intakes).toHaveLength(1)
    await user.click(screen.getByRole('link', { name: 'Progress' }))
    expect(screen.getByText('Test Vitamin')).toBeInTheDocument()
    expect(screen.getByText('1 recorded dose this week')).toBeInTheDocument()
  })

  it('IT-05 recovers the inventory and schedule on remount', async () => {
    const { user, unmount } = start()
    await addMedicine(user, '08:00')
    unmount()
    render(<App />)
    expect(screen.getByText('Test Vitamin')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Today’s Plan' }))
    expect(screen.getByRole('button', { name: /Mark taken: Test Vitamin/ })).toBeInTheDocument()
  })

  it('clears the sample data while preserving the medicines the user added', async () => {
    const { user } = start('/inventory', true)
    await addMedicine(user)
    const sidebar = screen.getByRole('complementary')
    await user.click(within(sidebar).getByRole('button', { name: 'Remove sample data' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove sample data' }))
    expect(screen.getByText('Test Vitamin')).toBeInTheDocument()
    expect(screen.queryByText('Vitamin D3')).not.toBeInTheDocument()
    expect(stored().intakes).toHaveLength(0)
  })
})
