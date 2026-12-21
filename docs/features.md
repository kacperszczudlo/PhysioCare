# Przegląd funkcjonalności i interfejsu - PhysioCare

Niniejszy dokument przedstawia architekturę interfejsu graficznego oraz kluczowe funkcjonalności platformy **PhysioCare** (panel webowy dla personelu medycznego i administracji oraz aplikacja mobilna dla pacjenta), zilustrowane zrzutami ekranu z działającego systemu.

---

## 1. Panel Administratora (Web)

Panel administracyjny (`/admin`) służy do nadzoru operacyjnego, analizy wskaźników kliniki, weryfikacji uprawnień zawodowych personelu oraz moderacji treści.

### 1.1. Pulpit analityczny KPI (`/admin`)
Główny pulpit zarządczy prezentuje zagregowane metryki operacyjne placówki:
* **Statystyki bazy użytkowników:** podział na pacjentów mobilnych, fizjoterapeutów oraz kadrę zarządzającą.
* **Wskaźnik frekwencji (Show-up Rate):** procentowy udział zrealizowanych wizyt względem odwołanych i niestawiennictw (no-show).
* **Średnia ocen kliniki:** zagregowana ocena jakości usług wystawiana przez pacjentów.
* **Baza terapeutyczna:** liczba aktywnych zestawów ćwiczeń i szablonów rehabilitacyjnych.

![Pulpit Analityczny Administratora](screenshots/tc013_admin_dashboard.png)

---

### 1.2. Zarządzanie użytkownikami i uprawnieniami (`/admin/users`)
Centralna kartoteka kont użytkowników platformy:
* **Filtrowanie i wyszukiwanie:** przeszukiwanie po nazwisku, adresie e-mail oraz rolach systemowych (`PATIENT`, `THERAPIST`, `ADMIN`).
* **Zarządzanie statusem konta:** możliwość natychmiastowej blokady (deaktywacji) profilu naruszającego regulamin wraz z unieważnieniem sesji (JWT blacklist).
* **Procedury RODO:** realizacja prawa do bycia zapomnianym (soft-delete z zachowaniem integralności dokumentacji medycznej).

![Zarządzanie Użytkownikami](screenshots/tc014_admin_users.png)

---

### 1.3. Zbiorczy harmonogram kliniki (`/admin/schedules`)
Wielostanowiskowa koordynacja obłożenia gabinetów:
* **Karty wskaźników operacyjnych:** bieżące podsumowanie liczby wizyt zaplanowanych, zrealizowanych, odwołanych i no-show.
* **Tabela wizyt w klinice:** przejrzysty wykaz rezerwacji pacjentów (np. Kacper Testowy, Marta Wiśniewska) z podziałem na przypisanych terapeutów, daty, godziny oraz statusy.
* **Szybkie filtrowanie:** sortowanie wg specjalisty, dnia i statusu realizacji świadczenia.

![Zbiorczy Grafik Kliniki](screenshots/tc025_admin_schedules.png)

---

### 1.4. Zespół fizjoterapeutów i weryfikacja PWZFz (`/admin/therapists`)
Moduł weryfikacji personelu medycznego kliniki:
* **Kontrola uprawnień zawodowych:** weryfikacja 5-cyfrowego numeru Prawa Wykonywania Zawodu Fizjoterapeuty (KIF).
* **Poziom kwalifikacji i staż:** ewidencja stopnia zawodowego (Licencjat / Magister / Specjalista) oraz lat doświadczenia.
* **Wskaźniki jakościowe:** indywidualna średnia ocen i liczba opinii pacjentów dla każdego specjalisty.

![Zespół Fizjoterapeutów](screenshots/tc026_admin_therapists.png)

---

### 1.5. Moderacja opinii pacjentów (`/admin/reviews`)
Zarządzanie wizerunkiem i standardami komunikacji:
* **Przegląd recenzji:** wgląd w oceny punktowe (skala 1-5), treść komentarzy pacjentów oraz odpowiedzi personelu.
* **Przełącznik widoczności:** natychmiastowe ukrywanie wpisów niecenzuralnych lub naruszających regulamin.
* **Transakcyjna rekalkulacja:** automatyczne przeliczenie średniej ocen fizjoterapeuty po zmianie statusu publikacji.

![Moderacja Opinii](screenshots/tc015_admin_reviews.png)

---

