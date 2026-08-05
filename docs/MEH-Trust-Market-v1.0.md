# Trust Market — Mobile Engineering Handbook

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Foundation baseline |
| Platforms | Android, iOS, responsive web target |
| Runtime | Expo SDK 57 (project-pinned), React Native, TypeScript |
| Scope | Mobile foundation only; no feature screens or business modules |

## 1. Purpose and architecture

This handbook establishes the production foundation every Trust Market mobile capability must follow. The application is Android-first, supports iOS, treats network loss as normal, protects sensitive trust/financial data, and reaches WCAG AA. It is a client of the domain APIs defined in the SAD/SRS: the app never owns business truth, performs financial decisions, or bypasses server authorization.

```mermaid
flowchart TB
 R[Expo Router routes/layouts] --> F[Feature boundary]
 F --> UI[Design-system components]
 F --> H[Feature hooks/forms]
 H --> Q[TanStack Query: server state]
 H --> Z[Zustand: local/session UI state]
 Q --> API[Typed Axios API client]
 API --> SEC[Secure token/session service]
 API --> NET[Connectivity / offline queue]
 API --> BE[Versioned Trust Market API]
 UI --> TOK[Theme, localization, accessibility tokens]
```

### Foundation decisions

| Decision | Standard and rationale |
|---|---|
| Expo + TypeScript | Managed platform capabilities, reliable builds/updates and type-safe shared contracts. Pin SDK/dependency versions; upgrade deliberately through official Expo migration guidance. |
| Expo Router / React Navigation | Expo Router is the route/file convention built on React Navigation. Use it as the routing layer; do not install a competing navigation architecture. |
| TanStack Query | Sole owner of remote/server state, caching, invalidation, loading/error and persisted query cache policy. |
| Zustand | Small, explicit local state only: session presentation, cart draft, UI preferences, queued intent metadata. It must not duplicate remote objects. |
| React Hook Form + Zod | Accessible performant forms with a single schema source for validation and typed form output. |
| Axios | One configured transport/client with typed errors, cancellation, refresh coordination and observability. |
| Secure Store / AsyncStorage | Secure Store only for sensitive session material; AsyncStorage only for non-sensitive preferences/cache metadata. Neither holds ledger/KYB/document data. |
| NativeWind | Token-driven styling ergonomics; design values come from DLS semantic tokens, never ad hoc color literals. |

## 2. Initialization and engineering toolchain

Use `npx create-expo-app@latest` only for a new project after selecting the project’s approved Expo SDK. For this repository, inspect `package.json` and Expo SDK documentation before dependency changes; do not mix native packages incompatible with the pinned SDK. Install runtime libraries with `npx expo install <package>` so Expo-compatible versions are selected. Install tooling with the project package manager’s development dependency command.

| Concern | Approved selection | Justification / guardrail |
|---|---|---|
| Navigation | `expo-router`, React Navigation dependencies | File-based protected layouts/deep links with native navigation primitives. |
| Data | `@tanstack/react-query`, persist client adapter | Server cache/invalidation, scoped persistence. |
| Local state | `zustand` | Minimal store and selector API; no global mutable domain store. |
| HTTP | `axios` | Interceptors, cancellation, error normalization; API transport only. |
| Forms | `react-hook-form`, `zod`, resolver | Schema validation without controlled-input performance penalty. |
| Secure/device | `expo-secure-store`, `expo-local-authentication`, `expo-crypto` | Platform-backed token store and local biometric gate. |
| Platform | `expo-notifications`, `expo-network`, `expo-location`, `expo-camera`, `expo-image-picker` | Use permission rationale and least data. |
| Map/media | `react-native-maps`, Expo image manipulation | Graceful text tracking fallback; resize/compress before upload. |
| Quality | ESLint, Prettier, TypeScript strict, Jest + Testing Library, Maestro/Detox decision later | Automated conventions and test pyramid. |
| Delivery | EAS Build/Submit/Update, GitHub Actions | Signed native builds, staged OTA JS updates and auditable promotion. |

### Configuration and environments

`app.config.ts` is the single Expo configuration source. It declares scheme, icons, orientations, permissions, notification metadata and typed non-secret runtime configuration. `development`, `staging` and `production` use distinct bundle IDs, schemes, API endpoints, analytics/error-monitoring projects, push credentials and EAS build profiles. Public `EXPO_PUBLIC_*` values are not secrets; provider keys, signing keys and API secrets are held only in EAS/GitHub secret stores. Maintain `.env.example`, never commit `.env*` secrets.

