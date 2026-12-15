# Przypadki użycia - PhysioCare

Diagram: [diagrams/use-cases.drawio](diagrams/use-cases.drawio)

## Aktorzy

| ID | Aktor | Opis |
|----|-------|------|
| `AKT_PACJ` | **Pacjent** | Korzysta z natywnej aplikacji mobilnej (Android) oraz pomocniczego portalu webowego (`/patient-portal`) |
| `AKT_FIZJO` | **Fizjoterapeuta** | Korzysta z klinicznego panelu webowego (harmonogram, kartoteka pacjentów, mapa bólu, e-ZWM, ćwiczenia) |
| `AKT_ADM` | **Administrator merytoryczny** | Korzysta z panelu administracyjnego `/admin` (KPI, użytkownicy, grafiki, weryfikacja PWZFz, moderacja opinii, wnioski RODO) |
| `AKT_SYS` | **System** | Procesy automatyczne (harmonogram powiadomień Push/SMTP, strumień SSE, reCAPTCHA, synchronizacja offline, retencja RODO) |

---

## UC-01 - Logowanie użytkownika

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent, Fizjoterapeuta, Administrator |
| Priorytet | Krytyczny |
| Cel | Uwierzytelnienie w systemie za pomocą e-maila i hasła lub Google OAuth 2.0 (dla pacjentów) oraz uzyskanie sesji JWT |
| Warunki początkowe | Konto istnieje w systemie, jest aktywne (`is_active=True`) i ma zweryfikowany adres e-mail |
| Przebieg główny | 1. Użytkownik podaje e-mail i hasło (lub token Google ID). 2. System weryfikuje dane (PBKDF2-SHA256) oraz token reCAPTCHA. 3. Dla ról `THERAPIST` i `ADMIN` weryfikuje drugi składnik 2FA TOTP (RFC 6238). 4. Wystawia parę tokenów JWT (access 15 min, refresh 7 dni z rotacją) w ciasteczkach `HttpOnly` (web) lub JSON (mobile/SecureStore). |
| Wyjątki | E1: Błędne dane -> `401`. E2: Brak weryfikacji e-mail lub konto zablokowane -> `403`. E3: Przekroczony limit prób -> `429`. |
| Warunki końcowe | Sesja aktywna, przekierowanie do właściwego panelu roli |

---

## UC-02 - Rejestracja pacjenta

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent |
| Priorytet | Krytyczny |
| Cel | Założenie konta pacjenta z wymaganymi zgodami RODO i powiązaniem z wybranym fizjoterapeutą |
| Warunki początkowe | Brak konta o podanym adresie e-mail; istnieje aktywny profil fizjoterapeuty (`therapist_id`) |
| Przebieg główny | 1. Pacjent wypełnia formularz (imię, nazwisko, e-mail, hasło, `therapist_id`). 2. Zaznacza wymagane zgody (`terms`, `medical_data`). 3. Przycisk rejestracji odblokowuje się po zaznaczeniu zgód. 4. System tworzy `CustomUser` (`PATIENT`), `PatientProfile`, relację `PatientTherapistLink` oraz rekordy `Consent` ze znacznikiem czasu i wysyła 6-cyfrowy kod weryfikacji e-mail. |
| Wyjątki | E1: E-mail zajęty -> `400/409`. E2: Brak wymaganych zgód -> `400`. E3: Słabe hasło -> `400`. |
| Warunki końcowe | Konto utworzone, oczekuje na weryfikację adresu e-mail (chyba że logowanie przez Google) |

---

## UC-03 - Rejestracja fizjoterapeuty

| Pole | Wartość |
|------|---------|
| Aktorzy | Fizjoterapeuta |
| Priorytet | Wysoki |
| Cel | Założenie konta personelu medycznego z podaniem numeru PWZFz i oświadczeniem zawodowym |
| Warunki początkowe | Brak konta dla podanego e-maila i numeru PWZFz |
| Przebieg główny | 1. Specjalista wypełnia dane osobowe, podaje 5-cyfrowy numer PWZFz oraz akceptuje oświadczenie zawodowe (`pwzf_declaration`). 2. System waliduje format PWZFz i tworzy `CustomUser` (`THERAPIST`) oraz `TherapistProfile`. 3. Przy pierwszym logowaniu do panelu webowego wymusza konfigurację 2FA TOTP (`MFAEnforcementModal`). |
| Wyjątki | E1: Numer PWZFz lub e-mail już istnieje -> `400/409`. E2: Brak deklaracji PWZFz -> `400`. |
| Warunki końcowe | Konto utworzone i zabezpieczone wymogiem 2FA |

---

