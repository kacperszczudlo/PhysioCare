import { afterEach, describe, expect, it, vi } from 'vitest'
import { getAuthenticatedMediaSource, openAuthenticatedPdf } from '@/lib/authMedia'
import { sharePatientDataExport } from '@/lib/dataExport'

const { platformMock } = vi.hoisted(() => ({
  platformMock: { OS: 'web' },
}))

vi.mock('react-native', () => ({
  Linking: { canOpenURL: vi.fn(), openURL: vi.fn() },
  Platform: platformMock,
}))

vi.mock('expo-file-system/legacy', () => ({
  cacheDirectory: null,
  writeAsStringAsync: vi.fn(),
}))

vi.mock('expo-sharing', () => ({
  isAvailableAsync: vi.fn().mockResolvedValue(false),
  shareAsync: vi.fn(),
}))

vi.mock('expo-constants', () => ({
  default: { expoConfig: {} },
}))

vi.mock('expo-secure-store', () => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}))

vi.mock('@/api/client', () => ({
  API_BASE_URL: 'http://localhost:8000/api/v1',
  refreshAccessToken: vi.fn().mockResolvedValue(false),
}))

vi.mock('@/api/tokenStorage', () => ({
  tokenStorage: {
    getAccess: vi.fn().mockResolvedValue('mock-token'),
  },
}))

describe('web PDF and GDPR data export', () => {
  afterEach(() => {
    platformMock.OS = 'web'
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('opens authenticated PDF via fetch + Blob + window.open on web', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(new Blob(['%PDF-1.4']), { status: 200 }))
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:pdf-1')
    const openSpy = vi.fn()
    vi.stubGlobal('open', openSpy)

    const result = await openAuthenticatedPdf('/media/docs/test.pdf', 'test.pdf')

    expect(result).toEqual({ ok: true })
    expect(fetchSpy).toHaveBeenCalled()
    expect(createObjectUrlSpy).toHaveBeenCalled()
    expect(openSpy).toHaveBeenCalledWith('blob:pdf-1', '_blank', 'noopener,noreferrer')
  })

  it('downloads GDPR JSON export via Blob anchor on web without cacheDirectory', async () => {
    const clickSpy = vi.fn()
    const appendSpy = vi.fn()
    const removeSpy = vi.fn()
    vi.stubGlobal('document', {
      createElement: vi.fn().mockReturnValue({ href: '', download: '', click: clickSpy }),
      body: { appendChild: appendSpy, removeChild: removeSpy },
    })
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:export-1')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    const res = await sharePatientDataExport({
      exported_at: '2026-11-30T12:00:00Z',
    } as any)

    expect(res).toMatchObject({ delivered: true, mode: 'saved' })
    expect(clickSpy).toHaveBeenCalledTimes(1)
  })

  it('fetches protected exercise video as blob URL on web and returns external video URLs directly', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(new Blob(['mp4-bytes']), { status: 200 }))
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:video-1')

    const protectedSource = await getAuthenticatedMediaSource('/media/exercises/demo.mp4')
    expect(protectedSource).toEqual({ uri: 'blob:video-1' })
    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:8000/media/exercises/demo.mp4',
      expect.objectContaining({
        headers: { Authorization: 'Bearer mock-token' },
      }),
    )
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1)

    const externalSource = await getAuthenticatedMediaSource('https://cdn.example.com/video.mp4')
    expect(externalSource).toEqual({ uri: 'https://cdn.example.com/video.mp4' })
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })
})
