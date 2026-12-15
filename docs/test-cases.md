# Przypadki testowe (Test Cases) - PhysioCare

Dokument zawiera specyfikację przypadków testowych (E2E, funkcjonalnych, współbieżności oraz bezpieczeństwa) dla platformy **PhysioCare**, powiązanych z przypadkami użycia z [docs/use-cases.md](use-cases.md).

## Zbiorcze wyniki testów automatycznych

Weryfikację zrealizowano w pięciu warstwach (testy jednostkowe, integracyjne i współbieżności bazy danych, komponentowe Web/Mobile, przepływy API E2E oraz testy bezpieczeństwa OWASP):

| Warstwa systemu | Środowisko | Pliki testowe | Zaliczone testy | Czas wykonania |
|-----------------|------------|---------------|-----------------|----------------|
| Backend REST API | Pytest 9.1 / Django | 101 | 622 / 622 (100%) | 26 min 29 s |
| Aplikacja webowa | Vitest 5.1 / RTL | 38 | 146 / 146 (100%) | 20,99 s |
| Aplikacja mobilna | Vitest 5.1 / Expo Mock | 17 | 81 / 81 (100%) | 1,31 s |
| **Łącznie** | - | **156** | **849 / 849 (100%)** | **ok. 27 min** |

Pokrycie kodu serwerowego zmierzone narzędziem `pytest-cov` wynosi **84%**. Dodatkowo kolekcja kontraktowa Postman obejmuje **13 folderów i 126 zapytań** ([docs/postman-testing.md](postman-testing.md)).

---

## Macierz pokrycia przypadków testowych

| ID | Tytuł przypadku testowego | Powiązany UC | Warstwa / Moduł | Rola |
|----|---------------------------|--------------|-----------------|------|
| **TC001** | Logowanie do panelu webowego z poprawnymi poświadczeniami | UC-01 | Web / Auth | Fizjoterapeuta |
| **TC002** | Odrzucenie logowania przy nieprawidłowym haśle | UC-01 | Web / Auth | Gość |
| **TC003** | Rejestracja nowego pacjenta z wymaganymi zgodami RODO | UC-02 | Mobile / Auth | Pacjent |
| **TC004** | Rejestracja fizjoterapeuty z walidacją numeru PWZFz | UC-03 | Web / Auth | Fizjoterapeuta |
| **TC005** | Prezentacja pulpitu klinicznego fizjoterapeuty | UC-10 | Web / Dashboard | Fizjoterapeuta |
| **TC006** | Dodanie cyklicznego slotu dostępności w grafiku pracy | UC-11 | Web / Schedule | Fizjoterapeuta |
| **TC007** | Utworzenie nowego epizodu leczenia i notatki w karcie pacjenta | UC-12 | Web / Treatment | Fizjoterapeuta |
| **TC008** | Naniesienie i edycja punktu bólu na mapie ciała (VAS) | UC-13 | Web / Body Map | Fizjoterapeuta |
| **TC009** | Przypisanie zaleceń domowych i ćwiczenia z bazy | UC-15 | Web / Exercises | Fizjoterapeuta |
| **TC010** | Oznaczenie realizacji ćwiczenia rehabilitacyjnego (Compliance) | UC-06 | Mobile / Exercises | Pacjent |
| **TC011** | Wyszukanie specjalisty i rezerwacja terminu wizyty | UC-07, UC-20 | Mobile / Visits | Pacjent |
| **TC012** | Wgląd i pobranie dokumentacji medycznej PDF | UC-08 | Mobile / Documents | Pacjent |
| **TC013** | Wgląd administratora w pulpit wskaźników KPI | UC-22 | Web / Admin | Administrator |
| **TC014** | Blokada konta użytkownika naruszającego regulamin | UC-23 | Web / Admin | Administrator |
| **TC015** | Moderacja i ukrycie opinii z rekalkulacją średniej ocen | UC-27 | Web / Admin | Administrator |
| **TC016** | Wymuszenie konfiguracji 2FA (TOTP Onboarding) | UC-01, UC-03 | Web / Security | Fizjoterapeuta / Admin |
| **TC017** | Edycja profilu zawodowego fizjoterapeuty i publiczna wizytówka | UC-16, UC-17 | Web & Mobile / Profile | Fizjoterapeuta / Pacjent |
| **TC018** | Wystawienie zlecenia e-ZWM z weryfikacją uprawnień PWZFz | UC-19 | Web / Treatment | Fizjoterapeuta |
| **TC019** | Orkiestracja powiadomień Push/SMTP i wyciszenie preferencji | UC-18 | Backend / Notifications | System / Pacjent |
| **TC020** | Buforowanie i synchronizacja ćwiczeń w kolejce offline | UC-06 | Mobile / Offline Queue | Pacjent |
| **TC021** | Atomowe wykluczenie kolizji wizyt w warunkach współbieżności | UC-11 | Backend / PostgreSQL GiST | System |
| **TC022** | Ochrona przed atakiem BOLA/IDOR na epizody leczenia | UC-12, UC-08 | Backend / Security | Fizjoterapeuta B |
| **TC023** | Izolacja plików medycznych (CSP Sandbox) i throttling | UC-08, UC-09 | Backend / Security | Pacjent |
| **TC024** | Inspekcja surowego SQL dla szyfrowania Fernet (PESEL) | UC-02, UC-12 | Backend / PostgreSQL | System |
| **TC025** | Zbiorczy nadzór nad harmonogramami kliniki | UC-25 | Web / Admin | Administrator |
| **TC026** | Monitorowanie zespołu fizjoterapeutów i uprawnień PWZFz | UC-26 | Web / Admin | Administrator |
| **TC027** | Eksport danych RODO (art. 15) i anonimizacja konta z retencją | UC-09, UC-21, UC-24 | Mobile & Admin / Privacy | Pacjent / Admin |
| **TC028** | Wystawienie zweryfikowanej opinii po wizycie i odpowiedź terapeuty | UC-27 | Mobile & Web / Reviews | Pacjent / Terapeuta |
| **TC029** | Zarządzanie profilem administratora i zmianą hasła | UC-28, UC-29 | Web / Admin | Administrator |
| **TC030** | Dostęp do webowego portalu pacjenta i pobieranie APK | UC-30 | Web / Patient Portal | Pacjent |