## UC-04 - Reset i zmiana hasła

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent, Fizjoterapeuta, Administrator |
| Priorytet | Wysoki |
| Cel | Bezpieczne odzyskanie dostępu do konta lub zmiana hasła przez zalogowanego użytkownika |
| Warunki początkowe | Konto istnieje i jest aktywne (z lokalnym hasłem, nie konto tylko-Google) |
| Przebieg główny | 1. Użytkownik żąda resetu (`POST /auth/password-reset/request/`). 2. System wysyła na e-mail 6-cyfrowy kod jednorazowy. 3. Użytkownik weryfikuje kod (`.../verify/`) i otrzymuje krótkotrwały `reset_token`. 4. Ustawia nowe hasło (`.../confirm/`). 5. System zmienia hasło i wpisuje aktywne tokeny refresh na czarną listę. |
| Wyjątki | E1: Konto tylko-Google -> `400 AUTH_023`. E2: Błędny/wygasły kod lub token -> `400 AUTH_028`. |
| Warunki końcowe | Hasło zaktualizowane, poprzednie sesje unieważnione |

---

## UC-05 - Przegląd pulpitu pacjenta

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent |
| Priorytet | Wysoki |
| Cel | Szybki podgląd najbliższej wizyty, codziennego planu ćwiczeń i wskaźnika realizacji zaleceń |
| Warunki początkowe | Pacjent zalogowany w aplikacji mobilnej |
| Przebieg główny | 1. Aplikacja pobiera listę wizyt (`GET /me/visits/?status=upcoming`) oraz ćwiczenia na dziś (`GET /me/exercises/today/`). 2. Wyświetla kartę najbliższego spotkania, pasek postępu sumienności (compliance %) z ostatnich 7 dni oraz listę zadań ruchowych. |
| Wyjątki | E1: Brak połączenia sieciowego -> odczyt z lokalnej pamięci podręcznej offline. |
| Warunki końcowe | Pacjent ma wgląd w bieżący plan dnia i najbliższą wizytę |

---

## UC-06 - Rejestracja wykonania ćwiczenia i synchronizacja offline

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent |
| Priorytet | Krytyczny |
| Cel | Raportowanie realizacji zaleceń domowych przez pacjenta, także przy braku połączenia internetowego |
| Warunki początkowe | Pacjent posiada aktywne przypisanie ćwiczenia (`ExerciseAssignment`) obejmujące bieżącą datę |
| Przebieg główny | 1. Pacjent otwiera zakładkę ćwiczeń i zapoznaje się z instrukcją wideo lub PDF. 2. Klika przycisk „Oznacz jako wykonane”. 3. Aplikacja wysyła `POST /api/v1/me/exercise-completions/`. 4. Serwer zapisuje `ExerciseCompletion` i zwraca `201 Created`. 5. Interfejs aktualizuje pasek postępu. |
| Wyjątki / Alternatywne | A1 (Offline): Przy braku sieci `AsyncMutex` zapisuje operację w kolejce lokalnej z deduplikacją dla tej samej pary `(assignmentId, completedOn)`, a interfejs optymistycznie oznacza wykonanie; po powrocie sieci kolejka automatycznie synchronizuje się z API. E1: Próba dodania duplikatu na ten sam dzień -> ograniczenie unikalności zapobiega powielaniu wpisów. |
| Warunki końcowe | Wykonanie ćwiczenia utrwalone na serwerze lub w kolejce, wskaźnik compliance zaktualizowany |

---

## UC-07 - Przegląd i rezerwacja wizyt przez pacjenta

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent |
| Priorytet | Krytyczny |
| Cel | Przeglądanie nadchodzących i archiwalnych wizyt, samoobsługowa rezerwacja terminu oraz zmiana lub odwołanie wizyty |
| Warunki początkowe | Pacjent zalogowany; wybrany fizjoterapeuta posiada aktywne sloty dostępności |
| Przebieg główny | 1. Pacjent wybiera specjalistę, typ terapii z cennika oraz wolny termin z podglądu dostępności (`GET /therapists/{id}/available-slots/`). 2. Wysyła zgłoszenie (`POST /me/visits/`) z opcjonalną notatką przedwizytową. 3. System tworzy wizytę ze statusem `PENDING_APPROVAL` (do akceptacji przez terapeutę) i emituje zdarzenie SSE. 4. W zakładkach Nadchodzące / Archiwum pacjent może też zmienić termin (`PATCH /visits/{id}/reschedule/`) lub odwołać wizytę (`POST /visits/{id}/cancel/`). |
| Wyjątki | E1: Kolizja terminów (GiST `ExclusionConstraint`) -> `409 Conflict`. E2: Termin poza grafikiem dostępności terapeuty -> `400 Bad Request`. |
| Warunki końcowe | Zgłoszenie wizyty zapisane, slot zablokowany przed podwójną rezerwacją |

