# Trust Market — Authentication & Identity Engineering Document

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Security baseline — Phase 1 |
| Platforms | Expo React Native, NestJS, PostgreSQL |
| Primary sign-in | Phone OTP; email optional; password capability deferred |
| Privileged access | MFA mandatory |

## 1. Authentication philosophy

TM identity design protects people, financial custody and sensitive verification evidence. Authentication proves a user/device can establish a session; authorization proves that session may perform a specific operation on a specific resource. Neither client navigation nor a JWT claim alone grants access: the backend performs current role, status, ownership, risk and step-up checks on every protected command.

### Security goals and threat model

| Goal / threat | Control |
|---|---|
| Account takeover via SIM swap, phishing, stolen token or credential stuffing | Short-lived access token, rotating refresh token, MFA/step-up, device/risk signals, session revocation, rate limits and notification of sensitive change. |
| Privilege abuse | Deny-by-default RBAC plus object ownership, least privilege, audited grants, maker-checker for high-risk actions and time-bounded break-glass. |
| OTP interception/abuse | OTP hash/single use/short expiry, channel-specific throttles, attempt caps, anti-enumeration and risk challenge. SMS alone is insufficient for privileged step-up where stronger MFA is available. |
| Financial/KYB disclosure | Re-authentication/MFA for sensitive routes, secure storage, server-side authorization, masked UI and immutable access audit. |
| Token replay | TLS, signed issuer/audience-bound access tokens, refresh rotation/family detection, device/session binding and revocation. |
| Insider/misconfiguration | Scoped database/API credentials, audit, approval workflows, reviewed role catalog and continuous alerting. |

Trust boundaries: device/client is untrusted; API gateway validates transport/rate/format; NestJS is the policy enforcement point; PostgreSQL stores authoritative identity/session/audit facts; SMS/email/push and biometric OS services are external/local dependencies. Identity lifecycle is invite/register → verification → active → restricted/suspended → closed/retained. Session lifecycle is issued → active → refreshed/rotated → expired/revoked. Account recovery, phone/email/payout/role change and privileged action are risk events requiring step-up and audit.

## 2. Role and authorization model

| Role | Core permissions / navigation | Explicit restrictions |
|---|---|---|
| Customer | Own profile, addresses, catalog, cart, own checkout/orders/disputes/reviews; buyer tabs. | Cannot sell, access other records, approve/release/modify platform policy. |
| Seller | Own staged seller onboarding, KYB/store/catalog/orders/payout history/dispute evidence; seller shell gated by progressive trust level. | Cannot publish or receive orders below Level 3; cannot approve KYB, view other sellers, alter ledger/release funds. |
| Verification Officer | Assigned KYB queue/documents/field visit/decision workflow; verification shell. | Cannot access financial release, change listing/role/system settings; ≤25 approvals/day. |
| Courier | Assigned delivery queue, status, OTP/POD, own metrics; courier shell. | Cannot view order price/escrow/full buyer data or reassign unowned delivery. |
| Support Agent | Identity-verified customer context, tickets/escalations; support shell. | Cannot approve seller/refund/release/role/config changes. |
| Finance Officer | Ledger, reconciliation, approved payout/refund workflow, finance reports; finance shell. | Cannot approve KYB/listings or make unilateral high-risk disbursement. |
| Administrator | Moderation, category, user enforcement, approved operations settings/audit; admin shell. | Cannot direct escrow release or unrestricted infrastructure/role authority. |
| Super Administrator | Controlled role/system configuration and final escalation; super-admin shell. | Dual control still applies to high-value finance changes; all break-glass activity reviewed. |

Permissions are atomic verbs such as `order.read.own`, `kyb.decision.assigned`, `ledger.read`, `payout.approve`, not role-name conditionals. A role is a bundle; scope attributes constrain entity/tenant/assignment. API guards enforce permission + resource ownership/status. Route guards render correct navigation but are solely a UX layer. Feature flags can hide a capability only after authorization has also denied it.

## 3. Registration and account provisioning

