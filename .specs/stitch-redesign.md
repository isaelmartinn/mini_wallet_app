# Stitch redesign (visual and layout, light theme)

Status: Completed. Deviations: fonts are linked directly in the iOS project and in Android assets, without `react-native.config.js` (no asset linker is installed and adding one needs approval); unused tokens (`secondary`, `secondaryContainer`, `surface`, `surfaceContainerHigh`, `headlineLg`) were removed; a `tonal` button variant was added for the contacts button; the Amount screen uses the native cursor instead of a decorative bar; the stack back button keeps the platform chevron; the focused input uses the primary border color without an extra 1px ring. Visual checks on simulators and E2E are still manual.

Goal: restyle the app to the Stitch design "Rediseño App Wallet Móvil" (project `1398988393126383829`, 12 screens). Colors, typography, radii, spacing, icons and the layout of each screen move to the Stitch design. Business rules, flows, validations, random outcomes, timeouts and `testID`s do not change.

## References

- Stitch project `1398988393126383829`. Source of truth for the visual design. Stitch returns no screenshots for these screens, so the reference is the screen HTML (Tailwind tokens and component markup).
- `.devin/rules/presentation-state.md` (no inline styles, theme tokens only, 44x44 touch targets, FlatList for lists)
- `.devin/rules/code-style.md` (`StyleSheet.create()` in `.styles.ts`, no hardcoded design values)
- `.devin/rules/testing.md` (components tested for rendered states and callbacks)
- `.devin/rules/dependencies.md` (no new packages: `lucide-react-native` is already installed)
- `.devin/rules/error-handling.md` (messages stay centralized in `messages/` files)
- `src/shared/presentation/theme/Theme.ts` (current tokens, to replace)
- `src/shared/presentation/components/{Button,Input,Skeleton}/`
- `src/core/navigation/AppStack/AppStack.tsx` and `src/core/navigation/CustomDrawerContent/`
- `src/contexts/authentication/presentation/screens/LoginScreen/`
- `src/contexts/wallet/presentation/screens/HomeScreen/` (BalanceCard, TransactionList, TransactionItem)
- `src/contexts/transactions/presentation/screens/` (AmountScreen, RecipientScreen, SummaryScreen, ResultScreen, TimeoutScreen)
- `src/contexts/contacts/presentation/components/ContactPicker/`

## Decisions already taken

- Scope: visual and layout. Elements inside each screen move to match Stitch.
- Theme: light only. Dark tokens are not implemented.
- Fonts: bundled `.ttf` files, no npm package.
- Icons: `lucide-react-native`, mapped from the Stitch Material Symbols.
- Copy: every text that a Stitch screen shows uses the Stitch copy (see Copy below).
- Timeout: the timeout screen follows the Stitch "Tiempo Agotado" result (same title, message and buttons as the other result errors).

## Scope

**In scope:**

- Theme tokens, fonts and icon mapping.
- Restyle of the shared components (Button, Input, Skeleton).
- Restyle and layout of the 12 Stitch screens, listed below.
- Stack header and drawer width.

**Out of scope:**

- Dark mode.
- Business rules, use cases, validations, the transaction flow and the random outcome.
- Inactivity timeout behavior.
- Mock data and its format.
- `testID`s (kept, because tests and `e2e/` use them).
- New features that Stitch does not show.

## Screen mapping

| Stitch screen | App screen or component |
| --- | --- |
| Bienvenido (Login) | `LoginScreen` |
| Mi Billetera | `HomeScreen`, `BalanceCard`, `TransactionList`, `TransactionItem` |
| Mi Billetera (Error de carga) | `BalanceCard` error state, `TransactionList` `ErrorState` |
| Menú de Perfil | `CustomDrawerContent` |
| Enviar Dinero — Monto | `AmountScreen` |
| Enviar Dinero — Destinatario | `RecipientScreen`, `ContactPicker` |
| Confirmar Transacción | `SummaryScreen` |
| Resultado — Transacción Exitosa | `ResultScreen` with `TransactionSuccess` |
| Resultado — Saldo Insuficiente | `TransactionError` (insufficient funds) |
| Resultado — Error de Conexión | `TransactionError` (network) |
| Resultado — Tiempo Agotado | `TimeoutScreen` |
| Resultado — Error Inesperado | `TransactionError` (unknown) |

