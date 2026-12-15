# PhysioCare

[![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://www.python.org/)
[![Backend](https://img.shields.io/badge/Backend-Django_6_%2B_DRF-092E20.svg)](https://www.djangoproject.com/)
[![Frontend](https://img.shields.io/badge/Frontend-React_19_%2B_Vite-61DAFB.svg)](https://react.dev/)
[![Mobile](https://img.shields.io/badge/Mobile-React_Native_%2B_Expo_57-000020.svg)](https://expo.dev/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL_16-336791.svg)](https://www.postgresql.org/)
[![Cache & Queue](https://img.shields.io/badge/Queue-Redis_%2B_Celery-DC382D.svg)](https://redis.io/)
[![Auth](https://img.shields.io/badge/Auth-JWT_%2B_2FA_TOTP-000000.svg)](https://jwt.io/)
[![Tests](https://img.shields.io/badge/Tests-Pytest_%2B_Vitest-0A9EDC.svg)](https://docs.pytest.org/)
[![License](https://img.shields.io/badge/License-Academic-yellow.svg)](#licencja)

System wspomagania zarządzania gabinetem fizjoterapeutycznym: panel WWW dla fizjoterapeuty i administratora, aplikacja mobilna dla pacjenta oraz jedno spójne REST API.

## Opis

PhysioCare obsługuje:

- **panel terapeuty (web):** kalendarz wizyt, kartę pacjenta z epizodami leczenia, mapę ciała (VAS), ordynację wyrobów medycznych (e-ZWM), katalog ćwiczeń, dokumentację medyczną oraz profil z opiniami;
- **panel administratora (web):** pulpit KPI, zarządzanie użytkownikami (role, blokady, soft-delete RODO), zbiorczy harmonogram kliniki, statystyki personelu i moderację opinii;
- **aplikację pacjenta (mobile):** rezerwację i odwoływanie wizyt, ćwiczenia domowe wideo z trybem offline, podgląd dokumentacji klinicznej, opinie oraz zgody RODO.

## Stos technologiczny

| Warstwa | Technologia |
|---------|-------------|
| Backend | Python 3.12+, Django 6, Django REST Framework, Celery, Redis |
| Baza danych | PostgreSQL 16 (rozszerzenie `btree_gist`) |
| Web | React 19, Vite 8, TypeScript 6 (Panel Fizjoterapeuty, Panel Administratora, Portal Pacjenta) |
| Mobile | React Native 0.86, Expo SDK 57, TypeScript 6 |
| Auth i bezpieczeństwo | JWT (access + refresh), 2FA TOTP, RBAC (`PATIENT`, `THERAPIST`, `ADMIN`), szyfrowanie Fernet |
| Testy | Pytest, Vitest, kolekcja Postman |

## Struktura repozytorium

```text
PhysioCare/
├── backend/            # Django 6 + DRF (backend/README.md)
├── web/                # Panel WWW w React 19 + Vite (web/README.md)
├── mobile/             # Aplikacja pacjenta w React Native + Expo (mobile/README.md)
├── database/           # schema.sql - referencyjny schemat PostgreSQL
├── docs/               # Dokumentacja techniczna, prawna, diagramy, Postman
├── scripts/            # Skrypty pomocnicze (baza, admin, testy, Postman)
├── brand/              # Materiały graficzne (logo, sygnet)
├── docker-compose.yml  # PostgreSQL, Redis, Celery worker i beat
├── .env.example        # Szablon zmiennych środowiskowych
└── README.md
```

## Dokumentacja

| Dokument | Opis |
|----------|------|
| [docs/topic-selection.md](docs/topic-selection.md) | Temat, cel, zakres, technologie |
| [docs/architecture.md](docs/architecture.md) | Architektura systemu |
| [docs/use-cases.md](docs/use-cases.md) | Przypadki użycia (UC-01 - UC-30) |
| [docs/test-cases.md](docs/test-cases.md) | Przypadki testowe (TC001 - TC016) |
| [docs/features.md](docs/features.md) | Przegląd funkcjonalności i interfejsu (Web & Mobile) |
| [docs/api.md](docs/api.md) | Kontrakt REST API |
| [docs/legal/polityka-prywatnosci.md](docs/legal/polityka-prywatnosci.md) | Polityka prywatności (RODO / PKE) |
| [docs/legal/polityka-cookies.md](docs/legal/polityka-cookies.md) | Polityka cookies i technologie w urządzeniu |
| [docs/monitoring.md](docs/monitoring.md) | Logi strukturalne, latency, request id, SSE |
| [docs/deployment.md](docs/deployment.md) | Wdrożenie, architektura CDN i konfiguracja Cloudflare |
| [docs/postman-testing.md](docs/postman-testing.md) | Kolekcja Postman i macierz pokrycia UC |
| [docs/postman/PhysioCare.json](docs/postman/PhysioCare.json) | Importowalna kolekcja Postman |
| [database/schema.sql](database/schema.sql) | Schemat PostgreSQL |

## Diagramy

Źródła `.drawio` oraz eksporty `.png` znajdują się w katalogu [docs/diagrams/](docs/diagrams/).

### Architektura systemu

![Architektura systemu PhysioCare](docs/diagrams/architecture.png)

[Źródło draw.io](docs/diagrams/architecture.drawio)

### Model danych (ERD)

![Schemat relacyjny bazy danych PhysioCare](docs/diagrams/erd.png)

[Źródło draw.io](docs/diagrams/erd.drawio)

### Zależności modułów backendu

![Zależności modułów Django PhysioCare](docs/diagrams/module-dependencies.png)

[Źródło draw.io](docs/diagrams/module-dependencies.drawio)

### Przypadki użycia (UC-01 - UC-30)

![Diagram przypadków użycia PhysioCare](docs/diagrams/use-cases.png)

[Źródło draw.io](docs/diagrams/use-cases.drawio)

## Uruchomienie

Komendy zakładają katalog główny repozytorium (`PhysioCare/`) i PowerShell na Windowsie.

### Wymagania

- Python 3.12+
- PostgreSQL 16+ z rozszerzeniem `btree_gist`
- Node.js 20 LTS+

### 1. Konfiguracja środowiska i bazy (jednorazowo)

```powershell
Copy-Item .env.example .env
# Uzupełnij w .env: POSTGRES_*, DJANGO_SECRET_KEY, DJANGO_ALLOWED_HOSTS, FIELD_ENCRYPTION_KEY
python scripts/setup_postgres_auth.py
```

### 2. Backend (Django API)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd physiocare
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

Opcjonalnie (w osobnych terminalach, z katalogu głównego lub `backend\physiocare`):

```powershell
# Utworzenie konta administratora:
python scripts/create_admin.py

# Harmonogram przypomnień (wizyty / ćwiczenia):
cd backend\physiocare
..\venv\Scripts\python.exe manage.py run_notification_scheduler
```

### 3. Web (panel fizjoterapeuty i administratora)

```powershell
cd web
npm.cmd install
npm.cmd run dev
```

Panel działa pod `http://localhost:5173`.

### 4. Mobile (aplikacja pacjenta)

```powershell
cd mobile
npm.cmd install
Copy-Item .env.example .env
# W mobile/.env ustaw EXPO_PUBLIC_API_BASE_URL (np. http://10.0.2.2:8000/api/v1 dla emulatora Android)
npm.cmd start
```

### 5. Testy

```powershell
python scripts/run_tests.py
```

## Licencja

Projekt inżynierski - Akademia Tarnowska, kierunek Informatyka, rok akademicki 2026/2027.