---

## Szczegółowe scenariusze testowe

### TC001 - Logowanie użytkownika do panelu webowego z poprawnymi poświadczeniami

| Pole | Wartość |
|:---|:---|
| **ID** | `TC001` |
| **Powiązany UC** | UC-01 |
| **Rola / Aktor** | Fizjoterapeuta (`THERAPIST`) |
| **Warunki początkowe** | 1. Działający backend API (`:8000`) i frontend (`:5173`).<br>2. Aktywne konto `therapist@physiocare.test` ze skonfigurowanym 2FA.<br>3. Przeglądarka otwarta na `/login`. |
| **Kroki testowe** | 1. Wpisz e-mail i poprawne hasło.<br>2. Kliknij **Zaloguj się**.<br>3. Jeśli wymagane, podaj 6-cyfrowy kod TOTP. |
| **Oczekiwany rezultat** | 1. `POST /api/v1/auth/login/` (i opcjonalnie `/auth/2fa/login/`) zwraca `200 OK`.<br>2. Ustawiane są ciasteczka `HttpOnly` (`access_token`, `refresh_token`).<br>3. Przekierowanie na `/` (pulpit fizjoterapeuty). |

---

### TC002 - Odrzucenie próby logowania przy podaniu nieprawidłowego hasła

| Pole | Wartość |
|:---|:---|
| **ID** | `TC002` |
| **Powiązany UC** | UC-01 |
| **Rola / Aktor** | Użytkownik nieuwierzytelniony |
| **Warunki początkowe** | 1. Strona `/login` otwarta.<br>2. Istnieje konto `therapist@physiocare.test`. |
| **Kroki testowe** | 1. Podaj poprawny e-mail oraz błędne hasło `ZleHaslo999!`.<br>2. Kliknij **Zaloguj się**. |
| **Oczekiwany rezultat** | 1. API zwraca `401 Unauthorized`.<br>2. Brak zapisu tokenów w ciasteczkach.<br>3. Widoczny komunikat o błędnym haśle, użytkownik pozostaje na `/login`. |

---

### TC003 - Rejestracja nowego pacjenta z wymaganymi zgodami RODO