## Design tokens (light)

| Role | Value | Role | Value |
| --- | --- | --- | --- |
| primary | `#004349` | onPrimary | `#FFFFFF` |
| primaryContainer | `#0F5C63` | secondary | `#AB3425` |
| success | `#0D6832` | successContainer | `#D8F5E3` |
| warning | `#8F4F00` | warningContainer | `#FFE8CC` |
| error | `#BA1A1A` | errorContainer | `#FFDAD6` |
| background, surface | `#F2F6F4` | surfaceContainerLowest | `#FFFFFF` |
| surfaceContainerLow | `#E9F0ED` | surfaceContainer | `#E1E9E6` |
| onSurface | `#191C1D` | onSurfaceVariant | `#3F484A` |
| outline | `#6F797A` | outlineVariant | `#C8D3D0` |

Typography:

| Style | Font | Weight | Size / line height | Letter spacing |
| --- | --- | --- | --- | --- |
| displayLgMobile | Instrument Sans | 700 | 32 / 38 | -0.75 |
| headlineLg | Instrument Sans | 700 | 28 / 34 | -0.5 |
| headlineMd | Instrument Sans | 600 | 22 / 28 | -0.25 |
| titleMd | Instrument Sans | 600 | 18 / 24 | -0.1 |
| bodyLg | Manrope | 500 | 16 / 24 | 0 |
| bodyMd | Manrope | 500 | 14 / 20 | 0 |
| labelLg | Manrope | 600 | 15 / 20 | 0.1 |
| labelSm | Manrope | 600 | 12 / 16 | 0.2 |
| monoSm | Red Hat Mono | 500 | 12 / 18 | 0 |

Spacing: xs 4, sm 8, md 16, lg 24, xl 32, section 40. Page margin is 24.
Radius: sm 8, md 12, lg 16, xl 20, full.

Icons (Material Symbols in Stitch, Lucide in the app; check the exact export names against the installed `lucide-react-native`):

| Stitch | Lucide |
| --- | --- |
| account_balance_wallet | Wallet |
| mail | Mail |
| arrow_back | ArrowLeft |
| menu | Menu (already used) |
| send | Send (already used) |
| south_west | ArrowDownLeft |
| north_east | ArrowUpRight |
| contacts | Contact |
| check_circle | CircleCheck |
| error | CircleAlert |
| cancel | CircleX |
| wifi_off | WifiOff (already used) |
| schedule | Clock (already used) |
| warning | TriangleAlert |
| refresh | RefreshCw |
| person, logout | User, LogOut (already used) |

## Copy (Stitch)

Texts below replace the current ones on the matching screens. Validation messages that Stitch does not show (for example "Ingresa un monto válido") keep their current wording.