```mermaid
flowchart TD
 A[Start: phone/email or staff invite]-->B[Normalize and duplicate/risk check]
 B-->C[Terms, privacy and required notices]
 C-->D[Send OTP / invite challenge]
 D-->E{Valid single-use proof?}
 E--no-->D
 E--yes-->F[Create identity, session/device and audit]
 F-->G{Account path}
 G--customer-->H[Level 1 verified customer]
 G--seller-->I[Level 2 basic seller after ID/liveness; drafts only]
 I-->K[Level 3+ only after Business Domain approval]
 G--courier/staff-->J[Admin provisioned + required KYC/MFA]
```

Customers self-register by normalized Kenyan phone (E.164), terms version/accepted time and privacy purpose/consent record; phone verification is mandatory before an active session. Email verification is required before Level 1 purchase/review/report permissions are complete, and unverified email may only be used as a pending contact. Sellers first create a customer identity, then complete National ID and liveness checks for Level 2 basic-seller access. Business verification, physical verification and trusted-merchant eligibility are Business/Trust Domain outcomes; Auth consumes their current level for authorization but may not grant them. Verification officers, couriers, support, finance, admins and super-admins are provisioned by authorized invitation only, following employment/partner KYC/background process and mandatory MFA before access.

Duplicate handling detects same phone/email, normalized identity document references, device/risk association and business identity without revealing whether an account exists. Existing verified identity routes to safe sign-in/recovery. Location permission is never required to register; it is just-in-time and optional except for an explicitly consented courier/field-verification duty. Device registration occurs after successful authentication and stores a pseudonymous device fingerprint/public-key/capability metadata, not biometric data.

Registration errors: invalid/unsupported phone/email; expired/incorrect/locked OTP; duplicate/risk review; unaccepted required terms; unsupported role invitation; provider outage. Responses are generic for identity lookup, preserve a draft where safe, and provide retry/wait/support with request ID. Success shows role-appropriate next action and never implies KYB approval.

## 4. Login, trusted devices and account state

```mermaid
sequenceDiagram
 participant U as User app
 participant A as Auth API
 participant R as Risk/MFA policy
 participant DB as Session store
 U->>A: phone/email identifier + proof request
 A->>R: rate/device/IP/account risk
 R-->>A: required challenge level
 A-->>U: OTP / MFA / blocked response
 U->>A: valid proof
 A->>DB: create session and refresh-token family
 A-->>U: access token + rotated refresh token
 U-->>U: store only in Secure Store; load role navigation
```

Phase 1 supports phone OTP login. Email/password and username login are future capabilities and must not be exposed until the associated verified email/password/recovery policies exist. Biometric login unlocks an already valid locally held refresh credential through OS Local Authentication; it neither authenticates against TM independently nor bypasses MFA, expiry, revocation or risk policy.

“Remember this device” records a risk-scored trusted-device association after successful MFA; it may reduce repeat prompts for low-risk actions for a maximum approved policy period (e.g., 30 days), but never suppresses MFA for role grant, payout destination, financial approval, data export or high-risk/new-location event. New/suspicious device, impossible travel, SIM/phone change, high failed-attempt rate or staff role triggers step-up/temporary restriction and a security notification. Locked/suspended accounts display safe recovery/support instructions without revealing fraud rules.

## 5. Password and recovery policy

Passwords are **not a Phase-1 primary login method**. This prevents a partial password system from weakening the proven phone-OTP launch flow. When enabled, require 12–128 characters, allow spaces/passphrases, block breached/common/contextual passwords, use an approved adaptive hash (Argon2id with current recommended parameters), never store/recover plaintext, and prevent reuse of the last 10 password hashes. Do not impose arbitrary composition rules that reduce passphrase usability. Do not force periodic expiry absent compromise; force reset on risk/credential exposure.

Forgot-password/recovery starts with rate-limited verified contact proof, is generic to prevent enumeration, creates a hashed/single-use/time-bound recovery token, requires step-up for sensitive account states and revokes other sessions after successful reset. Temporary links/tokens expire ≤15 minutes, are one-use and are never placed in logs/referrers. Account recovery that changes a phone/email requires old-channel notification where possible, cooling period, risk review and audit.

## 6. OTP and MFA architecture