---

## UC-08 - Pobranie dokumentacji medycznej i zleceń

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent |
| Priorytet | Wysoki |
| Cel | Wgląd wyłącznie do odczytu we własną dokumentację kliniczną, zlecenia wyrobów medycznych (e-ZWM) i pliki PDF |
| Warunki początkowe | Pacjent zalogowany; terapeuta wystawił dokument lub plik w karcie pacjenta |
| Przebieg główny | 1. Pacjent otwiera zakładkę Dokumentacja (`GET /me/clinical-documents/`). 2. Przegląda automatycznie udostępnione wpisy: kierowania diagnostyczne, zlecenia wyrobów e-ZWM (wraz z opcjonalnym 4-cyfrowym kodem odbioru NFZ), Receptę na Ruch, odmowy zleceń oraz pliki PDF. 3. Pobiera plik PDF przez autoryzowany endpoint (`GET /{id}/download/`) z nagłówkami `Content-Security-Policy: sandbox; default-src 'none'` i `X-Content-Type-Options: nosniff`. |
| Wyjątki | E1: Próba pobrania cudzego dokumentu -> `403/404`. Szkice (`DRAFT`) nie są widoczne dla pacjenta. |
| Warunki końcowe | Pacjent zapoznał się z dokumentacją lub pobrał zabezpieczony plik PDF |

---

## UC-09 - Zarządzanie zgodami RODO i eksport danych

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent |
| Priorytet | Wysoki |
| Cel | Podgląd zgód wymaganych, przełączanie zgód opcjonalnych oraz realizacja prawa dostępu do danych (art. 15 RODO) |
| Warunki początkowe | Pacjent zalogowany w ustawieniach prywatności |
| Przebieg główny | 1. Pacjent przegląda daty udzielenia zgód wymaganych (`GET /me/consents/`). 2. Włącza lub wyłącza zgody opcjonalne (`MARKETING_OPTIONAL`, `RESEARCH_OPTIONAL` przez `PATCH /me/consents/optional/`). 3. Może pobrać kompletny eksport własnych danych w JSON (`POST /me/data-export/`). |
| Wyjątki | E1: Przekroczony limit eksportów (`ExportRateThrottle`) -> `429`. |
| Warunki końcowe | Zgody zaktualizowane z rejestrem czasu lub eksport danych dostarczony |

---

## UC-10 - Przegląd pulpitu fizjoterapeuty

| Pole | Wartość |
|------|---------|
| Aktorzy | Fizjoterapeuta |
| Priorytet | Średni |
| Cel | Podgląd dziennych statystyk gabinetu i listy najbliższych wizyt |
| Warunki początkowe | Fizjoterapeuta zalogowany w panelu webowym z aktywnym 2FA |
| Przebieg główny | 1. Panel pobiera statystyki (`GET /therapist/dashboard/stats/`) oraz nadchodzące wizyty (`GET /therapist/visits/?upcoming=1`). 2. Wyświetla kafelki z liczbą dzisiejszych wizyt, aktywnych pacjentów i przypisanych planów ćwiczeń oraz skróty do kart pacjentów. |
| Wyjątki | E1: Brak autoryzacji roli `THERAPIST` -> `403`. |
| Warunki końcowe | Specjalista ma bieżący przegląd pracy gabinetu |

---

## UC-11 - Harmonogramowanie wizyt i zarządzanie dostępnością

| Pole | Wartość |
|------|---------|
| Aktorzy | Fizjoterapeuta, Pacjent |
| Priorytet | Krytyczny |
| Cel | Konfiguracja grafiku pracy oraz planowanie bezkolizyjnych wizyt w oparciu o indeksy GiST PostgreSQL |
| Warunki początkowe | Fizjoterapeuta zalogowany; zdefiniowane typy terapii i sloty dostępności |
| Przebieg główny | 1. Fizjoterapeuta definiuje cykliczne lub jednorazowe sloty dostępności (`POST /therapist/availabilities/`) oraz typy terapii (`POST /therapist/therapy-types/`). 2. Tworzy wizytę z wybranym pacjentem, typem terapii i przedziałem czasowym (`POST /therapist/visits/`) lub zmienia jej termin metodą drag & drop (`PATCH /therapist/visits/{id}/`). 3. Ograniczenie `ExclusionConstraint` w PostgreSQL weryfikuje brak nakładania się wizyt nieanulowanych dla tego samego terapeuty. 4. Baza zatwierdza transakcję, a serwer emituje zdarzenie SSE do panelu webowego i aplikacji mobilnej. |
| Wyjątki | E1: Wykrycie kolizji w warunkach wyścigu -> `IntegrityError` -> `409 Conflict`. E2: Termin poza aktywną dostępnością -> `400 Bad Request`. |
| Warunki końcowe | Wizyta zapisana w tabeli `visits`, kalendarz zsynchronizowany przez SSE |