| Screen | Stitch copy |
| --- | --- |
| Login | "Bienvenido"; "Ingresa tu email o teléfono para continuar"; label "Email o Teléfono"; placeholder `ejemplo@email.com` o `+523314530322`; button "Iniciar Sesión" |
| Home | "Mi Billetera"; "Hola, {name}"; "Saldo disponible"; "Enviar dinero"; "Movimientos recientes"; "No pudimos cargar tu saldo"; "Reintentar"; "Error al cargar transacciones"; "No pudimos cargar tus movimientos" |
| Drawer | "Cerrar Sesión" |
| Amount | title "¿Cuánto quieres enviar?"; "Saldo disponible"; button "Continuar" |
| Recipient | title "¿A quién le envías?"; "Ingresa los datos del destinatario"; "Seleccionar de contactos"; "Nombre completo"; "Número de teléfono"; button "Continuar" |
| Summary | "Resumen de transacción"; "Revisa los detalles antes de confirmar"; "Destinatario", "Nombre", "Cuenta"; "Detalles del pago", "Monto", "Comisión", "Total a enviar"; button "Confirmar transacción" |
| Success | "¡Transacción exitosa!"; "Tu dinero ha sido enviado correctamente"; "ID de transacción"; "Destinatario"; "Monto enviado"; "Volver al inicio"; "Nueva transacción" |
| Insufficient funds | "Transacción fallida"; "No tienes saldo suficiente para completar esta transacción"; "Volver al inicio" |
| Network error | "Transacción fallida"; "Error de conexión. Por favor, intenta nuevamente"; "Reintentar"; "Volver al inicio" |
| Timeout | "Transacción fallida"; "La transacción tardó demasiado. Intenta de nuevo"; "Reintentar"; "Volver al inicio" |
| Unknown error | "Transacción fallida"; "Ocurrió un error inesperado. Por favor, intenta más tarde"; "Volver al inicio" |

The processing label "Reintentando..." shown while a retry runs is a loading state, not a Stitch screen. It stays.

## Plan

### 1) Tokens and fonts

- `src/shared/presentation/theme/Theme.ts` (modify, shared/presentation): replace colors, radii, spacing and typography with the tables above. Rename keys to the Stitch roles. Remove `shadows` if nothing uses it after step 8, because Stitch separates surfaces with borders.
- `react-native.config.js` (create, root): register the font assets.
- `src/shared/presentation/theme/fonts/` (create): Instrument Sans 600 and 700, Manrope 500 and 600, Red Hat Mono 500, downloaded from Google Fonts (OFL license). Keep the license file next to them.
- `ios/MiniWalletApp/Info.plist` (modify): `UIAppFonts` entries for each file.
- `android/app/src/main/assets/fonts/` (create): the same files, so Android can load them by family name. Follow the React Native asset guide of the installed version.
- Tests: none for tokens. Existing tests must still pass. `yarn typecheck` finds every usage of an old token name. Steps 2 to 8 fix them.

### 2) Shared components

- `src/shared/presentation/components/Button/` (modify): variants `primary` (primary background, onPrimary text), `secondary` (surfaceContainerLowest background, outlineVariant border, primary text) and `outline`. Radius md, vertical padding 16, labelLg text. Minimum height 44. Disabled state at 50% opacity, not pressable.
- `src/shared/presentation/components/Input/` (modify): label with labelSm, surfaceContainerLowest background, outlineVariant border, primary border and 1px ring on focus, optional leading icon slot. Keep an accessible label.
- `src/shared/presentation/components/Skeleton/` (modify): surfaceContainer color, radius md.
- Tests: update `Button.test.tsx`, `Input.test.tsx` and `Skeleton.test.tsx` for the variant names. Add cases: disabled button does not call `onPress`; the input exposes its label as accessibility label.

### 3) Login

- `src/contexts/authentication/presentation/screens/LoginScreen/LoginScreen.tsx` and `.styles.ts` (modify): 48px icon tile in primaryContainer with Wallet icon, title "Bienvenido" in displayLgMobile, subtitle in bodyLg, input labelled "Email o Teléfono" with Mail icon, primary button "Iniciar Sesión". Keep the existing `testID`s and validation messages.
- Tests: `LoginScreen.test.tsx` updates text queries only where the copy changes (see open questions). Behavior assertions stay.

### 4) Home

