import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import type { Visit } from '@/api/types'
import { ToastProvider } from '@/components/ui/ToastContext'
import { VisitFormModal } from '@/pages/schedule/VisitFormModal'

const mockUpdateVisit = vi.fn()

vi.mock('@/api/scheduling', () => ({
  schedulingApi: {
    listTherapyTypes: vi.fn().mockResolvedValue([
      {
        id: 'tt-1',
        name: 'Terapia manualna',
        group: 'MANUAL',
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

describe('VisitFormModal status actions', () => {
  it('marks a SCHEDULED visit as COMPLETED or NO_SHOW via schedulingApi.updateVisit', async () => {
    const onUpdated = vi.fn()
    const onClose = vi.fn()
    const visit: Visit = {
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

    mockUpdateVisit.mockResolvedValueOnce({ ...visit, status: 'COMPLETED' })

    render(
      <ToastProvider>
        <VisitFormModal
          open
          day={new Date('2026-12-18T00:00:00Z')}
          visit={visit}
          onClose={onClose}
          onCreated={vi.fn()}
          onUpdated={onUpdated}
        />
      </ToastProvider>,
    )

    const completeBtn = await screen.findByRole('button', { name: 'Oznacz jako zakończoną' })
    fireEvent.click(completeBtn)

    await waitFor(() => {
      expect(mockUpdateVisit).toHaveBeenCalledWith('visit-1', {
        status: 'COMPLETED',
        patient_summary: 'Zalecenia domowe',
      })
    })
    expect(onUpdated).toHaveBeenCalledWith(expect.objectContaining({ status: 'COMPLETED' }))
    expect(onClose).toHaveBeenCalledTimes(1)

    mockUpdateVisit.mockResolvedValueOnce({ ...visit, status: 'NO_SHOW' })
    const noShowBtn = screen.getByRole('button', { name: 'Nieobecność' })
    fireEvent.click(noShowBtn)

    await waitFor(() => {
      expect(mockUpdateVisit).toHaveBeenCalledWith('visit-1', {
        status: 'NO_SHOW',
        patient_summary: 'Zalecenia domowe',
      })
    })
  })
})