Use `tsconfig` strict mode, path aliases from `src`, `noUncheckedIndexedAccess`, and no implicit `any`. ESLint runs TypeScript, React, React Hooks, React Query and accessibility rules; Prettier owns formatting. Husky pre-commit runs lint-staged (format, lint, type-safe subset); commitlint enforces Conventional Commits. Protected branches require CI, review and no direct force-push.

## 3. Feature-first structure and import boundaries

```text
app/                         routes, layouts, route guards, deep-link entry only
src/
  api/                       transport, generated/handwritten contracts, error mapping
  assets/                    approved local assets only
  components/                design-system primitives and composable patterns
  config/                    typed public environment/configuration
  constants/                 non-domain constants
  features/<feature>/
    api/ components/ hooks/ forms/ screens/ types/ utils/ __tests__/
  hooks/                     cross-feature hooks only
  localization/              EN/SW resources and formatting
  navigation/                linking, route helpers, role-navigation policy
  services/                  secure storage, notifications, connectivity, telemetry
  store/                     small Zustand stores and selectors
  theme/                     DLS token mapping, theme provider
  types/                     shared non-feature types
  utils/                     pure generic helpers
  validators/                reusable Zod primitives
```

`PascalCase.tsx` names components/screens; `camelCase.ts` names hooks/functions; hooks begin `use`; schemas end `Schema`; query keys live next to feature API; test files end `.test.ts(x)`. A feature may import its own files plus `components`, `services`, `api`, `theme`, `types`, `utils` and explicit public interfaces of another feature. It may not import another feature’s private state/screens or mutate its store. Routes do not contain business/data logic. Components are presentational; hooks orchestrate; API functions only transport; schemas validate; stores only retain permitted client state.

### 3.1 Removable vertical-feature standard

Every business capability is a self-contained vertical feature. The canonical feature boundary is deliberately broad enough to be independently replaced: `auth`, `seller`, `verification`, `payments`, `wallet`, `chat`, `trust`, `orders`, `support`, `notifications`, plus future capabilities such as `catalog` and `delivery`. `chat` owns only scoped conversations/realtime UI; `support` owns tickets/Help Center/assistant UI; `notifications` owns preferences/in-app feed/deep-link routing. CED defines their server contracts and safety boundaries.

Progressive trust stays split by responsibility in the mobile app: `auth` handles verified identity/session state, `verification` owns ID/liveness/KYB/field-visit submission screens, `seller` owns profile and product drafts, `catalog` enforces publish UI availability from server-provided Level 3+ permissions plus Verified Product submission/status for listings, `delivery` owns Smart Delivery Promise, courier tracking, tamper-evident seal scan/verification and POD evidence flows, `orders` composes checkout/order state and consumes delivery/escrow status, and `trust` owns buyer-facing Trust Passport screens, level badges, Verified Product evidence display, Trust Insights, score panels, trusted-merchant messaging and future Protected Merchant coverage display. No feature may hard-code level benefits, verification claims, delivery guarantees or coverage claims; it consumes versioned capability/protection/product-trust/delivery-promise flags from the API.

```text
src/features/<feature>/
  README.md                 scope, owner, public contract, dependencies and removal notes
  screens/                  route-composed views owned by the feature
  components/               feature-specific presentation only
  hooks/                    feature orchestration and Query hooks
  services/                 feature application services/adapters
  api/                      endpoints, DTO mapping, query keys and API contracts
  forms/                    React Hook Form controllers and Zod schemas
  navigation/               feature route declarations/link builders, if applicable
  store/                    feature-local Zustand state, if genuinely required
  types/                    feature-owned TypeScript types
  validators/               feature-specific validation
  __tests__/                unit, component, integration and navigation tests
```

The feature exports only a small, documented public surface through `src/features/<feature>/index.ts`: permitted routes, public components/hooks, contracts and feature registration metadata. Other features import only this public surface; they never import a private file, inspect a private store, or reuse a feature-only component. Shared patterns move to `src/components`, `src/services` or `src/validators` only after two independent features demonstrably need the same stable abstraction.

To remove or replace a feature, engineers must: remove its route/registration, revoke or migrate its deep links and notification types, delete its feature folder, clear/query-cache keys and persisted non-sensitive state, remove its declared public contracts/events, and run dependency/route tests. A feature README records these integration points, ensuring removal does not require archaeology across the application. Server/domain APIs remain independently versioned; client modularity never grants permission to alter backend ownership boundaries.

### 3.2 Feature mini-roadmap protocol

