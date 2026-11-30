import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ToastProvider } from '@/components/ui/ToastContext'
import { PatientAssignments } from '@/pages/patients/PatientAssignments'

const { listAssignmentsMock } = vi.hoisted(() => ({
  listAssignmentsMock: vi.fn().mockResolvedValue([
    {
      id: 'assign-future-1',
      exercise_id: 'ex-1',
      exercise_title: 'Rotacja barków w staniu',
      media_type: 'VIDEO',
      file_url: 'https://example.com/video.mp4',
      patient_id: 'pat-1',
      episode_id: null,
      dosage: '3x10',
      start_date: '2099-12-15',
      end_date: '2099-12-20',
      assigned_at: '2026-11-30T10:00:00Z',
    },
  ]),
}))

vi.mock('@/api/exercises', () => ({
  exercisesApi: {
    listAssignments: listAssignmentsMock,
    updateAssignment: vi.fn(),
    deleteAssignment: vi.fn(),
  },
}))

vi.mock('@/components/AuthMedia', () => ({
  AuthMediaVideo: () => null,
  AuthMediaPdfLink: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}))

describe('PatientAssignments', () => {
  it('loads all assignments without active=true filter so future-dated assignments remain visible', async () => {
    render(
      <ToastProvider>
        <PatientAssignments patientId="pat-1" />
      </ToastProvider>,
    )

    await waitFor(() => {
      expect(screen.getByText('Rotacja barków w staniu')).toBeInTheDocument()
    })
    expect(listAssignmentsMock).toHaveBeenCalledWith('pat-1')
  })
})