| Pole | Wartość |
|:---|:---|
| **ID** | `TC003` |
| **Powiązany UC** | UC-02 |
| **Rola / Aktor** | Pacjent (`PATIENT`) |
| **Warunki początkowe** | 1. Ekran rejestracji otwarty.<br>2. Adres `nowy.pacjent@physiocare.test` nie istnieje w bazie. |
| **Kroki testowe** | 1. Wypełnij imię, nazwisko, e-mail, silne hasło i wybierz fizjoterapeutę.<br>2. Sprawdź, że przycisk rejestracji jest nieaktywny przed zaznaczeniem zgód.<br>3. Zaznacz zgodę na regulamin oraz przetwarzanie danych medycznych (art. 9 RODO).<br>4. Kliknij **Zarejestruj się**. |
| **Oczekiwany rezultat** | 1. `POST /api/v1/auth/register/patient/` zwraca `201 Created`.<br>2. Tworzony jest rekord `CustomUser`, `PatientProfile`, `PatientTherapistLink` oraz rekordy `Consent` z datą. |

---

### TC004 - Rejestracja profilu fizjoterapeuty z walidacją numeru PWZFz

| Pole | Wartość |
|:---|:---|
| **ID** | `TC004` |
| **Powiązany UC** | UC-03 |
| **Rola / Aktor** | Fizjoterapeuta (`THERAPIST`) |
| **Warunki początkowe** | 1. Formularz `/register` otwarty.<br>2. E-mail i numer PWZFz nie są zajęte. |
| **Kroki testowe** | 1. Wybierz rolę **Fizjoterapeuta**.<br>2. Wpisz niepoprawny numer PWZFz (np. `ABC`).<br>3. Popraw na poprawny 5-cyfrowy identyfikator (np. `78901`), zaznacz oświadczenie i wyślij formularz. |
| **Oczekiwany rezultat** | 1. Błędny format blokuje wysłanie formularza.<br>2. Poprawny format zwraca `201 Created` i tworzy `TherapistProfile`. |

---

### TC005 - Prezentacja pulpitu klinicznego fizjoterapeuty i wskaźników dziennych

| Pole | Wartość |
|:---|:---|
| **ID** | `TC005` |
| **Powiązany UC** | UC-10 |
| **Rola / Aktor** | Fizjoterapeuta (`THERAPIST`) |
| **Warunki początkowe** | Fizjoterapeuta zalogowany na `/` z zaplanowanymi wizytami na dziś. |
| **Kroki testowe** | 1. Zweryfikuj kafelki statystyk.<br>2. Kliknij nazwisko pacjenta na liście najbliższych wizyt. |
| **Oczekiwany rezultat** | 1. Dane ładują się ze statusem `200 OK`.<br>2. Kliknięcie otwiera kartę pacjenta `/patients/:id`. |

---

### TC006 - Dodanie cyklicznego slotu dostępności w grafiku pracy

| Pole | Wartość |
|:---|:---|
| **ID** | `TC006` |
| **Powiązany UC** | UC-11 |
| **Rola / Aktor** | Fizjoterapeuta (`THERAPIST`) |
| **Warunki początkowe** | Zalogowany fizjoterapeuta w widoku `/schedule`. |
| **Kroki testowe** | 1. Wybierz dodawanie slotu dostępności.<br>2. Ustaw dzień tygodnia (np. Środa), godziny `08:00` - `16:00` oraz opcję cykliczną.<br>3. Zatwierdź. |
| **Oczekiwany rezultat** | 1. `POST /api/v1/therapist/availabilities/` zwraca `201 Created`.<br>2. Blok dostępności pojawia się w kalendarzu i w publicznych slotach dla pacjenta. |

---

### TC007 - Utworzenie nowego epizodu leczenia i notatki w karcie pacjenta

| Pole | Wartość |
|:---|:---|
| **ID** | `TC007` |
| **Powiązany UC** | UC-12 |
| **Rola / Aktor** | Fizjoterapeuta (`THERAPIST`) |
| **Warunki początkowe** | Otwarta karta powiązanego pacjenta `/patients/:patientId`. |
| **Kroki testowe** | 1. Kliknij **+ Nowy epizod**, podaj kod ICD-10 (np. `S93.4`) i diagnozę funkcjonalną.<br>2. Dodaj notatkę z wizyty i zapisz. |
| **Oczekiwany rezultat** | 1. Epizod i notatka zapisują się ze statusem `201 Created`.<br>2. Pola tekstowe diagnozy i notatki są szyfrowane w PostgreSQL algorytmem Fernet. |