Do not attempt to generate or implement a complete major feature in one undifferentiated change. Every major feature begins with a small, reviewed roadmap in `src/features/<feature>/README.md` or the product documentation, completed in this order:

| Stage | Required outcome |
|---|---|
| 1. Business workflow | Actors, states, rules, authorization, financial/privacy implications, and success/failure outcomes traced to BRD/SRS. |
| 2. UI/UX | DLS-compliant user journey, screen/state inventory, content, accessibility, low-network and trust presentation decisions. |
| 3. Navigation | Routes, deep links, role guards, entry/exit/back behavior, and feature-removal impact. |
| 4. Data/API contracts | Typed request/response/error contracts, query/mutation ownership, idempotency, cache, offline and event assumptions. |
| 5. Frontend implementation | Feature folder plan, reusable/shared boundary, secure local state, form/media/permission requirements. |
| 6. Backend readiness | Required domain API, authorization, state transitions, events, database interactions and integration dependencies; implementation remains in its owning backend plan. |
| 7. Testing and edge cases | Unit/component/integration/E2E/accessibility/offline/security cases, retries, concurrency, provider failure and recovery. |
| 8. Documentation and release | README, analytics/audit/privacy review, rollout/rollback, support content and ownership/runbook. |

The next stage may begin only when the prior stage is sufficiently specific to review. Small, independently testable increments are preferred: for example, an Orders read-only list before order-detail actions, and payment-status rendering before checkout initiation. This preserves quality, makes risks visible early and yields reviewable changes rather than large fragile feature drops.

## 4. Architecture rules

Single responsibility: route, UI component, hook, schema, transport client and storage adapter each have one reason to change. Composition over inheritance: compose small accessible primitives. Dependency inversion: features depend on service interfaces/contracts, not Axios/SecureStore directly. SOLID/DRY apply without speculative abstractions; KISS means a simple, typed module beats a generic framework. Clean architecture means UI → feature application hooks → API/service adapters, with domain decisions made server-side. No circular dependencies, barrel imports that conceal dependency direction, or cross-feature database/business assumptions.

## 5. Navigation and route protection

```mermaid
flowchart TD
 SPLASH[Bootstrap/splash] --> H{Hydrated session?}
 H--no-->AUTH[(auth): welcome, phone, OTP, recovery]
 H--yes-->CHECK{Session/MFA/role valid?}
 CHECK--no-->AUTH
 CHECK--yes-->ROLE{Role policy}
 ROLE-->BUYER[(buyer) tabs]
 ROLE-->SELLER[(seller) stack/tabs]
 ROLE-->OFFICER[(verification) stack]
 ROLE-->COURIER[(courier) stack]
 ROLE-->OPS[(support/finance/admin) stack]
```

The root layout hydrates only minimal session state from Secure Store, validates expiry, then resolves the server-authoritative role/permissions. Protected layouts guard every route; a hidden menu item is never authorization. Role switching requires a server-approved active role/context. Deep links use `trustmarket://` and verified universal/app links; parse only allow-listed path/parameters, refresh authorization, then route to permitted destination or safe home with a non-sensitive message. Sensitive routes (payment, payout destination, document/camera, staff tools) demand fresh session/MFA according to server policy. Back navigation must not return to a sensitive completed form or resubmit a command.

## 6. State, cache and offline policy

| State class | Owner | Rules |
|---|---|---|
| Server state | TanStack Query | Typed query keys by domain/entity/parameters; stale/cache time based on risk; invalidate from successful mutation/event; no manual mirror in Zustand. |
| Session | Secure Store + minimal Zustand presentation | Tokens/refresh metadata in Secure Store; app state holds no raw token; bootstrap/revoke centrally. |
| Local UI | Component state or Zustand | Component for transient form/modal state; Zustand for cross-route cart draft, theme, non-sensitive preferences. Persist only approved slices. |
| Forms | React Hook Form | Form is local until submit; Zod is canonical client validation; server error maps to fields/form. |
| Offline read | Persisted React Query cache | Only catalog/categories and approved non-sensitive order summary/timeline; encrypt where platform policy requires; bounded age/size. |
| Offline write | Durable intent queue | Only explicitly safe idempotent low-risk commands such as preference or draft updates. Payments, OTP, authentication, KYB decision, dispute decision, payout and delivery confirmation are online-only. |

Default remote-cache policy: public catalog 5 minutes stale/24 hours cache; categories 1 hour/7 days; own order status 30 seconds foreground/24 hours cache; profile/preferences 5 minutes/24 hours; session/financial authorization never persisted in Query cache. Query retries only idempotent reads (network/5xx, exponential jitter, maximum 2); never automatically retry payment or monetary mutation.