---

## UC-12 - Karta pacjenta i epizody leczenia

| Pole | Wartość |
|------|---------|
| Aktorzy | Fizjoterapeuta |
| Priorytet | Krytyczny |
| Cel | Prowadzenie Elektronicznej Dokumentacji Medycznej (EDM) w wyodrębnionych epizodach leczenia |
| Warunki początkowe | Fizjoterapeuta posiada aktywną relację z pacjentem (`PatientTherapistLink`) |
| Przebieg główny | 1. Specjalista wyszukuje pacjenta i otwiera jego kartę (`GET /patients/{id}/`). 2. Tworzy nowy epizod leczenia (`POST /patients/{id}/episodes/`) z kodem ICD-10 i diagnozą funkcjonalną. 3. Dodaje chronologiczne notatki z wizyt (`POST /episodes/{id}/notes/`), rekomendacje diagnostyczne, skierowania Recepta na Ruch oraz zamyka epizod po zakończeniu terapii. |
| Wyjątki | E1: Próba edycji zamkniętego epizodu lub epizodu innego terapeuty -> `403 Forbidden` (obcy terapeuta z aktywną relacją ma tylko wgląd do odczytu). |
| Warunki końcowe | Dokumentacja zapisana z szyfrowaniem Fernet pól wrażliwych |

---

## UC-13 - Interaktywna mapa ciała i rejestracja punktów bólowych (VAS)

| Pole | Wartość |
|------|---------|
| Aktorzy | Fizjoterapeuta |
| Priorytet | Krytyczny |
| Cel | Wizualne dokumentowanie lokalizacji, natężenia (VAS 0-10), charakteru bólu oraz celów tkankowych na modelu sylwetki |
| Warunki początkowe | Fizjoterapeuta zalogowany; pacjent posiada otwarty epizod leczenia |
| Przebieg główny | 1. Terapeuta wybiera widok sylwetki (przód lub tył) i klika wybrany region anatomiczny. 2. W panelu diagnostycznym ustala natężenie bólu na suwaku VAS (0-10), zaznacza charakter bólu oraz docelowe struktury tkankowe (staw, mięsień, tkanki miękkie). 3. Wysyła żądanie `POST /api/v1/episodes/{id}/body-pain/`. 4. System waliduje zakres `0-10` (`CheckConstraint`), szyfruje pola tekstowe algorytmem Fernet i zapisuje `BodyAreaPain`. 5. Sylwetka aktualizuje kolor regionu zgodnie z gradientem VAS. |
| Scenariusze alternatywne | A1: Wybrany region ma już wpis -> system ładuje parametry i pozwala na aktualizację (`PATCH`) lub usunięcie (`DELETE`). |
| Wyjątki | E1: Wartość VAS spoza zakresu 0-10 -> `400 Bad Request`. E2: Epizod zamknięty -> `403 Forbidden`. |
| Warunki końcowe | Punkt bólowy zapisany w bazie z zaszyfrowaną charakterystyką |

---

## UC-14 - Zarządzanie wizytą i akceptacja próśb pacjentów

| Pole | Wartość |
|------|---------|
| Aktorzy | Fizjoterapeuta |
| Priorytet | Wysoki |
| Cel | Obsługa zgłoszeń `PENDING_APPROVAL`, zmiana statusu wizyty oraz odwoływanie z podaniem powodu |
| Warunki początkowe | Wizyta istnieje w harmonogramie fizjoterapeuty |
| Przebieg główny | 1. Terapeuta otwiera szczegóły wizyty w kalendarzu lub karcie pacjenta. 2. Zatwierdza zgłoszenie pacjenta (`POST /therapist/visits/{id}/approve/`, zmiana na `SCHEDULED`) lub je odrzuca (`POST .../reject/` z zaszyfrowanym powodem). 3. Po odbyciu spotkania oznacza status `COMPLETED` lub `NO_SHOW` i dodaje podsumowanie dla pacjenta. |
| Wyjątki | E1: Nieuprawniony terapeuta -> `403/404`. |
| Warunki końcowe | Status wizyty zaktualizowany, pacjent otrzymuje powiadomienie i aktualizację SSE |

---

## UC-15 - Baza ćwiczeń rehabilitacyjnych i przypisanie planu domowego