| Control | Standard |
|---|---|
| OTP generation/storage | Cryptographically random six-digit code, store only slow/hash-derived verifier and challenge ID; bind purpose, normalized recipient, channel, expiry, attempt/resend counters and request context. |
| Expiry/attempts | Expire in 5 minutes for login/phone verification; single use; maximum 5 verification attempts/challenge then lock. Exact values are centrally configurable and monitored. |
| Resend/rate limits | At least 30-second resend cooldown, capped daily/account/device/IP budgets, exponential wait on repeated requests. Reissue invalidates prior code for that purpose. |
| Delivery/recovery | SMS primary, email only to verified address; provider delivery status is not proof of recipient control. Provider outage has safe retry/fallback and never bypasses proof. |
| MFA | Mandatory for seller, officer, courier, support, finance, admin and super-admin; preferred TOTP/authenticator app when enabled, SMS transitional fallback, recovery codes hashed/one-use. |
| Risk based | Risk engine returns allow, step-up, restrict or review; decision/version/reason category audit. A risk score does not disclose sensitive detection logic to users. |

```mermaid
flowchart TD
 A[OTP request]-->B{rate/risk allowed?}
 B--no-->C[Generic wait/recovery message + security event]
 B--yes-->D[Create hashed challenge; send channel]
 D-->E[Submit challenge ID + code]
 E-->F{purpose, expiry, attempts, verifier valid?}
 F--no-->G[Increment safely; lock at cap]
 F--yes-->H[Consume challenge atomically]
 H-->I{MFA/risk step-up needed?}
 I--yes-->J[Perform stronger factor]
 I--no-->K[Issue session]
 J-->K
```

## 7. JWT and session design

Access tokens are signed asymmetric JWTs (`EdDSA` or `RS256`; private key in KMS/HSM), maximum 10-minute lifetime, with `iss`, `aud`, `sub`, `sid`, `jti`, `iat`, `nbf`, `exp`, token version and minimal role/permission-context claims. They contain no phone, email, KYB documents, financial amounts or mutable authorization truth. Key IDs support rotation/JWKS validation. APIs validate signature, algorithm allow-list, issuer/audience, expiry/not-before, session/account status and current authorization where sensitive.

Refresh tokens are opaque 256-bit random values, stored only as a salted hash with family/session/device binding, issued expiry (30 days customer, shorter staff policy), rotation parent/child linkage and revocation reason. A refresh request atomically rotates token; reuse of a rotated token revokes the entire family/session and creates a security event. Access-token deny-list is reserved for high-risk immediate revocation by `jti` until expiry; durable session/token-version checks provide broader revocation. Never put refresh tokens in URLs, logs, AsyncStorage or analytics.

Sessions have max active count policy (e.g., five customer/three privileged devices), idle timeout (e.g., 30 days customer/8 hours privileged), absolute expiry and explicit logout/logout-all/device revoke. Background app privacy-lock is separate from server session policy. `GET /sessions` exposes only the user’s safe device/session metadata; deleting a session revokes it immediately. Refresh runs single-flight in the client and only once per request cycle.

## 8. Profile and sensitive changes

Profile view/edit uses current identity and field-specific validation. Avatar uploads use private scan/derivative pipeline. Address updates are normal authenticated changes but do not mutate immutable order-address snapshots. Language/dark mode/notification preference are low risk. Phone, email, password, biometric setting, recovery contact, payout destination and role changes require fresh authentication/MFA appropriate to risk, audit before/after masked values and notice to the prior verified channel where possible. A cooling period/risk review applies to phone and payout destination changes. Biometric settings affect only local app lock and are never a server-held biometric record.

## 9. Seller-verification identity requirements

Seller onboarding is progressive. Level 2 requires verified phone/email, National ID verification, selfie/liveness verification and current seller terms acceptance; it allows business profile setup, KYB draft uploads and product drafts only. Level 3 collects and approves legal/business name/type/registration number, owner identity/authority, KRA PIN where applicable, business address/location, category eligibility, payout evidence and current business terms. Level 4 adds consented GPS/time field-visit evidence, premises/inventory evidence and officer report. Level 5 is earned from order history, dispute rate, ratings and compliance signals owned by Trust/Business policy. Validate normalized formats, document category/type/expiry, document consistency with owner/entity and clear evidence capture. The client may prevalidate completeness; the Business Domain, Trust Domain and verification officer make authoritative level decisions. Documents are uploaded directly to private encrypted object storage through scoped URLs, malware scanned, hash-recorded and access-audited. Pending/rejected/expired KYB never confers Level 3 publish permissions.