Connectivity uses `expo-network` plus request failure signals. The app displays offline/pending status and syncs queued intents FIFO per entity with idempotency key, exponential backoff, expiration and server version/ETag conflict handling. Server wins for order/payment/KYB/trust states; user resolves editable profile/cart conflicts. A queue failure is actionable (retry/remove/support) and telemetry records no payload/PII.

## 7. API layer

```mermaid
sequenceDiagram
 participant F as Feature hook
 participant Q as Query/mutation
 participant A as Axios client
 participant S as Secure session
 participant B as API
 F->>Q: typed command/query
 Q->>A: request + abort signal
 A->>S: attach access token/request ID
 A->>B: HTTPS /api/v1
 B-->>A: response or standard error
 A-->>Q: typed data / AppError
 Q-->>F: state, cache invalidation, mapped recovery
```

One Axios instance has base URL, 15-second standard timeout (feature-specific documented override), JSON headers, correlation/request ID and AbortSignal. Request interceptor attaches access token only to first-party API origin. Response interceptor maps standard `{error:{code,message,requestId,retryable,details}}` to `AppError`; it does not show UI. On one 401 eligible request, a single-flight refresh calls refresh endpoint; concurrent requests await it; failed refresh revokes local session and redirects safely. Requests are replayed once only if their method/idempotency semantics allow it. Mutation hooks generate idempotency UUIDs for supported commands. Log method/path/status/latency/request ID with redacted parameters; never log authorization, OTP, document, payment or PII payload.

## 8. Authentication and mobile security

Lifecycle: register/login → phone OTP (and password/email future where enabled) → receive short-lived access plus rotating refresh token → store protected session → server returns roles/permissions → hydrate guarded navigation. A refresh rotates the old token; logout/revocation clears Secure Store, Query cache, Zustand sensitive slices and notification association. Expired/revoked session directs to login with non-sensitive return route. MFA is mandatory when server says so and for privileged role activation. Biometric login is a local gate to retrieve an already valid refresh credential; it does not replace server MFA or work after server revocation.

| Control | Mobile requirement |
|---|---|
| Storage | Use `expo-secure-store` for refresh/access/session metadata; never AsyncStorage for tokens, OTP, document or financial data. Clear on logout/account switch. |
| Sensitive display | Mask contacts/account IDs; copy only on explicit action with auto-clear where platform permits; redact screenshots/logs. Disable screenshot/recording on KYB, staff evidence and sensitive finance screens where platform support/policy permits, while providing accessibility alternative. |
| Device risk | Server is authoritative; app sends consented device/app/version integrity signals. Root/jailbreak detection is a risk signal/step-up, not an unbypassable control. |
| Network | HTTPS only, reject cleartext. Certificate pinning is a future native-module/release-managed control after operational key-rotation design; do not ship brittle static pinning prematurely. |
| Timeout | App background/idle triggers local privacy lock per policy; privileged routes require re-auth. Never auto-log out during active M-Pesa confirmation without preserving a safe pending-status path. |
| Permissions | Ask just-in-time after explanation; camera/location/photos only for user task; denial always has a manual/Settings fallback where possible. |

## 9. Design-system and reusable component implementation

Map the DLS into three token layers: raw reference palette/scale → semantic light/dark values → component tokens. A `ThemeProvider` resolves system/user preference, persists non-sensitive choice and exposes semantic tokens. NativeWind utilities reference approved tokens; bespoke styles use the same token source. `components/primitives` contains button, text, input, icon, pressable, focus and surface; `components/patterns` composes card, form field, dialog/sheet, list, state view, OTP, timeline, media uploader and tracking map; feature-specific product/seller/trust cards compose patterns rather than fork primitives.

Every component documents purpose, props/variants, controlled/uncontrolled contract, all states, minimum target, a11y role/label/value, focus/keyboard behavior, motion/reduced-motion behavior, localization width and tests. Product/Seller/Trust cards must display evidence according to DLS trust-first order. Loading uses semantic skeletons; empty/error states include a meaningful next action and request ID where support may need it.

## 10. Form architecture

Each form owns `schema.ts`, `use<Form>Name.ts`, field mapping and submit mutation. Zod schemas validate syntax/cross-field rules on client; server remains source of truth for eligibility, fees, stock, KYB and financial state. Use accessible label/helper/error components; focus first invalid field and announce error summary. Map server field errors by stable field key; map policy/conflict errors to form-level explanations and recovery. Multi-step forms save a versioned non-sensitive draft, validate on every transition and prevent accidental discard. Image/document forms use constrained picker/camera upload, progress, scan/pending status and retry—never base64 assets in form store.