### 1.6. RODO i Prywatność — wnioski o usunięcie konta (`/admin/privacy`)
Zarządzanie wnioskami o realizację prawa do bycia zapomnianym (Art. 17 RODO) oraz rejestrem zgód:
* **Kolejka wniosków o usunięcie konta:** przegląd zgłoszeń pacjentów wraz z datą, powodem rezygnacji oraz statusem realizacji.
* **Anonimizacja z 20-letnią retencją EDM:** zatwierdzenie wniosku nieodwracalnie anonimizuje dane osobowe (PII), unieważnia tokeny sesyjne i blokuje konto, zachowując zanonimizowaną dokumentację medyczną zgodnie z ustawą o prawach pacjenta.
* **Minimalizacja danych:** administrator realizuje procedury RODO bez dostępu do zaszyfrowanej treści medycznej pacjentów.

![RODO i Prywatność Administratora](screenshots/admin_privacy.png)

---

### 1.7. Profil administratora (`/admin/profile`)
Wizytówka konta administratora systemu:
* **Dane personalne i rola:** podgląd tożsamości administratora (`ADMIN`) oraz statusu aktywności konta.
* **Status 2FA i uprawnienia:** weryfikacja aktywnego zabezpieczenia dwuskładnikowego TOTP oraz jawny wykaz zakresu uprawnień operacyjnych w panelu.

![Profil Administratora](screenshots/admin_profile.png)

---

### 1.8. Ustawienia konta i sesji administratora (`/admin/settings`)
Centralne zarządzanie bezpieczeństwem konta i sesją w panelu administracyjnym:
* **Uwierzytelnianie dwuskładnikowe (2FA):** zarządzanie aktywną konfiguracją TOTP (włączanie/wyłączanie z potwierdzeniem kodem).
* **Zmiana hasła i sesja:** bezpieczna zmiana hasła z natychmiastowym unieważnieniem aktywnych tokenów odświeżających oraz dostęp do dokumentów prawnych.

![Ustawienia Administratora](screenshots/admin_settings.png)

---

## 2. Panel Fizjoterapeuty (Web)

Panel kliniczny fizjoterapeuty wspiera codzienną pracę gabinetu: prowadzenie dokumentacji medycznej, diagnostykę bólu, planowanie wizyt oraz zadawanie ćwiczeń domowych.

### 2.1. Pulpit kliniczny fizjoterapeuty (`/`)
Centrum dowodzenia specjalisty po zalogowaniu do systemu:
* **Dzisiejszy harmonogram:** lista najbliższych pacjentów i zaplanowanych godzin przyjęć.
* **Szybkie akcje:** bezpośrednie przejście do karty pacjenta, rozpoczęcia wizyty lub dodania notatki.
* **Podsumowanie aktywności:** liczba prowadzonych epizodów leczenia oraz przypisanych planów rehabilitacji.

![Pulpit Fizjoterapeuty](screenshots/tc005_therapist_dashboard.png)

---

### 2.2. Harmonogram pracy i zarządzanie dostępnością (`/schedule`)
Zarządzanie grafikiem przyjęć w gabinecie:
* **Kalendarz wizyt:** interaktywny kalendarz z podziałem godzinowym i kolorystycznym wyróżnieniem typów terapii i pacjentów.
* **Sloty dostępności:** definiowanie cyklicznych godzin pracy (np. wybrane dni tygodnia) oraz slotów jednorazowych.
* **Zapobieganie kolizjom:** baza PostgreSQL weryfikuje nakładanie się przedziałów czasowych (`ExclusionConstraint` z typem `TSTZRANGE`).

![Harmonogram Fizjoterapeuty](screenshots/tc006_therapist_schedule.png)

---

### 2.3. Baza pacjentów (`/patients`)
Lista podopiecznych objętych opieką fizjoterapeutyczną:
* **Wyszukiwarka pacjentów:** filtrowanie po imieniu, nazwisku i numerze telefonu.
* **Relacje N:M:** obsługa modelu wielogabinetowego: pacjent może być powiązany z kilkoma specjalistami jednocześnie (`PatientTherapistLink`).

![Lista Pacjentów](screenshots/tc007_patients_list.png)

---