| Pole | Wartość |
|------|---------|
| Aktorzy | Fizjoterapeuta |
| Priorytet | Wysoki |
| Cel | Zarządzanie katalogiem wideo/PDF oraz przypisywanie spersonalizowanych planów ćwiczeń bez nakładania zakresów dat |
| Warunki początkowe | Pacjent i ćwiczenie istnieją w bazie |
| Przebieg główny | 1. Fizjoterapeuta filtruje katalog (`GET /therapist/exercises/`) według typu, okolicy ciała, mięśnia lub kontuzji albo dodaje nowe ćwiczenie z plikiem `.mp4`/`.pdf` (`POST /therapist/exercises/`). 2. Wybiera opcję przypisania do pacjenta (`POST /therapist/exercise-assignments/`), podaje powiązany epizod, dawkowanie oraz przedział dat (`start_date`, `end_date`). 3. Baza sprawdza brak nakładających się przypisań tego samego ćwiczenia (`ExclusionConstraint` na `DATERANGE`). 4. Zapisuje plan i wysyła powiadomienie Push oraz sygnał SSE. |
| Wyjątki | E1: Nakładający się zakres dat tego samego ćwiczenia -> `400/409`. E2: Brak wymaganego pliku przy tworzeniu ćwiczenia -> `400 FILE_REQUIRED`. |
| Warunki końcowe | Plan treningowy widoczny w aplikacji mobilnej pacjenta |

---

## UC-16 - Zarządzanie profilem zawodowym fizjoterapeuty

| Pole | Wartość |
|------|---------|
| Aktorzy | Fizjoterapeuta |
| Priorytet | Średni |
| Cel | Aktualizacja biogramu, listy ukończonych kursów, danych kontaktowych i awatara |
| Warunki początkowe | Fizjoterapeuta zalogowany w panelu webowym (`/profile`) |
| Przebieg główny | 1. Terapeuta edytuje biogram, telefon oraz listę kursów (`PATCH /therapist/profile/`) lub przesyła zdjęcie profilowe (`POST /therapist/profile/avatar/`). 2. System weryfikuje uprawnienia kompetencyjne PWZFz (`GET /therapist/competences/`). |
| Wyjątki | E1: Nieprawidłowy typ pliku awatara -> `400`. |
| Warunki końcowe | Zaktualizowane dane widoczne w publicznej wizytówce dla pacjentów |

---

## UC-17 - Podgląd profilu i wyszukiwarka fizjoterapeutów

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent |
| Priorytet | Średni |
| Cel | Wyszukiwanie specjalistów w katalogu kliniki oraz przegląd ich kwalifikacji, kursów i zweryfikowanych opinii |
| Warunki początkowe | Pacjent zalogowany w aplikacji mobilnej |
| Przebieg główny | 1. Pacjent przegląda listę publiczną (`GET /therapists/public/?search=...`). 2. Otwiera wizytówkę wybranego specjalisty (`GET /therapists/{id}/public/`), widzi biogram, poziom wykształcenia, kursy, średnią ocen oraz recenzje (`GET /therapists/{id}/reviews/`). 3. Może zainicjować kontakt lub przejść do rezerwacji wizyty. |
| Wyjątki | E1: Terapeuta nieaktywny -> `404`. |
| Warunki końcowe | Pacjent uzyskał pełne informacje o specjaliście |

---

## UC-18 - Wielokanałowa orkiestracja powiadomień i preferencje

| Pole | Wartość |
|------|---------|
| Aktorzy | System, Pacjent, Fizjoterapeuta |
| Priorytet | Wysoki |
| Cel | Automatyczne wysyłanie przypomnień o wizytach (okna 24h i 2h) i ćwiczeniach oraz zdarzeń domenowych kanałem Push lub e-mail bez ujawniania danych medycznych |
| Warunki początkowe | Użytkownik ma włączoną odpowiednią preferencję (`NotificationPreference`) |
| Przebieg główny | 1. Pacjent zarządza przełącznikami powiadomień (`PATCH /me/notification-preferences/`) i rejestruje token urządzenia (`POST /me/device-tokens/`). 2. Zdarzenie domenowe lub cykliczny proces `run_notification_scheduler` identyfikuje odbiorcę. 3. System sprawdza preferencję; jeśli włączona i istnieje aktywny token Expo, wysyła Push przez Expo Push Service; w przeciwnym razie wysyła e-mail SMTP. 4. Treść komunikatu jest zwięzła i nie zawiera kodów ICD-10 ani szczegółów klinicznych. |
| Wyjątki | E1: Preferencja wyłączona -> brak wysyłki. E2: Deduplikacja po `dedupe_key` zapobiega wielokrotnej wysyłce tego samego przypomnienia. |
| Warunki końcowe | Powiadomienie doręczone i zapisane w tabeli `notification_deliveries` |

---

## UC-19 - Ordynacja wyrobów medycznych (e-ZWM) wg uprawnień PWZFz

