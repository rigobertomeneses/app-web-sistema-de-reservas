# Flows

How the pieces of [architecture.md](architecture.md) work together in the flows that matter. Names in `code`
are files or functions in `src/`. The API side of each call is documented in the starter's
[`docs/api.md`](https://github.com/rigobertomeneses/saas-multitenant-starter/blob/main/docs/api.md).

## 1. Startup: native splash → animated splash → first screen

```mermaid
sequenceDiagram
    participant OS as Android / iOS
    participant L as app/_layout.tsx
    participant S as Redux store
    participant AS as AsyncStorage
    participant K as Keychain (SecureStore)
    OS->>OS: native splash (expo-splash-screen, #0F5C4D + logo)
    OS->>L: JavaScript loaded
    L->>L: SplashScreen.preventAutoHideAsync() (module scope)
    L->>OS: on layout: SplashScreen.hideAsync()
    L->>L: AnimatedSplash on top, same logo in the same place
    L->>S: dispatch bootstrap()
    S->>AS: loadPersisted() → preferences + {tenant, user, business}
    S->>K: tokenStorage.load()
    alt token and profile present
        S->>S: preferencesRestored, signedIn
    else anything missing
        S->>K: clear()
        S->>S: preferencesRestored, signedOut
    end
    L->>L: fonts loaded and status ≠ restoring → AnimatedSplash fades out
    L->>L: Stack.Protected shows (tabs) or login
```

- No network call at startup: the persisted profile is enough to draw Home, and the first query revalidates it. If the
  token was revoked meanwhile, that query answers 401 and flow 5 signs out.
- The splash stays up until **both** the session and the fonts are ready, so no screen renders with the system font or
  flashes the sign-in form before Home.

## 2. Sign-in

```mermaid
sequenceDiagram
    participant U as Customer
    participant F as login.tsx
    participant T as startSession (authThunks)
    participant C as client.ts (axios)
    participant API
    U->>F: business, email, password
    F->>T: dispatch startSession({path: '/auth/login', tenant, body})
    T->>C: POST /auth/login with X-Tenant = slug (lowercased, trimmed)
    C->>API: request interceptor adds Accept-Language
    API-->>C: 200 {token, user, business}
    T->>T: tokenStorage.save(token)
    alt role is owner or staff
        T->>C: POST /auth/logout (revoke)
        T->>T: tokenStorage.clear()
        T-->>F: ApiError 403 team_uses_panel
    else customer
        T->>T: lastBusinessChanged(slug), signedIn({tenant, user, business})
        Note over T: listener → AsyncStorage (no token)
    end
    F->>F: Stack.Protected switches to (tabs)
```

Errors keep the form filled in and show the message for the error `code` (`tenant_not_found`, `team_uses_panel`,
wrong credentials and other validation errors under each field). Register follows the same path with `/auth/register`.

## 3. Booking a time

```mermaid
sequenceDiagram
    participant U as Customer
    participant B as book/[serviceId].tsx
    participant Q as TanStack Query
    participant API
    B->>B: can('bookings.create')? otherwise Redirect to Home
    B->>Q: services, staff of the service
    U->>B: professional (or "any"), day chip or calendar sheet (from tomorrow, ≤ 60 days)
    B->>Q: GET /availability?staff_id&date (business day)
    Q-->>B: busy intervals → busy slots struck through and disabled
    U->>B: time → footer shows summary and price
    U->>B: Confirmar reserva
    B->>API: POST /bookings {service_id, staff_id, starts_at (UTC)}
    alt 201
        B->>Q: invalidate ['bookings'] and availability
        B->>B: router.replace('/booked/:id')
    else 409 slot_unavailable
        B->>Q: refetch availability, keep the choices, show the message
    end
```

Times are shown and picked in `session.business.timezone` and sent as UTC instants (`lib/format.ts`). The struck-through
slots are a hint; the 409 is the guarantee ([ADR 0004](decisions/0004-availability-hint-in-business-timezone.md)).

## 4. Cancelling

1. `bookings/[id].tsx` shows the booking; **Cancelar** opens a bottom sheet (`Sheet`).
2. The sheet compares the start time with `business.cancellation_cutoff_hours` and says whether it will count as a
   **late cancellation** before the customer confirms.
3. `POST /bookings/:id/cancel`; on success the bookings queries are invalidated and the screen shows the new status. A booking that already started or was cancelled does not show the button.

## 5. Session expired or token from another business

```mermaid
sequenceDiagram
    participant Any as any query or mutation
    participant C as response interceptor
    participant K as Keychain
    participant S as Redux store
    participant L as _layout.tsx
    Any->>C: API answers 401, or 403 tenant_mismatch
    C->>K: tokenStorage.clear()
    C->>S: dispatch signedOut()
    Note over S: listener → AsyncStorage keeps preferences, drops the profile
    S->>L: status = signedOut
    L->>L: queryClient.clear(), Stack.Protected shows login (business prefilled)
    C-->>Any: rejects with ApiError (code from the API)
```

Signing out from Profile first removes the device's push token (`DELETE /push-tokens`, if there is one), then runs the
same steps after `POST /auth/logout`, so both paths leave the device in the same state: no token, no cached server
data, the language, the theme and the last business kept.

## 6. Book from the center tab

1. The tab bar has five entries built from `navigation/menu.ts`; the middle one has `variant: 'action'` and needs
   `bookings.create`. Its `tabBarButton` is `BookTabButton`: a raised circle instead of a normal tab.
2. Tapping it opens `ServicePicker`, a bottom sheet with the business's services (loading and error states included);
   it never navigates to the placeholder route `(tabs)/new`.
3. Picking a service closes the sheet and pushes `/book/:serviceId`, which continues as in flow 3.

## 7. In-app notices

```mermaid
sequenceDiagram
    participant API
    participant Q as TanStack Query
    participant T as (tabs)/_layout.tsx
    participant N as (tabs)/notifications.tsx
    participant U as Customer
    Q->>API: GET /notifications (every 60 s while signed in)
    API-->>Q: page of notices + meta.unread
    Q-->>T: tab badge = unread (9+ above nine)
    U->>N: opens Avisos
    N->>N: groupNotices(): today, yesterday, then the date, in the business's timezone
    U->>N: taps a notice
    N->>API: POST /notifications/:id/read
    N->>N: router.push('/bookings/:id')
    U->>N: Marcar todo como leído
    N->>API: POST /notifications/read-all
    N->>Q: invalidate ['notices'] → badge disappears
```

The API writes a notice when the business confirms, moves or cancels a booking, when the team books for the customer,
the day before a visit (`bookings:remind`) and when the customer cancels; texts come in the user's language. Each type
respects the user's preferences (flow 9).

## 8. Push notifications

1. On mount, `_layout.tsx` calls `configurePush()` (`lib/push.ts`): it loads `expo-notifications` only when the app is
   not running in Expo Go and `extra.eas.projectId` exists, sets the foreground handler and the Android channel
   `default`.
2. In Notificaciones y apariencia the customer turns **push** on: `enablePush(locale)` asks for permission, gets the Expo
   push token and sends it with `POST /push-tokens {token, platform, locale}`. The token is saved in Redux
   (`preferences.pushToken`) so the app can remove it later. If the permission is denied, the screen explains how to
   allow it in the system settings; in Expo Go the switch is disabled with a note.
3. The API sends each notice whose `push` channel is on through Expo's push service, in the device's language, with
   `{kind, booking_id}` as data. Tokens Expo reports as `DeviceNotRegistered` are deleted.
4. Tapping a push opens the app at `/bookings/:id` (or the inbox) through `onPushOpened`.
5. Turning push off or signing out calls `DELETE /push-tokens` and clears the stored token.

## 9. Notification and appearance settings

1. `settings.tsx` (from the sliders button in Avisos or the row in Perfil) loads `GET /notification-preferences`: four
   types (confirmations, reminders, changes, news), each with `push` and `in_app`.
2. Each chip is a switch: `PUT /notification-preferences` with the new value. The query cache is updated first and
   rolled back if the API fails, with a message.
3. **Apariencia** offers Sistema, Claro and Oscuro. The choice is `preferences.theme` in Redux, persisted to
   AsyncStorage; `useScheme()` resolves it against the system scheme and `useColors()` returns the palette, so every
   screen restyles at once (`makeStyles()` keeps one StyleSheet per scheme).
