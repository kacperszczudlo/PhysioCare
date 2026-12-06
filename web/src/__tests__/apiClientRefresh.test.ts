import { afterEach, describe, expect, it, vi } from 'vitest'

import { ApiError, apiRequest, refreshAccessToken } from '@/api/client'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('Single-Flight JWT refresh in apiRequest & refreshAccessToken', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('wysyła dokładnie jedno żądanie /auth/refresh/ dla równoległych odpowiedzi 401', async () => {
    let refreshCalls = 0
    let refreshResolved = false

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.endsWith('/auth/refresh/')) {
        refreshCalls += 1
        await new Promise((resolve) => setTimeout(resolve, 15))
        refreshResolved = true
        return jsonResponse(200, { detail: 'ok' })
      }
      if (!refreshResolved) {
        return jsonResponse(401, { detail: 'Token expired' })
      }
      return jsonResponse(200, { endpoint: url })
    })

    const results = await Promise.all([
      apiRequest<{ endpoint: string }>('/patients/'),
      apiRequest<{ endpoint: string }>('/visits/'),
      apiRequest<{ endpoint: string }>('/exercises/'),
    ])

    expect(refreshCalls).toBe(1)
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/v1/auth/refresh/',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    )
    expect(results.map((r) => r.endpoint)).toEqual([
      '/api/v1/patients/',
      '/api/v1/visits/',
      '/api/v1/exercises/',
    ])
  })

  it('zwraca false przy błędzie odświeżania i resetuje refreshPromise przed kolejną próbą', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(401, { detail: 'Refresh expired' }))
      .mockResolvedValueOnce(jsonResponse(200, { detail: 'ok' }))

    const firstAttempt = await refreshAccessToken()
    const secondAttempt = await refreshAccessToken()

    expect(firstAttempt).toBe(false)
    expect(secondAttempt).toBe(true)
  })

  it('rzuca ApiError 401 bez ponawiania w pętli, gdy odświeżenie sesji się nie powiedzie', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.endsWith('/auth/refresh/')) {
        return jsonResponse(401, { detail: 'Invalid refresh token' })
      }
      return jsonResponse(401, { detail: 'Unauthorized' })
    })

    await expect(apiRequest('/me/profile/')).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
    } satisfies Partial<ApiError>)

    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })
})
