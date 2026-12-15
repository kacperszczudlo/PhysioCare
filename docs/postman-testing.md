# Testowanie API w Postmanie - PhysioCare

Kolekcja kontraktowa: [docs/postman/PhysioCare.json](postman/PhysioCare.json)  
Środowisko: [docs/postman/PhysioCare.postman_environment.json](postman/PhysioCare.postman_environment.json)

Kolekcja składa się z **13 folderów i 126 zapytań** pokrywających przepływy dla ról `PATIENT`, `THERAPIST` i `ADMIN`, przypadki użycia `UC-01 - UC-30` oraz strażników uprawnień (RBAC / BOLA).

## Import i uruchomienie

1. Uruchom lokalny backend na `http://localhost:8000`.
2. Zaimportuj `docs/postman/PhysioCare.json` oraz `docs/postman/PhysioCare.postman_environment.json` i wybierz środowisko **PhysioCare Local**.
3. Włącz **Cookie Jar** w Postmanie (logowanie ustawia ciasteczka `access_token` i `refresh_token` jako `HttpOnly`).
4. Uruchom najpierw folder **`00 Setup - Auth & seed`**, ponieważ rejestracja pacjenta wymaga `therapist_id` utworzonego w pierwszych krokach.

Uruchomienie z terminala (z katalogu głównego repozytorium):

```powershell
python scripts/run_postman.py
```

## Mechanizm uwierzytelniania w kolekcji

| Element | Zachowanie |
|---------|------------|
| Login / Register | Zwraca cookies `access_token`, `refresh_token` (oraz tokeny w JSON, gdy brak `token_delivery: "cookie"`) |
| Autoryzacja żądań | `CookieJWTAuthentication` akceptuje cookie **lub** nagłówek `Authorization: Bearer {{access_token}}` |
| Odświeżanie tokenu | `POST /auth/refresh/` z cookie lub body `{"refresh": "..."}` (z rotacją i czarną listą) |
| Format błędów | `{"error": {"code": "...", "message": "...", "details": {}}}` |

## Struktura folderów (13 folderów, 126 zapytań)

| # | Folder | Zakres UC | Główne weryfikowane punkty |
|---|--------|-----------|----------------------------|
| 00 | `00 Setup - Auth & seed` (24 req) | UC-01 - UC-04, UC-29 | Rejestracja terapeuty i pacjenta, logowanie, refresh, reset hasła, 2FA setup/enable/login/disable, logout, login admina |
| 01 | `UC-10 Therapist dashboard` (2 req) | UC-10 | `/therapist/dashboard/stats/` (200 dla terapeuty, 403 dla pacjenta) |
| 02 | `UC-12 Patients & episodes` (14 req) | UC-12 | `/patients/`, `/episodes/`, notatki kliniczne, Recepta na Ruch, rekomendacje diagnostyczne, zlecenia e-ZWM, odmowy zleceń |
| 03 | `UC-13 Body map` (4 req) | UC-13 | `/episodes/{id}/body-pain/` (CRUD oraz walidacja VAS > 10 -> 400) |
| 04 | `UC-07 / UC-11 / UC-14 Visits & schedule` (21 req) | UC-07, UC-11, UC-14 | Typy terapii, presety, święta, sloty dostępności, rezerwacja, kolizja terminu -> 400/409, approve/reject, reschedule, cancel |
| 05 | `UC-06 / UC-15 Exercises & compliance` (8 req) | UC-06, UC-15 | Katalog ćwiczeń (upload pliku), przypisania, `/me/exercises/today/`, `/me/exercise-completions/` |
| 06 | `UC-08 Documents` (6 req) | UC-08 | Upload PDF, `/me/documents/`, `/{id}/download/`, `/me/clinical-documents/` |
| 07 | `UC-16 / UC-17 Therapist profile` (6 req) | UC-16, UC-17 | Profil terapeuty, kompetencje PWZFz, publiczny katalog i wizytówka |
| 08 | `UC-05 / UC-09 / UC-18 Patient me & privacy` (17 req) | UC-05, UC-09, UC-18, UC-20, UC-21 | Profil, własne epizody, zgody RODO, eksport danych (200), wniosek o usunięcie (202), powiadomienia, statystyki SSE, relacje N:M |
| 09 | `UC-19 Medical devices catalog` (1 req) | UC-19 | `/medical-devices/catalog/` (filtrowanie wg uprawnień PWZFz) |
| 10 | `UC-21 Reviews & feedback` (6 req) | UC-27 | Lista recenzji, podsumowanie ocen, dodanie opinii po wizycie, odpowiedź terapeuty, edycja, usunięcie |
| 11 | `UC-22 - UC-29 Administration panel (RBAC)` (13 req) | UC-22 - UC-29 | Dashboard KPI, lista i status kont, reset hasła, soft-delete, zbiorczy grafik, statystyki personelu, moderacja opinii, wnioski i zgody RODO |
| 12 | `Security & role guards` (4 req) | RBAC / BFLA | Weryfikacja blokad 401/403 między rolami `PATIENT`, `THERAPIST`, `ADMIN` |

## Kluczowe zmienne środowiskowe

| Zmienna | Opis |
|---------|------|
| `baseUrl` | `http://localhost:8000/api/v1` |
| `therapist_email`, `patient_email`, `password` | Dane logowania kont testowych |
| `pwzf_number` | 5-cyfrowy numer PWZFz dla rejestracji fizjoterapeuty |
| `therapist_profile_id`, `patient_profile_id` | Identyfikatory UUID zapisywane automatycznie przez skrypty testowe |
| `episode_id`, `visit_id`, `exercise_id`, `assignment_id`, `document_id`, `body_pain_id` | Zasoby domenowe przekazywane między kolejnymi żądaniami |
| `access_token`, `refresh_token` | Tokeny JWT uzupełniane przez skrypty po logowaniu |

## Synchronizacja z Postman Cloud

Kolekcja i środowisko są zsynchronizowane z przestrzenią roboczą Postman Cloud:

- **Workspace:** `Kacper Szczudło's Workspace` (`f39bd45a-d34f-485b-85dc-7ec2ec1af89f`)
- **Collection:** `PhysioCare API` (`57080421-8f76b828-500b-4f0b-889f-b37c124f21ab`)
- **Environment:** `PhysioCare Local` (`57080421-c886b077-54ea-443d-8e48-2857027c8c05`)

## Ważne uwagi techniczne

1. Requesty uploadu (`exercises`, `documents`) wymagają wskazania lokalnego pliku `.mp4` lub `.pdf` w polu `file` typu File (bez pliku zwracają `400 FILE_REQUIRED`).
2. Pobieranie dokumentu odbywa się pod ścieżką `GET /api/v1/{document_id}/download/` (bez segmentu `documents/`).
3. Rejestracja pacjenta wymaga podania poprawnego `therapist_id`.
4. Endpointy uwierzytelniania i resetu hasła są objęte limitem częstotliwości żądań (throttle), więc wielokrotne szybkie uruchomienia mogą zwrócić `429 Too Many Requests`.