| Pole | Wartość |
|------|---------|
| Aktorzy | Fizjoterapeuta |
| Priorytet | Wysoki |
| Cel | Przegląd katalogu wyrobów medycznych oraz wystawianie zleceń e-ZWM z automatyczną weryfikacją kwalifikacji i stażu pracy |
| Warunki początkowe | Fizjoterapeuta ma uzupełniony profil PWZFz; pacjent ma aktywny epizod leczenia |
| Przebieg główny | 1. Terapeuta pobiera katalog filtrowany pod jego kompetencje (`GET /medical-devices/catalog/`). 2. W karcie epizodu wypełnia formularz zlecenia (`POST /episodes/{id}/device-orders/`): wyrób, strona ciała, kod ICD-10 i opcjonalny 4-cyfrowy kod odbioru z systemu NFZ. 3. Funkcja `build_competence_snapshot` weryfikuje uprawnienia ordynacyjne (Licencjat / Magister / Specjalista). 4. Zlecenie zostaje wystawione ze statusem `ISSUED` i staje się widoczne w aplikacji pacjenta. |
| Wyjątki | E1: Próba wystawienia wyrobu przekraczającego uprawnienia zawodowe -> `403 Forbidden`. E2: Niepoprawny format 4-cyfrowego kodu -> `400`. |
| Warunki końcowe | Zlecenie zapisane w bazie i widoczne w skrzynce dokumentów pacjenta |

---

## UC-20 - Zarządzanie powiązaniami pacjent-fizjoterapeuta (N:M)

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent |
| Priorytet | Średni |
| Cel | Powiązanie konta pacjenta z wieloma fizjoterapeutami oraz odpinanie specjalistów |
| Warunki początkowe | Pacjent zalogowany w aplikacji mobilnej |
| Przebieg główny | 1. Pacjent otwiera zakładkę Specjaliści (`GET /me/therapists/`). 2. Wyszukuje fizjoterapeutę i tworzy powiązanie (`POST /me/therapists/link/`). 3. Może również odpiąć specjalistę (`DELETE /me/therapists/{therapist_id}/`). |
| Wyjątki | E1: Próba usunięcia ostatniego powiązania lub nieistniejącego terapeuty -> `400/404`. |
| Warunki końcowe | Relacja `PatientTherapistLink` zaktualizowana |

---

## UC-21 - Wniosek o usunięcie konta i anonimizacja RODO

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent, Fizjoterapeuta |
| Priorytet | Krytyczny |
| Cel | Realizacja prawa do bycia zapomnianym (art. 17 RODO) przy zachowaniu 20-letniej retencji dokumentacji medycznej (art. 17 ust. 3 lit. b RODO) |
| Warunki początkowe | Użytkownik posiada aktywne konto |
| Przebieg główny | 1. Pacjent składa wniosek w aplikacji mobilnej lub pod `/account-deletion` (`POST /me/account-deletion-request/`). 2. System rejestruje `AccountDeletionRequest`, usuwa tokeny urządzeń mobilnych oraz uruchamia idempotentną procedurę `anonymize_user_for_deletion`. 3. Podmienia e-mail na `deleted-{uuid}@deleted.invalid`, czyści imię, nazwisko i `google_sub`, dezaktywuje konto i wpisuje tokeny JWT na czarną listę. 4. Zanonimizowane rekordy epizodów i wizyt pozostają w bazie na potrzeby retencji medycznej. |
| Wyjątki | E1: Ponowne wywołanie dla już zanonimizowanego konta -> bezpieczne zakończenie bez błędu (idempotentność). |
| Warunki końcowe | Dane identyfikacyjne usunięte, historia kliniczna zachowana w formie zanonimizowanej |

---

## UC-22 - Przegląd pulpitu analitycznego kliniki (KPI)

| Pole | Wartość |
|------|---------|
| Aktorzy | Administrator |
| Priorytet | Wysoki |
| Cel | Monitorowanie kluczowych wskaźników operacyjnych placówki bez wglądu w treść dokumentacji medycznej |
| Warunki początkowe | Użytkownik zalogowany z rolą `ADMIN` i aktywnym 2FA |
| Przebieg główny | 1. Administrator otwiera `/admin`. 2. System zwraca zagregowane metryki (`GET /admin/analytics/dashboard/`): liczbę użytkowników z podziałem na role, nowych rejestracji w ostatnich 30 dniach, frekwencję wizyt (show-up rate %), średnią ocen kliniki oraz liczbę ćwiczeń i przypisań. |
| Wyjątki | E1: Wywołanie przez pacjenta lub fizjoterapeutę -> `403 Forbidden`. |
| Warunki końcowe | Wyświetlenie aktualnych wskaźników KPI |