### 2.4. Karta pacjenta i zalecenia terapeutyczne (`/patients/:id`)
Elektroniczna Dokumentacja Medyczna (EDM):
* **Epizody leczenia:** grupowanie terapii wg jednostki chorobowej z przypisaniem kodu ICD-10 (np. M75.1).
* **Zalecenia ćwiczeń:** lista aktywnych zestawów rehabilitacyjnych przypisanych pacjentowi wraz z dawkami i terminem realizacji.
* **Szyfrowanie danych wrażliwych (At-Rest):** diagnoza funkcjonalna, wywiad oraz notatki kliniczne są automatycznie szyfrowane w PostgreSQL algorytmem Fernet (AES-128-CBC + HMAC SHA-256).

![Karta Pacjenta](screenshots/tc007_patient_detail_card.png)

---

### 2.5. Interaktywna mapa ciała DiagnosticMapper (`/patients/:id`)
Diagnostyka dolegliwości bólowych i lokalizacja struktur anatomicznych:
* **Model wektorowy sylwetki:** interaktywna mapa człowieka w widoku przednim i tylnym (`front` / `back`).
* **Punktacja skali bólu VAS (0-10):** kolorystyczne oznaczanie intensywności dolegliwości w wybranych partiach mięśniowych i stawowych.
* **Grupowanie struktur:** klasyfikacja dotkniętych tkanek (staw, mięsień, kość, tkanka miękka) oraz charakteru bólu (kłujący, tępy, pulsujący).
* **Notatki z badania:** dokumentacja palpacyjna i funkcjonalna skorelowana z mapą.

![Interaktywna Mapa Ciała](screenshots/tc007_patient_body_mapper.png)

---

### 2.5a. Kompetencje kliniczne, e-ZWM i Recepta na Ruch (`/patients/:id`)
Moduł zleceń klinicznych dostosowany automatycznie do poziomu wykształcenia (PWZFz / u.o.z.f.):
* **Wyroby medyczne (model e-ZWM):** wystawianie zleceń na wyroby medyczne z kodem grupy, stroną ciała, ilością, kodem ICD-10 oraz opcjonalnym 4-cyfrowym kodem odbioru z NFZ.
* **Recepta na Ruch:** generowanie zaleceń aktywności fizycznej z potwierdzeniem gotowości pacjenta.
* **Kierowanie pośrednie i odmowy:** dokumentowanie opinii diagnostycznych oraz odmów wykonania zlecenia lekarskiego.

![Kompetencje Kliniczne i e-ZWM](screenshots/screen_3_3_web_medical_devices.png)

---

### 2.6. Katalog ćwiczeń rehabilitacyjnych z wideo (`/exercises`)
Baza wiedzy i instruktaży multimedialnych:
* **Odtwarzacz instruktażowy wideo:** wbudowany player HTML5 prezentujący prawidłowy wzorzec ruchowy ćwiczenia (np. *Rotacja barków w staniu*).
* **Kategoryzacja i tagi:** podział wg obszaru ciała (barki, kręgosłup, biodra), trudności i celu terapeutycznego.
* **Dawkowanie:** definiowanie serii, powtórzeń i przerw między seriami.

![Katalog Ćwiczeń](screenshots/tc009_exercises_catalog.png)

---

### 2.7. Profil zawodowy fizjoterapeuty (`/profile`)
Wizytówka specjalisty widoczna w systemie rezerwacji pacjentów:
* **Dane formalne:** numer PWZFz, poziom wykształcenia i lata stażu klinicznego.
* **Biogram i certyfikaty:** dynamiczna lista ukończonych kursów i specjalizacji podyplomowych.

![Profil Fizjoterapeuty](screenshots/tc016_therapist_profile.png)

---

## 3. Strefa Pacjenta (Web & Mobile)

PhysioCare oferuje pacjentowi dwa kanały dostępu: portal informacyjny w przeglądarce oraz natywną aplikację mobilną na smartfony z systemem Android (zaprojektowaną zgodnie z Material Design 3 i WCAG 2.2 AA, z polami dotykowymi o minimalnym rozmiarze 48x48 dp oraz kolejką offline z automatyczną synchronizacją po powrocie sieci).

### 3.1. Webowy portal pacjenta (`/patient-portal`)
Dedykowana przestrzeń dla pacjentów logujących się przez przeglądarkę:
* **Pulpit informacyjny:** spersonalizowane powitanie, skrót do zaleceń oraz kontakt z gabinetem.
* **Dystrybucja aplikacji mobilnej:** bezpośredni odnośnik do pobrania najnowszej paczki APK (Expo EAS Distribution) na smartfon pacjenta.

