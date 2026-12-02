import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeAll, beforeEach } from 'vitest'

beforeAll(() => {
  const dialog = HTMLDialogElement.prototype
  if (!dialog.showModal) {
    Object.defineProperty(dialog, 'showModal', {
      value(this: HTMLDialogElement) { this.open = true },
      configurable: true,
    })
  }
  if (!dialog.close) {
    Object.defineProperty(dialog, 'close', {
      value(this: HTMLDialogElement) { this.open = false },
      configurable: true,
    })
  }
})

beforeEach(() => {
  window.localStorage.clear()
  window.history.replaceState(null, '', '/')
})

afterEach(cleanup)
