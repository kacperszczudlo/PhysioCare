import { afterEach, describe, expect, it, vi } from 'vitest'

import { fetchAuthenticatedMediaObjectUrl } from '@/lib/authMedia'

describe('fetchAuthenticatedMediaObjectUrl', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns external public URLs directly without calling fetch with credentials', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const externalUrl =
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'

    const result = await fetchAuthenticatedMediaObjectUrl(externalUrl)

    expect(result).toBe(externalUrl)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('fetches internal /media paths with credentials: include', async () => {
    const mockBlob = new Blob(['video'], { type: 'video/mp4' })
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      blob: async () => mockBlob,
    } as unknown as Response)
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:internal-1')

    const result = await fetchAuthenticatedMediaObjectUrl('/media/exercises/demo.mp4')

    expect(fetchSpy).toHaveBeenCalledWith(
      '/media/exercises/demo.mp4',
      expect.objectContaining({ credentials: 'include' }),
    )
    expect(createObjectUrlSpy).toHaveBeenCalled()
    expect(result).toBe('blob:internal-1')
  })
})