![Webowy Portal Pacjenta](screenshots/tc030_patient_portal_web.png)

---

### 3.2. Aplikacja Mobilna Pacjenta (React Native / Expo)
Aplikacja pacjenta na smartfony (poniżej zestawienie wszystkich ekranów w układzie kompaktowym):

| Widok | Widok |
| :---: | :---: |
| <img src="screenshots/tc010_mobile_home.png" width="240" alt="Pulpit Mobilny Pacjenta" /><br/><br/>**Pulpit główny (`/(tabs)`):** najbliższa wizyta, wskaźnik compliance oraz lista ćwiczeń na dziś z szybkim oznaczaniem wykonania. | <img src="screenshots/tc010_mobile_exercise_video.png" width="240" alt="Odtwarzacz Wideo Mobilny" /><br/><br/>**Instruktaż wideo (`/exercise/:id`):** wideo instruktażowe, dawkowanie, instrukcja wykonania oraz oznaczanie realizacji. |
| <img src="screenshots/tc010_mobile_visits.png" width="240" alt="Wizyty Mobilne" /><br/><br/>**Terminarz wizyt (`/(tabs)/visits`):** zakładki *Nadchodzące* i *Archiwum*, zmiana terminu, wycofanie zgłoszenia oraz wystawianie opinii po wizycie. | <img src="screenshots/tc010_mobile_visit_request.png" width="240" alt="Umawianie Wizyty Mobilne" /><br/><br/>**Umawianie wizyty (`/visit/request`):** wybór specjalisty, usługi z cennika, podgląd godzin dostępności z grafiku oraz wybór terminu. |
| <img src="screenshots/tc010_mobile_documents.png" width="240" alt="Dokumentacja Medyczna Mobilna" /><br/><br/>**Dokumentacja medyczna (`/(tabs)/documents`):** historia epizodów leczenia, zestawienie ćwiczeń, *Recepta na Ruch*, wyroby e-ZWM oraz pliki PDF. | <img src="screenshots/tc010_mobile_therapists.png" width="240" alt="Zespół Fizjoterapeutów Mobilny" /><br/><br/>**Zespół fizjoterapeutów (`/(tabs)/therapists`):** lista powiązanych terapeutów (N:M), wyszukiwarka kliniki, dodawanie i odpinanie specjalistów. |
| <img src="screenshots/tc010_mobile_profile.png" width="240" alt="Profil Pacjenta Mobilny" /><br/><br/>**Profil pacjenta (`/(tabs)/profile`):** edycja danych kontaktowych, PESEL oraz awatara pacjenta. | <img src="screenshots/tc010_mobile_settings.png" width="240" alt="Ustawienia i RODO Mobilne" /><br/><br/>**Ustawienia i RODO (`/(tabs)/settings`):** preferencje powiadomień push, zgody RODO, eksport danych (Art. 15 RODO), zmiana hasła i wniosek o usunięcie konta. |

---

## 4. Bezpieczeństwo, Uwierzytelnianie i RODO

System został zaprojektowany z zachowaniem zasad Privacy by Design oraz rygorystycznych wymogów prawa medycznego.

### 4.1. Uwierzytelnianie i Role-Based Access Control (`/login`)
Bezpieczny punkt wejścia do aplikacji:
* **Uwierzytelnianie:** logowanie e-mail/hasło lub Google Sign-In z tokenami JWT (access token 15 min, refresh token 7 dni) przekazywanymi w ciasteczkach `HttpOnly`.
* **Rozdział uprawnień (RBAC):** automatyczne przekierowanie do dedykowanego panelu w zależności od roli (`ADMIN`, `THERAPIST`, `PATIENT`).

![Formularz Logowania](screenshots/tc001_login_web.png)

---

### 4.2. Rejestracja personelu z walidacją PWZFz (`/register`)
Formularz zakładania konta fizjoterapeuty:
* **Walidacja zawodowa:** weryfikacja poprawności formatu numeru PWZFz przed rejestracją.
* **Oświadczenie prawne:** obligatoryjna klauzula potwierdzająca prawo wykonywania zawodu.

![Formularz Rejestracji](screenshots/tc004_register_web.png)

---

### 4.2a. Weryfikacja adresu e-mail (`/verify-email`)
Potwierdzanie własności adresu e-mail po rejestracji konta:
* **Jednorazowy kod weryfikacyjny:** weryfikacja 6-cyfrowego kodu przesłanego na adres e-mail użytkownika z limitem prób i czasem wygaśnięcia.
* **Ponowne wysłanie kodu:** możliwość bezpiecznego wygenerowania nowego kodu z ochroną przed nadużyciami (throttling).