---

### TC008 - Naniesienie i edycja punktu bólu na mapie ciała (VAS)

| Pole | Wartość |
|:---|:---|
| **ID** | `TC008` |
| **Powiązany UC** | UC-13 |
| **Rola / Aktor** | Fizjoterapeuta (`THERAPIST`) |
| **Warunki początkowe** | Otwarta karta pacjenta z aktywnym epizodem leczenia. |
| **Kroki testowe** | 1. Przełącz widok sylwetki na **Tył** i kliknij okolicę lędźwiową.<br>2. Ustaw VAS `7/10`, zaznacz charakter bólu i cele tkankowe.<br>3. Zapisz, a następnie spróbuj wysłać wartość spoza zakresu (np. `15`) przez API. |
| **Oczekiwany rezultat** | 1. Poprawny zapis aktualizuje kolor regionu na sylwetce.<br>2. Wartość spoza zakresu 0-10 jest odrzucana kodem `400 Bad Request`. |

---

### TC009 - Przypisanie zaleceń domowych i ćwiczenia z bazy rehabilitacyjnej

| Pole | Wartość |
|:---|:---|
| **ID** | `TC009` |
| **Powiązany UC** | UC-15 |
| **Rola / Aktor** | Fizjoterapeuta (`THERAPIST`) |
| **Warunki początkowe** | Otwarty katalog `/exercises`; w bazie istnieje ćwiczenie i pacjent. |
| **Kroki testowe** | 1. Wyszukaj ćwiczenie za pomocą filtrów kategorii.<br>2. Wybierz **Przypisz pacjentowi**, wskaż pacjenta, epizod, dawkowanie i zakres dat (14 dni).<br>3. Zatwierdź. |
| **Oczekiwany rezultat** | 1. `POST /api/v1/therapist/exercise-assignments/` zwraca `201 Created`.<br>2. Próba przypisania tego samego ćwiczenia w nakładającym się zakresie dat zwraca błąd kolizji. |

---

### TC010 - Oznaczenie realizacji ćwiczenia rehabilitacyjnego (Compliance)

| Pole | Wartość |
|:---|:---|
| **ID** | `TC010` |
| **Powiązany UC** | UC-06 |
| **Rola / Aktor** | Pacjent (`PATIENT`) |
| **Warunki początkowe** | Pacjent zalogowany w aplikacji mobilnej z aktywnym ćwiczeniem na dziś. |
| **Kroki testowe** | 1. Otwórz ćwiczenie z listy **Zalecenia na dziś**.<br>2. Zapoznaj się z wideo/instrukcją i kliknij **Oznacz jako wykonane**. |
| **Oczekiwany rezultat** | 1. `POST /api/v1/me/exercise-completions/` zwraca `201 Created`.<br>2. Wskaźnik compliance na pulpicie wzrasta. |

---

### TC011 - Wyszukanie specjalisty i rezerwacja terminu wizyty przez pacjenta

| Pole | Wartość |
|:---|:---|
| **ID** | `TC011` |
| **Powiązany UC** | UC-07, UC-20 |
| **Rola / Aktor** | Pacjent (`PATIENT`) |
| **Warunki początkowe** | Pacjent zalogowany w aplikacji mobilnej; terapeuta ma wolne sloty. |
| **Kroki testowe** | 1. Wyszukaj fizjoterapeutę w zakładce **Specjaliści**.<br>2. Wybierz usługę, wolny termin z grafiku dostępności i zatwierdź zgłoszenie wizyty. |
| **Oczekiwany rezultat** | 1. Wizyta powstaje ze statusem `PENDING_APPROVAL`.<br>2. Terapeuta może ją zatwierdzić (`POST /therapist/visits/{id}/approve/`) lub odrzucić (`.../reject/`). |

---

### TC012 - Wgląd i pobranie dokumentacji medycznej w formacie PDF