## 11. Error handling, performance and observability

Root error boundary catches unexpected render failure and offers safe retry/home/support; feature boundaries preserve surrounding navigation. Error taxonomy: validation (inline), network/offline (pending/retry), auth (reauth), conflict (refresh/resolve), policy (explain/next step), provider pending (authoritative status check), unexpected (generic message/request ID). Copy must never expose stack traces/provider tokens or blame users. Crash reporting is enabled with PII scrubbing, release/version, route, device class and correlation ID.

Performance standards: code-split route groups; lazy-load noncritical assets; use `FlatList`/`FlashList` with stable keys/windowing for long lists; paginated cursor queries; responsive image sizes/cache policy; memoize only measured expensive render paths; avoid inline allocation in hot lists; use Reanimated/transform/opacity for 60fps motion; cancel inactive queries/uploads; release camera/map/image resources on blur; background sync only when needed and OS-permitted. Test low-end Android/3G, memory, battery and offline recovery before release.

## 12. Testing architecture

| Test layer | Scope / release gate |
|---|---|
| Unit | Pure validators, formatters, reducers, stores, route/permission policy, error mapping. |
| Component | Testing Library: semantic access, state variants, labels, keyboard/focus, no snapshots as sole proof. |
| Integration | MSW API contracts, Query cache/invalidation, refresh single-flight, offline queue/conflict and secure-session lifecycle. |
| Navigation | Protected role routes, deep link allow-list, back/return route and MFA gate. |
| Accessibility | Automated axe-equivalent where available plus TalkBack/VoiceOver/keyboard/manual text-scale/reduced-motion checks. |
| E2E | Maestro/Detox decision recorded after development build; critical foundation flows: boot, auth guard, offline/read cache, theme and error recovery. |
| Performance/security | Startup/render/scroll budget on low-end device, no token in logs/storage scan, dependency/SAST scan, permission and screenshot policy validation. |

## 13. CI/CD and release management

```mermaid
flowchart LR
 PR[Feature branch / PR] --> CI[lint, format, typecheck, unit/component tests, security scan]
 CI --> DEV[EAS development build]
 DEV --> STG[Staging internal test + E2E/a11y]
 STG --> PROD[EAS production build / store review]
 PROD --> OTA[Scoped EAS Update after compatibility gate]
```

Use short-lived feature branches, protected `main`, release tags `vMAJOR.MINOR.PATCH`, Conventional Commits and semantic release notes. CI blocks merge on format/lint/type/test/security failures. EAS build profiles are `development`, `preview/staging`, `production`; each has isolated credentials/config. Internal testing precedes store submission. OTA updates are only JavaScript/assets compatible with already-shipped native runtime, use `runtimeVersion`, staged rollout, telemetry/rollback and never introduce a newly required native permission/module. Native dependency/config changes require a new EAS build. Promote environment configuration, not production data, through development → staging → production.

## 14. Coding and documentation standards

1. TypeScript strict: no `any`, unsafe casts or untyped API JSON. Public component/API/hook contracts are explicit.
2. Keep UI declarative; no network/storage side effect during render. Hooks obey Rules of Hooks and expose stable, minimal interfaces.
3. No hard-coded colors, spacing, role strings, API paths or user copy in components; use tokens, policy/config/contracts and localization keys.
4. No secrets, raw tokens, financial/KYB payloads or personal data in console logs, errors, analytics or screenshots.
5. Every mutation defines idempotency/retry/optimistic-update policy. Financial, verification and dispute mutations are pessimistic and server-confirmed.
6. New shared components need documentation, states, accessibility behavior and tests. New feature boundaries need README, owner, API contract and query-key policy.
7. Comments explain non-obvious *why*, security decisions or externally imposed rules—not syntax. ADRs capture nontrivial cross-cutting decisions.
8. A PR contains focused change, tests, accessible UI states, loading/empty/error/offline handling, telemetry/privacy assessment and migration/release impact.

## 15. Foundation acceptance checklist

Before any feature module begins, confirm: Expo runtime/version compatibility; strict TypeScript; CI and secret scanning; environment separation; protected navigation; secure session lifecycle; typed API/error contract; Query/Zustand ownership rules; offline policy; DLS tokens/components; English/Swahili framework; accessibility baseline; telemetry/crash redaction; test harness; EAS development/staging/production profiles; and documented incident/OTA rollback procedures.

**End of Mobile Engineering Handbook**
