# Architektura systemu PhysioCare

## Przegląd

PhysioCare to system trójwarstwowy złożony z aplikacji webowej (React 19 + Vite), aplikacji mobilnej dla pacjenta (React Native + Expo) oraz centralnego serwera REST API (Django 6 + DRF) z bazą PostgreSQL 16. Komunikacja odbywa się przez HTTPS (JSON). Kanał Server-Sent Events (`GET /api/v1/me/events/`) informuje otwarte interfejsy o zmianach domenowych w czasie rzeczywistym, a powiadomienia w tle trafiają przez Expo Push lub e-mail (SMTP).

```text
+------------------------------------+     +-----------------+
|  Web (React 19 + Vite)             |     | Mobile (Expo)   |
|  - Fizjoterapeuta (panel kliniczny)|     | Pacjent         |
|  - Administrator (/admin)          |     |                 |
|  - Portal pacjenta (/patient-portal)|    |                 |
+------------------+-----------------+     +--------+--------+
                   |    HTTPS JSON + SSE            |
                   +----------------+---------------+
                                    v
                         +----------------------+
                         |  Django REST API     |
                         |  JWT + RBAC + 2FA    |
                         +----------+-----------+
                                    |
                         +----------+-----------+
                         v                      v
                   +-----------+         +-------------+
                   | PostgreSQL|         | File Storage|
                   | (btree_gist)        | PDF / mp4   |
                   +-----------+         +-------------+
```

Diagram kontenerów: [diagrams/architecture.drawio](diagrams/architecture.drawio).

## Aktorzy i role

| Aktor | Klient | Rola API | Zakres uprawnień |
|-------|--------|----------|------------------|
| Fizjoterapeuta | Web | `THERAPIST` | Kalendarz wizyt, kartoteka pacjentów, epizody leczenia, mapa bólu VAS, zlecenia e-ZWM, baza ćwiczeń, dokumenty |
| Pacjent | Mobile / Web portal | `PATIENT` | Rezerwacja i odwoływanie wizyt, realizacja ćwiczeń (także offline), podgląd dokumentów, opinie, zgody RODO |
| Administrator | Web | `ADMIN` | Pulpit KPI, zarządzanie kontami, zbiorczy grafik kliniki, statystyki personelu, moderacja opinii, wnioski RODO (bez wglądu w treść medyczną) |

Wszystkie reguły dostępu egzekwuje serwer. Interfejs kliencki może ukrywać widoki, ale nie decyduje o uprawnieniach.

## Moduły backendu (Django apps)

| App | Odpowiedzialność |
|-----|------------------|
| `core` | Konfiguracja, routing, middleware timingowe, obsługa błędów, pola szyfrowane (`EncryptedTextField`, `EncryptedJSONField`), klasy uprawnień |
| `accounts` | `CustomUser` (`RoleChoices`), JWT z rotacją i czarną listą, Google Sign-In, rejestracja, reset hasła, 2FA TOTP |
| `administration` | Statystyki KPI, zarządzanie użytkownikami, zbiorczy grafik, efektywność terapeutów, moderacja opinii, obsługa wniosków RODO |
| `patients` | `PatientProfile`, PESEL (szyfrowany), relacje N:M z terapeutami (`PatientTherapistLink`) |
| `therapists` | `TherapistProfile`, walidacja PWZFz, matryca kompetencji e-ZWM, biogram, kursy, agregaty ocen |
| `reviews` | `Review`, oceny 1-5 powiązane 1:1 z ukończoną wizytą, odpowiedź terapeuty, moderacja |
| `treatment` | `TreatmentEpisode`, `BodyAreaPain` (VAS), `VisitNote`, `DiagnosticRecommendation`, `MedicalDeviceOrder`, `PhysicianOrderRefusal`, `ReceptaNaRuch` |
| `scheduling` | `Visit`, `TherapyType`, `TherapistAvailabilitySlot`, dni ustawowo wolne, atomowa detekcja kolizji (`ExclusionConstraint`) |
| `exercises` | `Exercise`, kategorie, `ExerciseAssignment`, `ExerciseCompletion` (compliance pacjenta) |
| `documents` | `MedicalDocument`, upload i bezpieczne pobieranie plików z walidacją MIME |
| `privacy` | `Consent`, eksport danych RODO (art. 15), anonimizacja konta z retencją dokumentacji (art. 17 RODO) |
| `notifications` | `NotificationPreference`, `DeviceToken`, strumień SSE, wysyłka Expo Push / SMTP, scheduler przypomnień |