| Pole | Wartość |
|:---|:---|
| **ID** | `TC012` |
| **Powiązany UC** | UC-08 |
| **Rola / Aktor** | Pacjent (`PATIENT`) |
| **Warunki początkowe** | Pacjent zalogowany; terapeuta wgrał plik PDF lub wystawił dokument kliniczny. |
| **Kroki testowe** | 1. Otwórz zakładkę **Dokumentacja**.<br>2. Pobierz wybrany plik PDF. |
| **Oczekiwany rezultat** | 1. Pacjent widzi wyłącznie własne dokumenty (`200 OK`).<br>2. Pobieranie zwraca `Content-Type: application/pdf`. |

---

### TC013 - Wgląd administratora w pulpit wskaźników analitycznych kliniki (KPI)

| Pole | Wartość |
|:---|:---|
| **ID** | `TC013` |
| **Powiązany UC** | UC-22 |
| **Rola / Aktor** | Administrator (`ADMIN`) |
| **Warunki początkowe** | Zalogowany administrator na `/admin`. |
| **Kroki testowe** | 1. Zweryfikuj karty KPI (użytkownicy, frekwencja, oceny, ćwiczenia).<br>2. Wywołaj ten sam endpoint z konta pacjenta lub terapeuty. |
| **Oczekiwany rezultat** | 1. Dla `ADMIN`: `200 OK` i poprawne agregaty.<br>2. Dla innych ról: `403 Forbidden`. |

---

### TC014 - Blokada konta użytkownika naruszającego regulamin (Deaktywacja)

| Pole | Wartość |
|:---|:---|
| **ID** | `TC014` |
| **Powiązany UC** | UC-23 |
| **Rola / Aktor** | Administrator (`ADMIN`) |
| **Warunki początkowe** | Administrator na `/admin/users`; istnieje aktywne konto testowe. |
| **Kroki testowe** | 1. Wyszukaj konto i przełącz jego status na nieaktywny (`PATCH /admin/users/{id}/status/`).<br>2. Spróbuj zalogować się na zablokowane konto. |
| **Oczekiwany rezultat** | 1. `is_active` zmienia się na `False`, a tokeny refresh trafiają na czarną listę.<br>2. Próba logowania zwraca `403`. |

---

### TC015 - Moderacja i ukrycie opinii pacjenta z rekalkulacją średniej ocen

| Pole | Wartość |
|:---|:---|
| **ID** | `TC015` |
| **Powiązany UC** | UC-27 |
| **Rola / Aktor** | Administrator (`ADMIN`) |
| **Warunki początkowe** | Istnieje widoczna opinia przypisana fizjoterapeucie. |
| **Kroki testowe** | 1. W `/admin/reviews` ukryj wybraną opinię (`PATCH /admin/reviews/{id}/visibility/`).<br>2. Sprawdź profil publiczny fizjoterapeuty. |
| **Oczekiwany rezultat** | 1. `is_visible` zmienia się na `False`.<br>2. Serwis domenowy przelicza `rating_avg` i `rating_count` z wyłączeniem ukrytej recenzji. |

---

### TC016 - Wymuszenie konfiguracji 2FA (TOTP Onboarding) dla personelu

| Pole | Wartość |
|:---|:---|
| **ID** | `TC016` |
| **Powiązany UC** | UC-01, UC-03 |
| **Rola / Aktor** | Fizjoterapeuta / Administrator |
| **Warunki początkowe** | Konto personelu z `has_mfa=false`, `mfa_required=true`. |
| **Kroki testowe** | 1. Zaloguj się do panelu webowego.<br>2. Zweryfikuj, że `MFAEnforcementModal` blokuje dostęp i nie zamyka się klawiszem `ESC`.<br>3. Zeskanuj kod QR, podaj 6-cyfrowy kod TOTP i zapisz jednorazowe kody zapasowe. |
| **Oczekiwany rezultat** | 1. `POST /api/v1/auth/2fa/enable/` aktywuje 2FA.<br>2. Kolejne logowanie wymaga kodu TOTP lub kodu zapasowego. |

---

### TC017 - Edycja profilu zawodowego fizjoterapeuty i publiczna wizytówka