## 10. Security features and monitoring

API gateway/app policy applies layered IP/account/device/endpoint rate limits, bot scoring and adaptive CAPTCHA only after suspicious behavior (CAPTCHA is not a primary security control or an accessibility barrier). Detect credential/OTP stuffing, enumeration, unusual refresh rotation, new device/location, privilege change, document access burst, payout/account update, impossible travel and finance/KYB anomalies. Alerts route to Security/FIU/Operations with severity, request/correlation IDs and evidence access policy.

Every security-sensitive action creates an immutable audit event: actor/session/device, action/target, result, reason, timestamp, request/correlation ID and redacted risk context. Encrypt transit with TLS 1.3; encrypt databases/backups/objects with managed keys; secure mobile refresh credentials in Secure Store; rotate keys/secrets and test incident procedures. Logs/analytics never include OTP, access/refresh token, password, raw document, unmasked payment or full sensitive PII.

## 11. Mobile architecture

The client structure follows MEH feature boundaries:

```text
src/features/auth/
  api/ services/ hooks/ forms/ validators/ components/ screens/
  navigation/ types/ __tests__/ README.md
src/services/security/       secureSession, biometricGate, deviceRegistration
app/(auth)/                  welcome, phone, otp, mfa, recovery routes
app/(protected)/             role-guarded layouts; no identity policy logic
```

`AuthBootstrap` hydrates minimal secure session state, checks token expiry/revocation through refresh when online and chooses the guarded route shell. During offline state, an already authenticated user may access only explicitly cached, non-sensitive/read-only content after local privacy lock; the client must not establish a new session, refresh an expired session, perform payment/KYB/privileged work or claim authorization offline. `useAuth` exposes state/commands; screens do not manipulate token storage. Loading is an accessible bootstrap state; OTP/MFA errors map inline and announce; success navigates only after server session/role result. App state background triggers privacy lock; logout clears SecureStore, query persistence, notification association and sensitive memory.

## 12. NestJS implementation architecture

| Module | Controller/API boundary | Service/repository/policy/events |
|---|---|---|
| Auth | register/login OTP, verify, refresh, logout, recovery, MFA | Orchestrates challenge/session flows; uses credential/session repos; emits `auth.login-succeeded/failed`, `session.revoked`; idempotency/rate guards. |
| Users | profile, contact changes, consent, account state | Owns user/profile persistence and field/risk workflows; emits `user.updated/suspended`. |
| Roles & Permissions | controlled role grant/revoke, permission catalogue | Policy evaluator/role repos; audit + maker-checker; emits `access.changed`. |
| OTP | send/verify challenge | Cryptographic generator/hash, provider adapter, Redis rate counters + durable challenge repo; emits challenge/risk events. |
| Sessions & Devices | session list/revoke/logout-all, device/trusted device | Refresh-family rotation/reuse detection; device risk/limit policy; emits security events. |
| Security | risk evaluation, audit, alerts, CAPTCHA/rate policy | Guards/interceptors/pipes coordinate authorization, input validation, request correlation and redacted logging. |

Controllers authenticate/validate DTOs; services own workflows/transactions; repositories own module tables; DTOs whitelist input; guards authenticate/authorize; interceptors correlate/audit/redact; pipes parse/validate; no controller performs direct SQL or security decision. Business KYB, payments and finance retain their own modules and consume identity contracts/events—Auth may not grant seller verification or financial approval.

## 13. Identity database design

| Entity | Core constraints/indexes |
|---|---|
| `iam.users`, `iam.user_profiles` | unique normalized active phone/email; status/verified dates; profile 1:1; PII restricted. |
| `iam.roles`, `permissions`, `role_permissions`, `user_roles` | unique names/bridge pairs; scoped/expiring grants; actor/approval audit; FK/indexed. |
| `iam.user_sessions`, `refresh_tokens`, `blocked_tokens` | hashed token/jti only; unique hash/jti; family/device/user/expiry indexes; rotation/revocation history. |
| `iam.devices`, `trusted_devices`, `biometric_devices` | unique user/fingerprint; trust expiry/risk; biometric capability/key reference only, no template. |
| `iam.otp_challenges`, `password_resets`, `password_history` | hashed verifier; purpose/recipient/expiry/attempt checks; partial active/expiry index; password history future-only. |
| `iam.login_history`, `audit.security_events` | append-only, monthly partitioned time/entity indexes; security access/retention policy. |

