# Polityka plików cookies i technologii w urządzeniu końcowym - PhysioCare

**Wersja:** 1.1  
**Data aktualizacji:** 15 grudnia 2026 r.  
**Powiązana z:** [Polityką prywatności](./polityka-prywatnosci.md)

## 1. Cel i podstawa prawna

Niniejsza Polityka opisuje zasady zapisywania informacji oraz uzyskiwania dostępu do danych w urządzeniu końcowym użytkownika (przeglądarka internetowa oraz aplikacja mobilna) w systemie PhysioCare, zgodnie z:

- **art. 399 oraz art. 400 ustawy z dnia 12 lipca 2024 r. - Prawo komunikacji elektronicznej (PKE)** (Dz.U. 2024 poz. 1221, obowiązującej od 10 listopada 2024 r.),
- przepisami **RODO** (art. 4 pkt 11 oraz art. 7 RODO) w zakresie warunków wyrażania zgody na podstawie odesłania z art. 400 PKE,
- wytycznymi **EROD 05/2020** dotyczącymi zgody oraz **EDPB 03/2022** dotyczącymi zakazu zwodniczych wzorców interfejsu (dark patterns).

## 2. Podział technologii przechowywania danych

### 2.1. Technologie niezbędne (wyjątek z art. 399 ust. 3 PKE)

Zgodnie z art. 399 ust. 3 pkt 2 PKE uprzednia zgoda nie jest wymagana, jeżeli zapis lub dostęp do informacji w urządzeniu końcowym jest konieczny do dostarczenia usługi świadczonej drogą elektroniczną wyraźnie zażądanej przez użytkownika lub do transmisji komunikatu elektronicznego:

| Nazwa / mechanizm | Środowisko | Cel | Czas przechowywania |
|-------------------|------------|-----|---------------------|
| `access_token` | Web (cookie `HttpOnly`) | Uwierzytelnienie bieżącej sesji zalogowanego użytkownika (JWT) | krótkotrwały (domyślnie 15 min) |
| `refresh_token` | Web (cookie `HttpOnly`) | Bezpieczne odświeżanie sesji z rotacją tokenów | do 7 dni (konfigurowalne), unieważniane przy wylogowaniu |
| Tokeny sesji w `Expo SecureStore` | Mobile (Android Keystore) | Szyfrowane przechowywanie tokenów JWT na urządzeniu mobilnym | do wylogowania lub wygaśnięcia |
| Kolejka offline ćwiczeń (`AsyncStorage` / `SecureStore`) | Mobile | Buforowanie planu ćwiczeń i odznaczeń wykonania przy braku sieci | do synchronizacji z serwerem lub wylogowania |
| Token powiadomień `Expo Push` | Mobile | Dostarczanie powiadomień o wizytach i ćwiczeniach (wyłącznie po zgodzie systemowej) | do wycofania zgody systemowej lub wylogowania |

Cookies sesyjne są ustawiane z flagą `HttpOnly` (blokującą odczyt przez skrypty JavaScript), a także `SameSite` (`Lax` w trybie lokalnym lub `None` z wymuszonym `Secure` w konfiguracji cross-origin HTTPS).

### 2.2. Technologie analityczne, reklamowe i śledzące

**Obecnie nieużywane.** PhysioCare nie instaluje plików cookies analitycznych, reklamowych ani zewnętrznych SDK profilujących.

W przypadku ich ewentualnego wdrożenia w przyszłości:

1. domyślnie pozostaną wyłączone (privacy by default),
2. baner zgód zapewni równorzędne przyciski wyboru bez cookie walls i dark patterns,
3. zgoda będzie rozdzielona na konkretne cele,
4. zewnętrzne skrypty zostaną uruchomione wyłącznie po wyraźnej zgodzie opt-in,
5. wycofanie zgody będzie dostępne bezpośrednio w ustawieniach konta.

## 3. Zarządzanie ustawieniami

- **Aplikacja webowa:** wylogowanie usuwa ciasteczka sesyjne i unieważnia token odświeżający po stronie serwera. Użytkownik może też zarządzać plikami cookies w ustawieniach swojej przeglądarki internetowej (ograniczenie cookies niezbędnych może uniemożliwić logowanie do panelu).
- **Aplikacja mobilna:** wylogowanie czyści tokeny sesyjne z `SecureStore` oraz wyrejestrowuje token powiadomień Push.
- **Zgody opcjonalne RODO** (marketing, badania): zarządzane niezależnie w ustawieniach prywatności aplikacji mobilnej.

## 4. Więcej informacji

Szczegółowe informacje o przetwarzaniu danych osobowych i prawach użytkownika znajdują się w [Polityce prywatności](./polityka-prywatnosci.md).