---

## UC-23 - Zarządzanie kontami użytkowników i uprawnieniami

| Pole | Wartość |
|------|---------|
| Aktorzy | Administrator |
| Priorytet | Wysoki |
| Cel | Wyszukiwanie kont, podgląd metadanych roli, blokowanie dostępu oraz wymuszanie resetu hasła |
| Warunki początkowe | Administrator zalogowany w `/admin/users` |
| Przebieg główny | 1. Administrator filtruje listę użytkowników po roli, statusie i frazie (`GET /admin/users/`). 2. Sprawdza szczegóły konta (`GET /admin/users/{id}/` - bez zaszyfrowanych danych medycznych). 3. Blokuje lub odblokowuje konto (`PATCH /admin/users/{id}/status/`) z natychmiastowym unieważnieniem tokenów refresh albo wysyła kod resetu hasła (`POST /admin/users/{id}/reset-password/`). |
| Wyjątki | E1: Próba zablokowania własnego konta administratora -> `403 Forbidden`. |
| Warunki końcowe | Status konta zaktualizowany w bazie |

---

## UC-24 - Obsługa wniosków RODO i dezaktywacja kont przez administratora

| Pole | Wartość |
|------|---------|
| Aktorzy | Administrator |
| Priorytet | Krytyczny |
| Cel | Przegląd rejestru zgód RODO, procesowanie wniosków o usunięcie konta oraz bezpieczna dezaktywacja (soft-delete) |
| Warunki początkowe | Administrator zalogowany w panelu administracyjnym |
| Przebieg główny | 1. Administrator przegląda zgłoszenia usunięcia (`GET /admin/privacy/requests/`) oraz rejestr zgód (`GET /admin/privacy/consents/`). 2. Zatwierdza i realizuje wniosek (`POST /admin/privacy/requests/{id}/process/`) lub dezaktywuje konto bezpośrednio (`DELETE /admin/users/{id}/`), co wywołuje procedurę anonimizacji RODO z zachowaniem spójności kluczy obcych historii leczenia. |
| Wyjątki | E1: Próba usunięcia własnego konta przez administratora -> `403 Forbidden`. |
| Warunki końcowe | Wniosek RODO przetworzony, konto zanonimizowane i zdezaktywowane |

---

## UC-25 - Zbiorczy nadzór nad harmonogramami kliniki

| Pole | Wartość |
|------|---------|
| Aktorzy | Administrator |
| Priorytet | Średni |
| Cel | Podgląd obłożenia gabinetów, dostępności personelu i statusów wizyt w zadanym oknie czasowym |
| Warunki początkowe | Administrator zalogowany w `/admin/schedules` |
| Przebieg główny | 1. Wybór zakresu dat i opcjonalnego filtra terapeuty (`GET /admin/scheduling/overview/`). 2. Prezentacja grafiku slotów dostępności i wizyt z podziałem na statusy (`SCHEDULED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`). |
| Wyjątki | E1: Brak roli `ADMIN` -> `403`. |
| Warunki końcowe | Administrator widzi pełne obciążenie placówki |

---

## UC-26 - Monitorowanie zespołu i efektywności personelu

| Pole | Wartość |
|------|---------|
| Aktorzy | Administrator |
| Priorytet | Średni |
| Cel | Kontrola uprawnień zawodowych (PWZFz), stażu pracy oraz statystyk wizyt i ocen poszczególnych fizjoterapeutów |
| Warunki początkowe | Administrator zalogowany w `/admin/therapists` |
| Przebieg główny | 1. System pobiera zestawienie (`GET /admin/therapists/stats/`). 2. Prezentuje numer PWZFz, stopień kwalifikacji, lata doświadczenia, liczbę wizyt ukończonych/odwołanych/no-show oraz średnią ocen. |
| Wyjątki | E1: Brak roli `ADMIN` -> `403`. |
| Warunki końcowe | Przegląd wyników zespołu fizjoterapeutów |

---

## UC-27 - Weryfikowane opinie pacjentów (1:1) i moderacja

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent, Fizjoterapeuta, Administrator |
| Priorytet | Średni |
| Cel | Wystawianie zweryfikowanych opinii wyłącznie po odbytej wizycie, odpowiedź terapeuty oraz moderacja z transakcyjną rekalkulacją ocen |
| Warunki początkowe | Wizyta posiada status `COMPLETED` i nie ma jeszcze przypisanej recenzji |
| Przebieg główny | 1. Pacjent wystawia ocenę 1-5 i opcjonalny komentarz (`POST /visits/{visit_id}/review/`). 2. Serwis domenowy zapisuje `Review` (relacja 1:1 z wizytą) i w transakcji atomowej przelicza `rating_avg` i `rating_count` w profilu terapeuty (`refresh_therapist_rating`). 3. Fizjoterapeuta może dodać jedną oficjalną odpowiedź (`POST /reviews/{review_id}/reply/`). 4. Administrator w `/admin/reviews` może ukryć lub przywrócić opinię (`PATCH /admin/reviews/{id}/visibility/`), co automatycznie aktualizuje średnią ocen. |
| Wyjątki | E1: Próba oceny nieodbytej wizyty lub powtórnej oceny -> `400/409`. |
| Warunki końcowe | Opinia zapisana lub zmoderowana, średnia ocen terapeuty spójna |