Diagram zależności: [diagrams/module-dependencies.drawio](diagrams/module-dependencies.drawio).

## Wzorce architektoniczne backendu

Backend rozdziela odpowiedzialności na trzy warstwy:

1. **Selectors (odczyt):** funkcje zwracające obiekty `QuerySet` z jawnym `select_related` i `prefetch_related` w celu uniknięcia zapytań $N+1$ (np. `scheduling/selectors.py`, `reviews/selectors.py`).
2. **Services (zapis):** funkcje wykonujące operacje domenowe w transakcjach `@transaction.atomic` z walidacją modelu `full_clean()`, bez ukrytych sygnałów Django (np. `scheduling/services.py`, `reviews/services.py`, `privacy/services.py`).
3. **Thin Views:** widoki DRF odpowiadają wyłącznie za autoryzację HTTP, parsowanie parametrów i wywołanie selektora lub serwisu.
4. **OpenAPI 3.0:** specyfikacja generowana automatycznie przez `drf-spectacular` pod `/api/v1/schema/`, `/api/v1/docs/` i `/api/v1/redoc/`.

## Kluczowe mechanizmy domenowe

- **Atomowe wykluczanie kolizji terminów:** tabela `visits` używa rozszerzenia PostgreSQL `btree_gist` oraz `ExclusionConstraint` na parze `(therapist, tstzrange(start_at, end_at))` dla wizyt nieanulowanych. Analogiczne ograniczenie `DATERANGE` chroni przed dublowaniem przypisań tego samego ćwiczenia.
- **Epizody leczenia i mapa bólu:** dokumentacja kliniczna grupowana jest w epizody z kodem ICD-10. Po zamknięciu epizodu jego edycja jest zablokowana.
- **Compliance ćwiczeń i kolejka offline:** w aplikacji mobilnej odznaczenia wykonania ćwiczeń zapisywane są lokalnie w kolejce z muteksem asynchronicznym (`AsyncMutex`) i deduplikacją wpisów, a po odzyskaniu sieci trafiają do API.
- **Zgody i retencja RODO:** wymagane zgody (regulamin, dane medyczne) oraz opcjonalne (marketing, badania) są rejestrowane z datą. Procedura usunięcia konta anonimizuje dane identyfikacyjne (`deleted-{uuid}@deleted.invalid`), unieważnia sesje i zachowuje zanonimizowane rekordy medyczne na potrzeby 20-letniej retencji ustawowej.

## Bezpieczeństwo i ochrona danych

- **Szyfrowanie w spoczynku (Field-Level Encryption):** PESEL, notatki z wizyt, diagnoza funkcjonalna, charakter bólu, cele leczenia oraz uzasadnienia skierowań są szyfrowane symetrycznie algorytmem Fernet (AES-128-CBC + HMAC-SHA256) przed zapisem do PostgreSQL.
- **Hasła i 2FA:** hasła hashowane algorytmem PBKDF2-SHA256 z walidacją złożoności; dla ról `THERAPIST` i `ADMIN` wymagane jest uwierzytelnianie dwuskładnikowe TOTP (RFC 6238).
- **Sesje JWT:** krótkotrwały token dostępowy i token odświeżający z rotacją oraz czarną listą. Web używa ciasteczek `HttpOnly`, a mobile magazynu `SecureStore`.
- **Ochrona przed BOLA/IDOR i XSS/CSRF:** każdy widok weryfikuje własność zasobu po `request.user`; pobieranie plików wymusza nagłówki `Content-Security-Policy: sandbox; default-src 'none'` oraz `X-Content-Type-Options: nosniff`, a wrażliwe zasoby nie są buforowane (`Cache-Control: private, no-store`).
- **Ochrona przed nadużyciami:** Google reCAPTCHA oraz limity częstotliwości żądań (DRF throttling) na punktach autoryzacji, eksportu i uploadu.

## Powiązane dokumenty

- [use-cases.md](use-cases.md) - pełna lista przypadków użycia
- [api.md](api.md) - kontrakt REST API
- [deployment.md](deployment.md) - wdrożenie i konfiguracja produkcyjna
- [diagrams/erd.drawio](diagrams/erd.drawio) - schemat bazy danych
