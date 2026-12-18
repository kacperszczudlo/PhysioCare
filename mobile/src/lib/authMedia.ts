/**
 * @file authMedia.ts
 * @description Plik pomocniczy do obsługi chronionych zasobów multimedialnych (obrazy, filmy, PDF) wymagających nagłówka autoryzacyjnego Bearer JWT.
 */

import { useEffect, useState } from 'react'

import { API_BASE_URL, refreshAccessToken } from '@/api/client'
import { tokenStorage } from '@/api/tokenStorage'
import { rewriteLocalhostToLan } from '@/lib/lanHost'
import { resolveMediaUrl } from '@/lib/mediaUrl'

/**
 * Struktura źródła pliku multimedialnego z dołączonymi nagłówkami autoryzacji HTTP.
 */
export type AuthenticatedMediaSource = {
  /** Adres URL pliku multimedialnego */
  uri: string
  /** Nagłówki HTTP (w tym Authorization Bearer) */
  headers?: Record<string, string>
}

function isExternalMediaUrl(resolved: string): boolean {
  if (!/^https?:\/\//i.test(resolved)) {
    return false
  }
  try {
    const targetOrigin = new URL(resolved).origin
    const apiOrigin = API_BASE_URL.startsWith('http') ? new URL(API_BASE_URL).origin : null
    if (apiOrigin && targetOrigin === apiOrigin) {
      return false
    }
    if (typeof window !== 'undefined' && targetOrigin === window.location.origin) {
      return false
    }
    return true
  } catch {
    return false
  }
}

/**
 * Pobiera chroniony plik wideo lub multimedialny z automatycznym odświeżeniem tokenu
 * i zwraca lokalne źródło (`blob:` na Expo Web lub `file://` na urządzeniu mobilnym).
 * Zewnętrzne adresy URL zwraca bezpośrednio bez nagłówka `Authorization`.
 *
 * @param path - Względna lub bezwzględna ścieżka do pliku multimedialnego.
 * @returns Zwraca obietnicę z obiektem `AuthenticatedMediaSource` lub `null`.
 */
export async function getAuthenticatedMediaSource(
  path: string | null | undefined,
): Promise<AuthenticatedMediaSource | null> {
  const uri = resolveMediaUrl(path)
  if (!uri) {
    return null
  }

  if (isExternalMediaUrl(uri)) {
    return { uri }
  }

  const downloaded = await downloadAuthenticatedFile(path as string, 'exercise.mp4')
  if (!downloaded.uri) {
    return null
  }

  return { uri: downloaded.uri }
}

/** Tworzy bezwzględny URL z uwzględnieniem mapowania hosta LAN */
function mediaAbsoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return rewriteLocalhostToLan(path)
  }
  if (path.startsWith('/api/')) {
    const origin = API_BASE_URL.replace(/\/api\/v1\/?$/, '')
    return `${origin}${path}`
  }
  return resolveMediaUrl(path) ?? path
}

/** Wyciąga bezpieczną nazwę pliku z podanej ścieżki */
function filenameFromPath(path: string, fallback: string): string {
  const cleaned = path.split('?')[0] ?? path
  const base = cleaned.split('/').pop()
  if (base && base.includes('.')) {
    return base
  }
  return fallback
}

async function downloadAuthenticatedFile(
  path: string,
  filenameHint = 'document.pdf',
): Promise<{ uri: string } | { uri: null; status?: number; error?: string }> {
  const access = await tokenStorage.getAccess()
  if (!access) {
    return { uri: null, status: 401, error: 'Brak aktywnej sesji.' }
  }

  const url = mediaAbsoluteUrl(path)
  const { Platform } = await import('react-native')
  if (Platform.OS === 'web') {
    let response = await fetch(url, {
      headers: { Authorization: `Bearer ${access}` },
    })
    if (response.status === 401) {
      const refreshed = await refreshAccessToken()
      if (refreshed) {
        const nextAccess = await tokenStorage.getAccess()
        if (nextAccess) {
          response = await fetch(url, {
            headers: { Authorization: `Bearer ${nextAccess}` },
          })
        }
      }
    }
    if (!response.ok) {
      return { uri: null, status: response.status }
    }
    const blob = await response.blob()
    return { uri: URL.createObjectURL(blob) }
  }

  const FileSystem = await import('expo-file-system/legacy')
  const cacheDir = FileSystem.cacheDirectory
  if (!cacheDir) {
    return { uri: null, error: 'Brak dostępu do pamięci podręcznej.' }
  }
  const safeName = filenameFromPath(path, filenameHint).replace(/[^a-zA-Z0-9._-]/g, '_')
  const target = `${cacheDir}${Date.now()}-${safeName}`

  let result = await FileSystem.downloadAsync(url, target, {
    headers: { Authorization: `Bearer ${access}` },
  })

  if (result.status === 401) {
    const refreshed = await refreshAccessToken()
    if (refreshed) {
      const nextAccess = await tokenStorage.getAccess()
      if (nextAccess) {
        result = await FileSystem.downloadAsync(url, target, {
          headers: { Authorization: `Bearer ${nextAccess}` },
        })
      }
    }
  }

  if (result.status !== 200) {
    return { uri: null, status: result.status }
  }
  return { uri: result.uri }
}

