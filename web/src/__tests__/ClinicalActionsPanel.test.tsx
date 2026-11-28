import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  mockListDiagnosticRecommendations,
  mockCreateDiagnosticRecommendation,
  mockListDeviceOrders,
  mockListOrderRefusals,
  mockListReceptaNaRuch,
  mockGetMedicalDeviceCatalog,
} = vi.hoisted(() => ({
  mockListDiagnosticRecommendations: vi.fn(),
  mockCreateDiagnosticRecommendation: vi.fn(),
  mockListDeviceOrders: vi.fn(),
  mockListOrderRefusals: vi.fn(),
  mockListReceptaNaRuch: vi.fn(),
  mockGetMedicalDeviceCatalog: vi.fn(),
}))

vi.mock('@/api/treatment', () => ({
  treatmentApi: {
    listDiagnosticRecommendations: mockListDiagnosticRecommendations,
    createDiagnosticRecommendation: mockCreateDiagnosticRecommendation,
    listDeviceOrders: mockListDeviceOrders,
    listOrderRefusals: mockListOrderRefusals,
    listReceptaNaRuch: mockListReceptaNaRuch,
    getMedicalDeviceCatalog: mockGetMedicalDeviceCatalog,
  },
}))

import { ClinicalActionsPanel } from '@/pages/patients/ClinicalActionsPanel'

describe('ClinicalActionsPanel recommendation saving', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockListDiagnosticRecommendations.mockResolvedValue([])
    mockListDeviceOrders.mockResolvedValue([])
    mockListOrderRefusals.mockResolvedValue([])
    mockListReceptaNaRuch.mockResolvedValue([])
    mockGetMedicalDeviceCatalog.mockResolvedValue({ groups: [], items: [] })
    mockCreateDiagnosticRecommendation.mockResolvedValue({
      id: 'rec-1',
      episode: 'ep-1',
      recommendation_type: 'MEDICAL_CONSULTATION',
      target_specialty: 'Ortopeda',
      body_area: 'Bark',
      justification: 'Ból przy odwodzeniu',
      red_flags_noted: false,
      funding_hint: 'SELF_PAY',
      funding_hint_label: 'Prywatnie',
      therapist_name: 'Jan Kowalski',
      disclaimer: '',
      created_at: '2026-11-28T15:00:00Z',
    })
  })

  it('does not trigger onEpisodePossiblyUpdated when saving recommendation without red flags', async () => {
    const onEpisodePossiblyUpdated = vi.fn()
    const { container } = render(
      <ClinicalActionsPanel
        patientId="pat-1"
        episodeId="ep-1"
        onEpisodePossiblyUpdated={onEpisodePossiblyUpdated}
      />,
    )

    const textarea = await screen.findByLabelText(/Uzasadnienie/i)
    fireEvent.change(textarea, { target: { value: 'Ból przy odwodzeniu' } })

    const submitBtn = screen.getByRole('button', { name: /Zapisz rekomendację/i })
    fireEvent.submit(submitBtn.closest('form') ?? container.querySelector('form')!)

    await waitFor(() => {
      expect(mockCreateDiagnosticRecommendation).toHaveBeenCalledTimes(1)
    })
    expect(onEpisodePossiblyUpdated).not.toHaveBeenCalled()
  })

  it('triggers onEpisodePossiblyUpdated when saving recommendation with red flags checked', async () => {
    const onEpisodePossiblyUpdated = vi.fn()
    const { container } = render(
      <ClinicalActionsPanel
        patientId="pat-1"
        episodeId="ep-1"
        onEpisodePossiblyUpdated={onEpisodePossiblyUpdated}
      />,
    )

    const textarea = await screen.findByLabelText(/Uzasadnienie/i)
    fireEvent.change(textarea, { target: { value: 'Objawy neurologiczne' } })

    const redFlagsCheckbox = screen.getByLabelText(/Czerwone flagi/i)
    fireEvent.click(redFlagsCheckbox)

    const submitBtn = screen.getByRole('button', { name: /Zapisz rekomendację/i })
    fireEvent.submit(submitBtn.closest('form') ?? container.querySelector('form')!)

    await waitFor(() => {
      expect(onEpisodePossiblyUpdated).toHaveBeenCalledTimes(1)
    })
  })
})