Use UUID primary keys, `timestamptz`, `citext` normalized email, E.164 phone, append-only audit and foreign-key/unique/check constraints described in DDD. Sessions/tokens/challenges are purged/archived after retention; financial/audit evidence is retained under legal policy. Runtime database role receives only required `iam` table operations; security reporting uses masked/read-only views.

## 14. REST API contract

All endpoints are `/api/v1`, HTTPS/JSON, request-correlated, rate-limited and return the SRS standard error envelope. Identifiers are normalized server-side. Exact DTO field names/types are versioned OpenAPI contracts; clients must not infer account existence from error text.

| Endpoint | Authorization / request / successful response | Key validation/errors |
|---|---|---|
| `POST /auth/register` | Public. phone, termsVersion, required consent; returns challenge/pending registration. | E.164/terms/consent/rate; `OTP_RATE_LIMITED`, generic duplicate/risk response. |
| `POST /auth/login` | Public. identifier, requested channel/device metadata; returns challenge or MFA requirement. | normalized identifier, risk; generic response. |
| `POST /auth/send-otp` | Public/step-up context. purpose, challenge target. | purpose allow-list/rate; no recipient enumeration. |
| `POST /auth/verify-otp` | Public/step-up. challenge ID/code/device metadata; returns session tokens only when lifecycle permits. | expiry/attempt/single-use; `OTP_INVALID/EXPIRED/LOCKED`, `MFA_REQUIRED`. |
| `POST /auth/refresh` | Refresh credential; returns rotated access/refresh pair. | family/device/reuse/expiry; `SESSION_REVOKED`. |
| `POST /auth/logout` | Authenticated; current session revoke confirmation. | valid token/session; idempotent. |
| `POST /auth/forgot-password`, `POST /auth/reset-password` | Future/password-enabled only; recovery proof/token then new password. | generic start; breach/history/token check; revokes sessions on completion. |
| `GET /profile`, `PATCH /profile` | Authenticated own account; fields allowed by risk class. | ownership/field schema; sensitive field requires step-up. |
| `GET /sessions`, `DELETE /sessions/{id}` | Authenticated own session resources. | ownership; deletion immediately revokes; audit. |

Staff provisioning/role assignment endpoints are separate privileged administration APIs and cannot be called through public registration. Responses omit token values from logs; logout/refresh/revocation responses are intentionally idempotent to prevent state probing.

## 15. Testing and implementation plan

| Layer | Required cases |
|---|---|
| Unit | OTP hash/expiry/attempt counters, token claim validation, refresh rotation/reuse, role/ownership policy, risk and password validators. |
| Integration | PostgreSQL transaction/unique constraints, Redis limits, provider adapter failures, session/device limits, outbox/audit events, concurrent refresh/OTP submissions. |
| API/security | Enumeration, replay, JWT algorithm confusion, expired/revoked credentials, privilege escalation/IDOR, rate/bot/lockout, secret/log redaction, injection and CORS/CSRF policy. |
| Mobile | SecureStore cleanup, refresh single-flight, protected/deep route guards, offline restrictions, biometric failure, text scaling/TalkBack/VoiceOver and privacy lock. |
| Performance/resilience | Login/OTP burst, token-refresh storm, SMS outage, Redis failure, database failover and monitoring/alert/runbook exercise. |

Implementation proceeds in small feature-roadmap increments: (1) threat model/role catalogue and API schemas; (2) identity/session tables, audit/outbox and rate controls; (3) phone OTP registration/login and guarded mobile shell; (4) token rotation/session management/device UI; (5) privileged MFA/step-up and staff invitation; (6) recovery/contact change flows; (7) security testing, penetration test, monitoring/runbooks and staged rollout. No seller/KYB/payout feature consumes identity until the relevant contract, authorization test and audit requirement are accepted.

**End of Authentication & Identity Engineering Document**