| Pole | Wartość |
|:---|:---|
| **ID** | `TC017` |
| **Powiązany UC** | UC-16, UC-17 |
| **Rola / Aktor** | Fizjoterapeuta (`THERAPIST`) / Pacjent (`PATIENT`) |
| **Warunki początkowe** | Zalogowany fizjoterapeuta w `/profile`. |
| **Kroki testowe** | 1. Zaktualizuj biogram i listę kursów (`PATCH /therapist/profile/`).<br>2. Pobierz wizytówkę jako pacjent (`GET /therapists/{id}/public/`). |
| **Oczekiwany rezultat** | 1. Zmiany zapisują się ze statusem `200 OK`.<br>2. Pacjent widzi zaktualizowany biogram, kursy i kwalifikacje. |

---

### TC018 - Wystawienie zlecenia e-ZWM z weryfikacją uprawnień PWZFz

| Pole | Wartość |
|:---|:---|
| **ID** | `TC018` |
| **Powiązany UC** | UC-19 |
| **Rola / Aktor** | Fizjoterapeuta (`THERAPIST`) |
| **Warunki początkowe** | Fizjoterapeuta z określonym stopniem kwalifikacji (np. Licencjat vs Specjalista) i aktywny epizod pacjenta. |
| **Kroki testowe** | 1. Pobierz katalog (`GET /medical-devices/catalog/`).<br>2. Spróbuj wystawić wyrób z grupy zastrzeżonej dla wyższego stopnia niż posiadany.<br>3. Wystaw dozwolony wyrób z 4-cyfrowym kodem odbioru NFZ. |
| **Oczekiwany rezultat** | 1. Wyrób spoza uprawnień `build_competence_snapshot` jest odrzucany kodem `403`.<br>2. Dozwolony wyrób zapisuje się jako `ISSUED` i pojawia się w `/me/clinical-documents/`. |

---

### TC019 - Orkiestracja powiadomień Push/SMTP i wyciszenie preferencji

| Pole | Wartość |
|:---|:---|
| **ID** | `TC019` |
| **Powiązany UC** | UC-18 |
| **Rola / Aktor** | System / Pacjent |
| **Warunki początkowe** | Pacjent ma zarejestrowany token Expo lub e-mail i aktywną preferencję. |
| **Kroki testowe** | 1. Wywołaj zdarzenie domenowe (np. zatwierdzenie wizyty) przy włączonej preferencji.<br>2. Wyłącz preferencję (`PATCH /me/notification-preferences/`) i powtórz zdarzenie. |
| **Oczekiwany rezultat** | 1. W kroku 1 powiadomienie trafia do kolejki Push/SMTP bez kodów ICD-10 w treści.<br>2. W kroku 2 system nie wysyła komunikatu. |

---

### TC020 - Buforowanie i synchronizacja ćwiczeń w kolejce offline (Mobile)

| Pole | Wartość |
|:---|:---|
| **ID** | `TC020` |
| **Powiązany UC** | UC-06 |
| **Rola / Aktor** | Pacjent (`PATIENT`) |
| **Warunki początkowe** | Aplikacja mobilna w trybie offline (lub test Vitest z mockiem API). |
| **Kroki testowe** | 1. Odznacz to samo ćwiczenie dwukrotnie w tym samym dniu (`true`, następnie `false`) bez sieci.<br>2. Przywróć połączenie i uruchom `flushOfflineQueue()`. |
| **Oczekiwany rezultat** | 1. `AsyncMutex` deduplikuje wpisy (w kolejce zostaje 1 aktualna operacja).<br>2. Po synchronizacji API dostaje aktualny stan, a kolejka zostaje opróżniona. |

---

### TC021 - Atomowe wykluczenie kolizji wizyt w warunkach współbieżności

| Pole | Wartość |
|:---|:---|
| **ID** | `TC021` |
| **Powiązany UC** | UC-11 |
| **Rola / Aktor** | System (PostgreSQL) |
| **Warunki początkowe** | Terapeuta ma wolny slot w bazie PostgreSQL 16 z rozszerzeniem `btree_gist`. |
| **Kroki testowe** | 1. Wyślij równolegle 10 wątków próbujących zapisać wizytę na dokładnie ten sam przedział czasowy u tego samego terapeuty. |
| **Oczekiwany rezultat** | 1. Ograniczenie `ExclusionConstraint` przepuszcza dokładnie 1 transakcję.<br>2. Pozostałe 9 wątków zostaje wycofanych (`IntegrityError` / `409 Conflict`). |

