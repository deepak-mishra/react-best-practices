import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import { resetRenderCounts } from './shared/render-count'

afterEach(() => {
  cleanup()
  resetRenderCounts()
})
