import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Visit } from '@/api/types'
import { ToastProvider } from '@/components/ui/ToastContext'
import { VisitFormModal } from '@/pages/schedule/VisitFormModal'

const mockUpdateVisit = vi.fn()

vi.mock('@/api/scheduling', () => ({
  schedulingApi: {
    seedTherapyTypePresets: vi.fn().mockResolvedValue([
      {
        id: 'tt-1',
        name: 'Terapia manualna',
        duration_min: 45,
        color_hex: '#3D5C32',
      },
    ]),
    listTherapyTypePresets: vi.fn().mockResolvedValue([
      {
        name: 'Terapia manualna',
        group: 'kind',
        description: 'Terapia manualna',
        duration_min: 45,
        color_hex: '#3D5C32',
      },
    ]),
    updateVisit: (...args: unknown[]) => mockUpdateVisit(...args),
  },
}))

vi.mock('@/api/treatment', () => ({
  patientsApi: {
    list: vi.fn().mockResolvedValue([]),
  },
}))

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal() {
    this.open = true
  }
  HTMLDialogElement.prototype.close ??= function close() {
    this.open = false
  }
})

beforeEach(() => {
  mockUpdateVisit.mockReset()
})

const baseVisit: Visit = {
  id: 'visit-1',
  patient: 'pat-1',
  therapist: 'ther-1',
  episode: null,
  patient_first_name: 'Jan',
  patient_last_name: 'Kowalski',
  therapy_type: 'tt-1',
  therapy_type_name: 'Terapia manualna',
  therapy_type_color: '#3D5C32',
  therapy_type_duration_min: 45,
  start_at: '2026-12-18T10:00:00Z',
  end_at: '2026-12-18T10:45:00Z',
  status: 'SCHEDULED',
  prep_instructions: '',
  patient_summary: 'Zalecenia domowe',
  patient_note: '',
  cancel_reason: '',
  location_address: 'Gabinet 1',
  review: null,
  created_at: '2026-12-18T08:00:00Z',
}

describe('VisitFormModal status selector', () => {
  it('saves selected COMPLETED status only when clicking Zapisz zmiany', async () => {
    const onUpdated = vi.fn()
    const onClose = vi.fn()

    mockUpdateVisit.mockResolvedValueOnce({ ...baseVisit, status: 'COMPLETED' })

    render(
      <ToastProvider>
        <VisitFormModal
          open
          day={new Date('2026-12-18T00:00:00Z')}
          visit={baseVisit}
          onClose={onClose}
          onCreated={vi.fn()}
          onUpdated={onUpdated}
        />
      </ToastProvider>,
    )

    const completedOption = await screen.findByRole('button', { name: 'Zakończona' })
    fireEvent.click(completedOption)
    expect(mockUpdateVisit).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Zapisz zmiany' }))

    await waitFor(() => {
      expect(mockUpdateVisit).toHaveBeenCalledWith(
        'visit-1',
        expect.objectContaining({
          status: 'COMPLETED',
          patient_summary: 'Zalecenia domowe',
        }),
      )
    })
    expect(onUpdated).toHaveBeenCalledWith(expect.objectContaining({ status: 'COMPLETED' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('allows reverting an accidental NO_SHOW visit back to COMPLETED or SCHEDULED', async () => {
    const noShowVisit: Visit = { ...baseVisit, status: 'NO_SHOW' }
    const onUpdated = vi.fn()

    mockUpdateVisit.mockResolvedValueOnce({ ...noShowVisit, status: 'COMPLETED' })

    render(
      <ToastProvider>
        <VisitFormModal
          open
          day={new Date('2026-12-18T00:00:00Z')}
          visit={noShowVisit}
          onClose={vi.fn()}
          onCreated={vi.fn()}
          onUpdated={onUpdated}
        />
      </ToastProvider>,
    )

    const noShowOption = await screen.findByRole('button', { name: 'Nieobecność' })
    expect(noShowOption).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Zakończona' }))
    fireEvent.click(screen.getByRole('button', { name: 'Zapisz zmiany' }))

    await waitFor(() => {
      expect(mockUpdateVisit).toHaveBeenCalledWith(
        'visit-1',
        expect.objectContaining({ status: 'COMPLETED' }),
      )
    })
  })
})