---

### TC022 - Ochrona przed atakiem BOLA/IDOR na epizody leczenia

| Pole | Wartość |
|:---|:---|
| **ID** | `TC022` |
| **Powiązany UC** | UC-12, UC-08 |
| **Rola / Aktor** | Fizjoterapeuta B (`THERAPIST`) |
| **Warunki początkowe** | Epizod utworzony przez Fizjoterapeutę A; Fizjoterapeuta B ma aktywną relację z tym samym pacjentem. |
| **Kroki testowe** | 1. Fizjoterapeuta B pobiera epizod (`GET /api/v1/episodes/{id}/`).<br>2. Fizjoterapeuta B próbuje zmodyfikować ten epizod (`PATCH /api/v1/episodes/{id}/`). |
| **Oczekiwany rezultat** | 1. Odczyt `GET` zwraca `200 OK` z flagą `is_read_only: true`.<br>2. Próba modyfikacji `PATCH` zostaje zablokowana kodem `403 Forbidden`. |

---

### TC023 - Izolacja plików medycznych (CSP Sandbox) i throttling

| Pole | Wartość |
|:---|:---|
| **ID** | `TC023` |
| **Powiązany UC** | UC-08, UC-09 |
| **Rola / Aktor** | Pacjent / Użytkownik |
| **Warunki początkowe** | W bazie istnieje załącznik `MedicalDocument` typu PDF. |
| **Kroki testowe** | 1. Pobierz plik przez `GET /api/v1/{id}/download/`.<br>2. Sprawdź konfigurację klas throttling na widokach eksportu i uploadu. |
| **Oczekiwany rezultat** | 1. Odpowiedź zawiera nagłówki `Content-Security-Policy: sandbox; default-src 'none'` oraz `X-Content-Type-Options: nosniff`.<br>2. Przekroczenie limitu zapytań na wrażliwych endpointach zwraca `429 Too Many Requests`. |

---

### TC024 - Inspekcja surowego SQL dla szyfrowania Fernet (PESEL)

| Pole | Wartość |
|:---|:---|
| **ID** | `TC024` |
| **Powiązany UC** | UC-02, UC-12 |
| **Rola / Aktor** | System |
| **Warunki początkowe** | Zapisany profil pacjenta z numerem PESEL (np. `92071304259`). |
| **Kroki testowe** | 1. Omiń Django ORM i wykonaj surowe zapytanie `SELECT pesel FROM patient_profiles WHERE id = %s`. |
| **Oczekiwany rezultat** | 1. Zwrócona wartość nie jest jawnym tekstem.<br>2. Zaczyna się od prefiksu szyfrogramu Fernet (`gAAAAA`). |

---

### TC025 - Zbiorczy nadzór nad harmonogramami kliniki

| Pole | Wartość |
|:---|:---|
| **ID** | `TC025` |
| **Powiązany UC** | UC-25 |
| **Rola / Aktor** | Administrator (`ADMIN`) |
| **Warunki początkowe** | Zalogowany administrator w `/admin/schedules`. |
| **Kroki testowe** | 1. Wybierz zakres dat i przefiltruj harmonogram po wybranym fizjoterapeucie. |
| **Oczekiwany rezultat** | 1. `GET /api/v1/admin/scheduling/overview/` zwraca `200 OK` ze slotami dostępności i wizytami w podziale na statusy. |

---

### TC026 - Monitorowanie zespołu fizjoterapeutów i uprawnień PWZFz

| Pole | Wartość |
|:---|:---|
| **ID** | `TC026` |
| **Powiązany UC** | UC-26 |
| **Rola / Aktor** | Administrator (`ADMIN`) |
| **Warunki początkowe** | Zalogowany administrator w `/admin/therapists`. |
| **Kroki testowe** | 1. Otwórz listę statystyk personelu (`GET /api/v1/admin/therapists/stats/`). |
| **Oczekiwany rezultat** | 1. Tabela prezentuje numery PWZFz, kwalifikacje, staż, liczby wizyt oraz średnie ocen. |

---