- `src/contexts/wallet/presentation/screens/HomeScreen/HomeScreen.tsx` and `.styles.ts` (modify): header title in headlineMd. Menu button is a 40px visual circle with `hitSlop` to reach 44px.
- `.../HomeScreen/components/BalanceCard/` (modify): card in primaryContainer, radius lg, padding 24. Greeting in bodyMd, "Saldo disponible" in labelSm, balance in displayLgMobile with tabular numerals. "Enviar dinero" becomes a secondary-style button with Send icon. Balance error inline: "No pudimos cargar tu saldo" and a small Reintentar button.
- `.../HomeScreen/components/TransactionList/` (modify): section header "Movimientos recientes" in titleMd above the list. The list stays a `FlatList` with keys from the transaction `id`.
- `.../TransactionItem/` (modify): 40px circle icon with ArrowDownLeft for `type === 'in'` and ArrowUpRight for `type === 'out'`. Amount in success color for `in`, onSurface for `out`. Description in bodyMd, date in labelSm onSurfaceVariant.
- `.../TransactionList/components/ErrorState/` (modify): warning icon, message "Error al cargar transacciones", secondary Reintentar. `EmptyState` and `TransactionListSkeleton` restyled with tokens only.
- Tests: `TransactionItem.test.tsx` covers the icon and color for `in` and `out`. Add or update `ErrorState` and `EmptyState` tests for their rendered states and the retry callback. `HomeScreen` tests keep their assertions.

### 5) Profile drawer

- `src/core/navigation/CustomDrawerContent/CustomDrawerContent.tsx` and `.styles.ts` (modify): 80px avatar circle with a primary border, name in titleMd, email and phone in bodyMd, divider in outlineVariant, logout button at the bottom.
- `src/core/navigation/AppStack/AppStack.tsx` (modify): `drawerStyle` width 312px, with a maximum of 82% of the screen width.
- Tests: create `CustomDrawerContent.test.tsx`. It renders the user name, email and phone, and calls logout when the logout button is pressed. It uses the mocked `useLogout` hook.

### 6) Send money flow

- `src/core/navigation/AppStack/AppStack.tsx` (modify): stack header with surface background, outlineVariant bottom border, titleMd title and an ArrowLeft back icon.
- `src/contexts/transactions/presentation/screens/AmountScreen/` (modify): title "¿Cuánto quieres enviar?" in headlineMd. "Saldo disponible" label above the balance. The amount sits in a surfaceContainerLowest card with an outlineVariant border, the `$` prefix, the amount in displayLgMobile and a 4px primary cursor bar. The error uses the error color. Continue button disabled as today. Validation and `setAmount` unchanged.
- `.../RecipientScreen/` (modify): title "¿A quién le envías?" in headlineMd. The "Seleccionar de contactos" primary-container button goes above the manual form, as in Stitch. The manual form has "Nombre completo" and "Número de teléfono" fields. The contact picker and the manual fallback behavior do not change.
- `src/contexts/contacts/presentation/components/ContactPicker/` and its sub-components (modify): tokens only, no layout or behavior change. Existing `ContactPicker.integration.test.tsx` must pass without changes to its assertions.
- `.../SummaryScreen/` (modify): two cards with the same surface style. "Destinatario" with Nombre and Cuenta. "Detalles del pago" with Monto, Comisión and "Total a enviar" in titleMd. Primary button "Confirmar transacción".
- Tests: update `AmountScreen.test.tsx`, `RecipientScreen.test.tsx` and `SummaryScreen.test.tsx` only where the copy or the structure changes. Behavior assertions stay. The integration tests (`*.integration.test.tsx`) pass unchanged in their behavior assertions.

### 7) Result screens

- `.../ResultScreen/components/TransactionSuccess/` (modify): 64px circle in successContainer with the CircleCheck icon, title "¡Transacción exitosa!" in headlineMd, subtitle in bodyMd. Card with "ID de transacción" (monoSm, break-all), "Destinatario" and "Monto enviado" (titleMd, primary). Primary "Volver al inicio" and secondary "Nueva transacción".
- `.../ResultScreen/components/TransactionError/` (modify): 64px circle with the icon for each type (insufficient, network, timeout, unknown) and the matching container color. Title "Transacción fallida" and the message from `transactionMessages`. Actions: network and timeout show "Reintentar" (primary) and "Volver al inicio" (secondary). Insufficient funds and unknown show only "Volver al inicio". This matches the current `canRetry` rule.
- `.../TimeoutScreen/` (modify): follows the Stitch "Tiempo Agotado" result. Title "Transacción fallida", message and buttons from the Copy table ("Reintentar" and "Volver al inicio"), same visual pattern as `TransactionError` with the schedule icon in warningContainer. "Reintentar" keeps the current navigation back to Amount, and "Volver al inicio" keeps its reset to Home.
- Tests: `TransactionError.test.tsx` covers each error type: its icon, and which buttons appear. Each button calls its callback. `TransactionSuccess.test.tsx` covers the transaction id, recipient and amount rendered. `TimeoutScreen.test.tsx` updates only the copy where it changes.