---

## UC-28 - Zarządzanie profilem administratora

| Pole | Wartość |
|------|---------|
| Aktorzy | Administrator |
| Priorytet | Niski |
| Cel | Aktualizacja imienia i nazwiska administratora oraz podgląd statusu konta |
| Warunki początkowe | Administrator zalogowany w `/admin/profile` |
| Przebieg główny | 1. Edycja imienia i nazwiska (`PATCH /api/v1/auth/me/`). 2. Odświeżenie danych w nagłówku panelu. |
| Wyjątki | E1: Błąd walidacji pól -> `400`. |
| Warunki końcowe | Dane profilu administratora zaktualizowane |

---

## UC-29 - Ustawienia bezpieczeństwa i 2FA administratora

| Pole | Wartość |
|------|---------|
| Aktorzy | Administrator |
| Priorytet | Wysoki |
| Cel | Konfiguracja uwierzytelniania dwuskładnikowego (TOTP QR i kody zapasowe) oraz zmiana hasła konta administracyjnego |
| Warunki początkowe | Administrator zalogowany w `/admin/settings` |
| Przebieg główny | 1. Inicjalizacja 2FA (`POST /auth/2fa/setup/`) zwraca klucz Base32 i kod QR SVG. 2. Aktywacja 6-cyfrowym kodem (`POST /auth/2fa/enable/`) generuje pulę jednorazowych kodów zapasowych. 3. Zmiana hasła (`POST /auth/password-change/`) unieważnia aktywne sesje. |
| Wyjątki | E1: Błędny kod TOTP -> `401`. |
| Warunki końcowe | Konto administratora zabezpieczone drugim składnikiem |

---

## UC-30 - Webowy portal pacjenta i dystrybucja aplikacji mobilnej

| Pole | Wartość |
|------|---------|
| Aktorzy | Pacjent |
| Priorytet | Średni |
| Cel | Udostępnienie pacjentowi zalogowanemu w przeglądarce portalu informacyjnego oraz pobrania pliku instalacyjnego Android APK |
| Warunki początkowe | Pacjent zalogowany w aplikacji webowej (przekierowanie na `/patient-portal`) |
| Przebieg główny | 1. Portal prezentuje powitanie, opis możliwości aplikacji mobilnej oraz instrukcję instalacji. 2. Pacjent może pobrać najnowszą paczkę Android APK lub skopiować bezpośredni link instalacyjny. 3. Ma też dostęp do dokumentów prawnych i bezpiecznego wylogowania. |
| Wyjątki | E1: Próba wejścia bez roli `PATIENT` -> przekierowanie do właściwego panelu. |
| Warunki końcowe | Pacjent pobrał aplikację mobilną na smartfon |

---

## Macierz UC x Moduł

| UC | Mobile | Web | Moduł API | Główne tabele BD |
|----|--------|-----|-----------|------------------|
| UC-01 - UC-04 | Tak | Tak | `accounts` | `users`, `user_mfa`, `email_codes`, `password_reset_tokens` |
| UC-05 - UC-06 | Tak | - | `patients`, `exercises` | `visits`, `exercise_assignments`, `exercise_completions` |
| UC-07 - UC-09 | Tak | - | `scheduling`, `documents`, `privacy` | `visits`, `medical_documents`, `consents` |
| UC-10 - UC-16 | - | Tak | `therapists`, `scheduling`, `treatment`, `exercises` | `therapist_availability_slots`, `visits`, `treatment_episodes`, `body_area_pain`, `exercises` |
| UC-17 - UC-18 | Tak | - | `therapists`, `notifications` | `therapist_profiles`, `notification_preferences`, `device_tokens`, `notification_deliveries` |
| UC-19 - UC-21 | Tak | Tak | `treatment`, `patients`, `privacy` | `medical_device_orders`, `patient_therapist_links`, `account_deletion_requests` |
| UC-22 - UC-29 | - | Tak (Admin) | `administration`, `reviews`, `accounts` | `users`, `visits`, `therapist_reviews`, `consents` |
| UC-30 | - | Tak (Pacjent) | `accounts` | `users` |