![Weryfikacja E-mail](screenshots/verify_email_web.png)

---

### 4.2b. Resetowanie hasła (`/password-reset`, `/reset`)
Bezpieczna procedura odzyskiwania dostępu do konta:
* **Żądanie kodu resetującego:** formularz inicjujący wysyłkę jednorazowego tokenu/kodu resetu hasła (chroniony mechanizmem reCAPTCHA oraz limitowaniem żądań).
* **Ustawienie nowego hasła:** walidacja polityki siły hasła oraz unieważnienie dotychczasowych tokenów sesyjnych po zmianie.

![Resetowanie Hasła](screenshots/password_reset_web.png)

---

### 4.3. Klauzula RODO i ochrona danych szczególnych kategorii (`/privacy`)
Ochrona prywatności pacjentów:
* **Zgody Art. 9 RODO:** jednoznaczna podstawa prawna na przetwarzanie danych o stanie zdrowia.
* **Zasada minimalizacji danych:** administratorzy systemu nie mają wglądu w zaszyfrowaną treść medyczną pacjentów.
* **Polityka retencji i anonimizacji:** wsparcie dla prawa do bycia zapomnianym z zachowaniem wymogów ustawowych przechowywania dokumentacji medycznej.

![Polityka Prywatności i RODO](screenshots/tc003_privacy_web.png)

---

### 4.3a. Polityka cookies (`/cookies`)
Przejrzysta informacja o wykorzystywanych plikach cookies i pamięci lokalnej:
* **Techniczne ciasteczka sesyjne:** opis niezbędnych ciasteczek `HttpOnly` / `SameSite` oraz tokenów CSRF i uwierzytelniających.
* **Brak śledzenia reklamowego:** deklaracja niewykorzystywania ciasteczek marketingowych i profilujących.

![Polityka Cookies](screenshots/cookies_web.png)

---

### 4.3b. Informacja o usuwaniu konta (`/account-deletion`)
Publiczna strona informacyjna i instrukcja realizacji prawa do usunięcia konta (wymagana m.in. przez Google Play):
* **Ścieżka w aplikacji i poza aplikacją:** instrukcja złożenia wniosku w module prywatności aplikacji mobilnej oraz alternatywnego zgłoszenia.
* **Zakres anonimizacji i retencji:** jasne wyjaśnienie, które dane są bezpowrotnie usuwane/anonimizowane, a które podlegają ustawowej retencji EDM.

![Usuwanie Konta](screenshots/account_deletion_web.png)

---

### 4.4. Obligatoryjne Uwierzytelnianie Dwuskładnikowe (2FA/TOTP) i Onboarding
Zgodnie z wytycznymi RODO, standardami ochrony danych medycznych oraz polityką zerowego zaufania (Zero Trust):
* **Wymuszenie 2FA dla personelu:** każde konto o roli `THERAPIST` lub `ADMIN` ma obowiązkowo egzekwowaną aktywację uwierzytelniania dwuskładnikowego (TOTP) przed uzyskaniem dostępu do kartotek pacjentów.
* **Nieodrzucalny modal onboardingowy (`MFAEnforcementModal`):** po pierwszej rejestracji lub zalogowaniu bez skonfigurowanego 2FA, system blokuje interakcję z widokami aplikacji i natychmiast wyświetla proces konfiguracji TOTP (kod QR do aplikacji Google Authenticator / Microsoft Authenticator / 1Password oraz klucz tekstowy do wprowadzenia ręcznego).
* **Jednorazowe kody zapasowe:** po zatwierdzeniu 6-cyfrowego kodu TOTP użytkownik otrzymuje wygenerowaną pulę 10 jednorazowych kodów ratunkowych umożliwiających odzyskanie dostępu do konta w przypadku utraty urządzenia mobilnego.
* **Ochrona przed blokadą konta (Anti-Lockout):** obligatoryjny onboarding eliminuje ryzyko sytuacji, w której personel opuściłby system bez 2FA i został zablokowany przy kolejnej próbie logowania. Pacjenci korzystający z aplikacji mobilnej nie podlegają blokadzie modalem webowym.

![Konfiguracja 2FA TOTP](screenshots/tc031_therapist_mfa_settings.png)