### TC027 - Eksport danych RODO (art. 15) i anonimizacja konta z retencją

| Pole | Wartość |
|:---|:---|
| **ID** | `TC027` |
| **Powiązany UC** | UC-09, UC-21, UC-24 |
| **Rola / Aktor** | Pacjent / Administrator |
| **Warunki początkowe** | Aktywne konto pacjenta z historią wizyt i epizodów. |
| **Kroki testowe** | 1. Wywołaj `POST /api/v1/me/data-export/`.<br>2. Złóż wniosek o usunięcie konta (`POST /api/v1/me/account-deletion-request/`) i zatwierdź go w panelu admina (`POST /api/v1/admin/privacy/requests/{id}/process/`). |
| **Oczekiwany rezultat** | 1. Eksport zwraca komplet danych pacjenta w JSON.<br>2. Po anonimizacji e-mail ma postać `deleted-{uuid}@deleted.invalid`, tokeny JWT/Expo są unieważnione, a rekordy medyczne zostają zachowane bez powiązania z tożsamością. |

---

### TC028 - Wystawienie zweryfikowanej opinii po wizycie i odpowiedź terapeuty

| Pole | Wartość |
|:---|:---|
| **ID** | `TC028` |
| **Powiązany UC** | UC-27 |
| **Rola / Aktor** | Pacjent (`PATIENT`) / Fizjoterapeuta (`THERAPIST`) |
| **Warunki początkowe** | Wizyta o statusie `COMPLETED` bez wystawionej opinii. |
| **Kroki testowe** | 1. Pacjent wystawia ocenę 1-5 (`POST /api/v1/visits/{id}/review/`).<br>2. Fizjoterapeuta dodaje oficjalną odpowiedź (`POST /api/v1/reviews/{id}/reply/`). |
| **Oczekiwany rezultat** | 1. Opinia zapisuje się w relacji 1:1 z wizytą i aktualizuje średnią ocen terapeuty.<br>2. Próba wystawienia drugiej opinii dla tej samej wizyty jest blokowana. |

---

### TC029 - Zarządzanie profilem administratora i ustawieniami bezpieczeństwa

| Pole | Wartość |
|:---|:---|
| **ID** | `TC029` |
| **Powiązany UC** | UC-28, UC-29 |
| **Rola / Aktor** | Administrator (`ADMIN`) |
| **Warunki początkowe** | Zalogowany administrator na `/admin/profile` i `/admin/settings`. |
| **Kroki testowe** | 1. Zmień imię i nazwisko (`PATCH /api/v1/auth/me/`).<br>2. Zweryfikuj status 2FA (`GET /api/v1/auth/2fa/status/`) i zmień hasło (`POST /api/v1/auth/password-change/`). |
| **Oczekiwany rezultat** | 1. Dane profilu aktualizują się natychmiast.<br>2. Zmiana hasła unieważnia dotychczasowe sesje. |

---

### TC030 - Dostęp do webowego portalu pacjenta i pobieranie APK

| Pole | Wartość |
|:---|:---|
| **ID** | `TC030` |
| **Powiązany UC** | UC-30 |
| **Rola / Aktor** | Pacjent (`PATIENT`) |
| **Warunki początkowe** | Pacjent loguje się przez formularz webowy `/login`. |
| **Kroki testowe** | 1. Zaloguj się na konto pacjenta w przeglądarce.<br>2. Zweryfikuj przekierowanie na `/patient-portal` oraz obecność przycisku pobierania Android APK. |
| **Oczekiwany rezultat** | 1. Portal wyświetla dane zalogowanego pacjenta i link do paczki APK.<br>2. Układ zachowuje czytelność na ekranach mobilnych (brak poziomego przewijania przy 320 px). |

---

## Środowisko wykonawcze

- **Backend:** Python 3.12+, Django 6, Django REST Framework (`http://localhost:8000/api/v1/`)
- **Frontend Web:** React 19, Vite 8, TypeScript 6 (`http://localhost:5173`)
- **Aplikacja Mobilna:** React Native 0.86, Expo SDK 57 (`http://localhost:8081` / Samsung Galaxy S24 FE / Google Pixel 8 AVD)
- **Narzędzia:** Pytest, `pytest-cov`, Vitest, React Testing Library, Postman / Newman