### 8) Cleanup and checks

- Remove any `Theme` key that no file uses (for example `shadows` and the old `h1` to `caption` typography keys).
- Check that no `.styles.ts` or component still uses an old token name, and that no inline `style={{...}}` was added.

## Verification

- `yarn lint`
- `yarn test` (runs unit, integration and the BDD scenarios through `posttest`)
- `yarn format:check`
- `yarn typecheck`
- Search check: no hex color literal under `src/` outside `Theme.ts`. Use the grep tool with pattern `#[0-9A-Fa-f]{6}\b`, excluding `src/shared/presentation/theme/Theme.ts`, and expect no matches.

Manual checks:

- [ ] iOS simulator: Login, Home, Home with balance error, drawer, Amount, Recipient, Summary and the four result screens look like their Stitch screens.
- [ ] Android emulator: the same screens. Fonts Instrument Sans, Manrope and Red Hat Mono load on both platforms.
- [ ] Before the PR: `yarn e2e:ios` and `yarn e2e:android` pass with the seeded contact (`AGENTS.md`).

## Acceptance criteria

- [x] `Theme.ts` matches the light tokens, typography, radii and spacing in this spec (see deviations for removed unused tokens).
- [x] Instrument Sans, Manrope and Red Hat Mono are registered and used. No styled text falls back to the system font, except the emoji icons.
- [x] No hex color outside `Theme.ts`. No inline styles in components.
- [ ] Each of the 12 Stitch screens has its app screen with the same elements and order described in the plan. (Visual check pending.)
- [x] Result errors show the actions listed in step 7 for each type.
- [ ] Every interactive element is at least 44x44. Visual sizes below 44 use `hitSlop`. (Buttons, drawer logout and the menu button are covered. Contact items are not measured.)
- [x] Every `testID` used by tests or `e2e/` still exists.
- [x] No change to business rules, use cases, validation logic, the random outcome or the timeout behavior.
- [x] No new entry in `package.json` dependencies. `yarn.lock` unchanged.
- [x] `yarn lint`, `yarn test`, `yarn format:check` and `yarn typecheck` pass.
- [ ] Every text on a Stitch screen matches the Copy table. The "Reintentando..." loading label is the only exception. (Applied in the code, not reviewed screen by screen.)

## Risks

- **Font loading differs between iOS and Android.** Mitigation: check both simulators, and register the fonts by family name for each weight.
- **Token rename touches many files.** Mitigation: `yarn typecheck` finds every old name. Steps follow the screens, so each step compiles.
- **Radius md changes from 8 to 12 everywhere.** This is intended by Stitch. Mitigation: the manual check covers the screens that use it.
- **Stitch touch targets are 40px, the app rule is 44px.** Mitigation: keep the visual size and add `hitSlop`.
- **No Stitch screenshots.** The HTML is the reference, and some details (shadows, opacity, exact spacing) are approximate. Mitigation: compare the rendered screens side by side with the HTML in a browser.
- **Relative dates ("Hace 2h", "Ayer") may not match the mock date format.** Mitigation: keep the current mock format and do not change mock data in this spec.

## Decisions on open questions

1. **Copy.** Decided: adopt the Stitch copy (see Copy). Some text queries in unit, integration and `e2e/` tests change with it.
2. **Timeout screen.** Decided: follow Stitch (see step 7).

No open questions remain. The spec needs an explicit approval before implementation.