/**
 * Pobiera chroniony plik ze stosowaniem tokenu JWT i zapisuje go w pamięci podręcznej urządzenia (cache), zwracając lokalny URI file://.
 * Zalecane rozwiązanie dla komponentu React Native Image, który nie zawsze poprawnie przekazuje nagłówki HTTP na poziomie natywnym.
 *
 * @param path - Ścieżka pliku z serwera.
 * @param filenameHint - Opcjonalny wariant nazwy pliku (domyślnie 'document.pdf').
 * @returns Zwraca obietnicę z lokalnym adresem file:// lub null w przypadku niepowodzenia.
 */
export async function downloadAuthenticatedMediaToCache(
  path: string | null | undefined,
  filenameHint = 'document.pdf',
): Promise<string | null> {
  if (!path) {
    return null
  }
  const res = await downloadAuthenticatedFile(path, filenameHint)
  return res.uri
}

/**
 * Pobiera chroniony plik PDF i otwiera go za pomocą natywnego okna udostępniania/podglądu (content:// URI na Androidzie).
 */
export async function openAuthenticatedPdf(
  path: string | null | undefined,
  filenameHint = 'document.pdf',
): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (!path) {
    return { ok: false, reason: 'Brak pliku PDF.' }
  }

  try {
    const downloaded = await downloadAuthenticatedFile(path, filenameHint)
    if (downloaded.uri === null) {
      if (downloaded.error) {
        return { ok: false, reason: downloaded.error }
      }
      if (downloaded.status === 404) {
        return { ok: false, reason: 'Plik PDF nie jest już dostępny na serwerze (404).' }
      }
      if (downloaded.status === 401) {
        return { ok: false, reason: 'Sesja wygasła. Zaloguj się ponownie.' }
      }
      const statusSuffix = downloaded.status ? ` (HTTP ${downloaded.status})` : ''
      return { ok: false, reason: `Nie udało się pobrać pliku PDF${statusSuffix}.` }
    }
    const localUri = downloaded.uri

    const { Linking, Platform } = await import('react-native')
    if (Platform.OS === 'web' && typeof globalThis.open === 'function') {
      globalThis.open(localUri, '_blank', 'noopener,noreferrer')
      return { ok: true }
    }

    const Sharing = await import('expo-sharing')
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(localUri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Otwórz lub zapisz dokument PDF',
        UTI: 'com.adobe.pdf',
      })
      return { ok: true }
    }

    const supported = await Linking.canOpenURL(localUri)
    if (!supported) {
      return { ok: false, reason: 'Nie można otworzyć pliku PDF na tym urządzeniu.' }
    }
    await Linking.openURL(localUri)
    return { ok: true }
  } catch {
    return { ok: false, reason: 'Nie udało się otworzyć pliku PDF.' }
  }
}

/**
 * Hook React do asynchronicznego pobierania autoryzowanego źródła multimediów.
 *
 * @param path - Ścieżka do chronionego pliku.
 * @returns Obiekt ze stanem źródła, wskaźnikiem ładowania i błędu.
 */
export function useAuthenticatedMediaSource(path: string | null | undefined): {
  source: AuthenticatedMediaSource | null
  loading: boolean
  error: boolean
} {
  const [source, setSource] = useState<AuthenticatedMediaSource | null>(null)
  const [loading, setLoading] = useState(Boolean(path))
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false

    if (!path) {
      setSource(null)
      setLoading(false)
      setError(false)
      return
    }

    setLoading(true)
    setError(false)

    void getAuthenticatedMediaSource(path)
      .then((next) => {
        if (cancelled) {
          return
        }
        setSource(next)
        setError(!next)
      })
      .catch(() => {
        if (!cancelled) {
          setSource(null)
          setError(true)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [path])

  return { source, loading, error }
}

/**
 * Hook React pobierający i keszujący chroniony plik na urządzeniu w lokalnym pliku file://.
 *
 * @param path - Ścieżka pliku z serwera API.
 * @returns Obiekt zawierający lokalny adres `uri`, status ładowania oraz stan błędu.
 */
export function useAuthenticatedCachedUri(path: string | null | undefined): {
  uri: string | null
  loading: boolean
  error: boolean
} {
  const [uri, setUri] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(path))
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false

    if (!path) {
      setUri(null)
      setLoading(false)
      setError(false)
      return
    }

    setLoading(true)
    setError(false)
    setUri(null)

    void downloadAuthenticatedMediaToCache(path, 'avatar.jpg')
      .then((localUri) => {
        if (cancelled) {
          return
        }
        setUri(localUri)
        setError(!localUri)
      })
      .catch(() => {
        if (!cancelled) {
          setUri(null)
          setError(true)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [path])

  return { uri, loading, error }
}
