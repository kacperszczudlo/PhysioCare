# Monitoring i logowanie - PhysioCare

Warstwa obserwowalności systemu obejmuje strukturalne logi serwera, korelację żądań przez `X-Request-ID`, pomiar czasu odpowiedzi (`X-Response-Time-Ms`), obsługę błędów w Sentry oraz metryki strumieni SSE.

## Konfiguracja

| Zmienna | Domyślnie | Opis |
|---------|-----------|------|
| `LOG_FORMAT` | `text` gdy `DJANGO_DEBUG=true`, inaczej `json` | Format logów konsoli |
| `DJANGO_DEBUG` | `false` | Wpływa na format logów i maskowanie szczegółów błędów 500 |
| `SENTRY_DSN` | - | DSN projektu Sentry (inicjalizacja SDK tylko gdy ustawiony) |
| `SENTRY_ENVIRONMENT` | - | Środowisko raportowane do Sentry (np. `staging`, `production`) |
| `SENTRY_TRACES_SAMPLE_RATE` | `0.1` | Próbkowanie śladów wydajnościowych w Sentry |
| `REDIS_URL` | - | Adres Redis dla współdzielonego cache throttling oraz szyny SSE |

## Strukturalne logi i loggery

Logger `physiocare.api` emituje wpisy JSON (`StructuredJsonFormatter`):

```json
{
  "timestamp": "2026-08-05T15:30:00.123456+00:00",
  "level": "INFO",
  "logger": "physiocare.api",
  "message": "request completed",
  "request_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "method": "GET",
  "path": "/api/v1/patients/",
  "status_code": 200,
  "duration_ms": 12.4,
  "user_id": "e9b1c2d3-0000-0000-0000-000000000001"
}
```

| Logger | Zakres |
|--------|--------|
| `physiocare.api` | Żądania HTTP, kody statusu, `duration_ms`, błędy DRF (`error_code`, `view`) |
| `physiocare.auth` | Zdarzenia uwierzytelniania (np. nieudane logowania, 2FA) |
| `django.request` | Ostrzeżenia i nieobsłużone wyjątki frameworka Django |

Przy błędach DRF i wyjątkach 5xx log zawiera dodatkowo `error_code`, `view` oraz `exception` (stacktrace wyłącznie po stronie serwera; w produkcji API zwraca generyczny kod `SERVER_ERROR`).

## Middleware czasu odpowiedzi

`core.middleware.RequestTimingMiddleware` dla każdego żądania (z pominięciem `/static/`, `/media/`, `/favicon.ico`):

1. Odczytuje lub generuje nagłówek `X-Request-ID`.
2. Mierzy czas obsługi (`perf_counter`) i ustawia nagłówek `X-Response-Time-Ms`.
3. Zapisuje wpis `request completed` na poziomie `INFO` (<400), `WARNING` (4xx) lub `ERROR` (5xx).

## Monitoring strumieni SSE

Endpoint `GET /api/v1/me/events/stats/` zwraca statystyki szyny zdarzeń w czasie rzeczywistym:

```json
{
  "engine": "inmemory",
  "active_streams": 3,
  "active_users": 2,
  "total_published": 14,
  "total_dropped": 0,
  "redis_listener_alive": null
}
```

W konfiguracji z Redisem (`engine: "redis"`), pole `redis_listener_alive` informuje o stanie wątku nasłuchującego wiadomości Pub/Sub.

## Produkcja i cache

- Ustaw `DJANGO_DEBUG=false`, `LOG_FORMAT=json` oraz przekieruj `stdout` kontenera lub procesu do agregatora logów (np. Railway, journald, Loki).
- Przy wielu workerach Gunicorn/Uvicorn ustaw `REDIS_URL`, aby limity częstotliwości żądań DRF (throttling) oraz szyna SSE działały współbieżnie między procesami.

## Powiązane pliki

| Plik | Rola |
|------|------|
| `backend/physiocare/core/middleware.py` | Pomiar czasu i logowanie żądań |
| `backend/physiocare/core/logging_formatters.py` | Formatter JSON |
| `backend/physiocare/core/exceptions.py` | Logowanie błędów API i envelope |
| `backend/physiocare/physiocare/settings.py` | Konfiguracja `LOGGING`, Sentry i Redis |
| `backend/tests/core/test_request_timing.py` | Testy nagłówków timingowych |
