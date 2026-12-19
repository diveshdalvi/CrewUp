# CrewUp status

Code inventory date: 2026-12-20.

This describes the current repository code. “Implemented” means the code path exists; it does not imply every browser flow was manually verified. Items the source does not establish are marked **unverified**.

## Features that work or are implemented

### Server

- Email/password registration and login, logout, and authenticated-user lookup use the `crewup_token` httpOnly cookie. Password hashes are excluded from normal user queries and public user responses.
- Google sign-in endpoint verifies Google ID tokens when configured. It returns 503 when the server Google client ID is absent.
- Onboarding stores name, mobile, city, policy acceptance, skills, and bio. Volunteers must provide gender and an adult date of birth.
- Profile read/update endpoints expose the signed-in user’s profile and completion percentage. Profile photo upload accepts JPG/PNG up to 2 MB and requires Cloudinary configuration.
- Public event listing and event detail endpoints exist. Listing accepts paid/free type, one of four cities, date range, and sort filters.
- Organizers can list their events, create and edit events, review event applications, accept/reject applications, and check volunteers in with an 8-character code.
- Volunteers can apply to an event, list their applications, and retrieve their trust score and score history.
- Acceptance increments `filledCount` only while it remains below `headcount`; failed concurrent acceptance attempts release the claimed seat.
- Check-in records `attended` and adds 3 score points. Marking no-show records `noShow` and subtracts 20. The saved score is clamped to 0–100; a unique application index on `ScoreEvent` prevents duplicate score records.
- Zod validation is used by the server routes and a central Express error handler formats errors.
- The seed script creates two clearly identifiable demo accounts and two demo events.

### Client

- Authentication state is shared through one context. Login, registration, and Google sign-in commit the returned user before route redirection; versioned session requests prevent a late `/auth/me` refresh from replacing a newer sign-in. Logout clears the shared state immediately. The public navbar shows account controls for signed-in users and a neutral placeholder while `/auth/me` is loading. Three client unit tests cover stale refresh, immediate logout, and registration/Google response updates.
- React/Vite client routes exist for landing, public event discovery/detail, FAQ, informational/legal pages, login/register, forgot/reset password, and onboarding.
- Volunteer routes exist at `/app/events`, `/app/my-events`, `/app/my-events/:applicationId/card`, `/app/score`, `/app/profile`, and `/app/settings`. The older `/my-applications` and `/score` paths redirect to the new volunteer paths.
- Volunteer screens consume the profile, applications, and score APIs. They include loading, error/retry, empty, and populated states. The ID card QR is rendered on a white panel for scanning.
- Organizer routes exist at `/org`, `/org/events`, `/org/events/new`, `/org/events/:eventId/edit`, `/org/events/:eventId/applicants`, `/org/check-in`, `/org/events/:eventId/check-in`, and `/org/settings`. Older `/organizer/events...` event-list/create/applicants/check-in route paths remain available.
- The organizer overview derives event, pending-application, filled-spot, and checked-in-today counts from existing endpoints; it shows an error if a required endpoint fails. Navigation has overview, events, create event, check-in, and settings entries.
- Organizer events are available at `/org/events` in responsive card/table layouts. Create and edit use a four-step form and existing event CRUD endpoints. Category is explicitly unavailable because the current event model/API has no category field.
- Organizer applicant review is available at `/org/events/:eventId/applicants` with status/name filters, accept/reject actions, responsive mobile cards, a HeroUI Drawer details panel, and trust score where returned by the API. Applicant email is not rendered. Age, city, skills, photo, bio, and score history remain unavailable in the API response and are labelled accordingly.
- Organizer check-in is available at `/org/check-in` and `/org/events/:eventId/check-in`. It lists organizer events, shows counters derived from application statuses, supports QR/manual code check-in and no-show marking, attendee name search, and a five-item in-session result list. The scanner uses a controlled HeroUI Drawer with focus management and Escape/backdrop dismissal. No-show/check-in actions use the existing API routes.
- Organizer settings are available at `/org/settings`. Appearance and sign-out work; organization profile controls are disabled because there is no organization settings API/model.
- The mobile event-filter Drawer uses a styled `Drawer.Trigger` directly. The client source scan found this as the only HeroUI overlay `.Trigger` instance; it no longer nests a Button.
- Theme preference supports Light, Dark, and System (default System) through a shared `useTheme` store. It validates and stores the preference in local storage, synchronizes the resolved mode across `<html class="dark">`, `<html data-theme="dark">`, and CSS `color-scheme`, and follows OS changes while System is selected. The pre-paint script uses the same key and validation. Tailwind v4 `dark:` utilities follow the `.dark` class. HeroUI v3 is the installed component system.
- The client production build passed in the most recent run in this workspace session.
- HeroUI v3 foundation is installed with Tailwind CSS v4, Inter Variable, Space Grotesk Variable, and Lucide. The repository has a `.codex/config.toml` entry for the HeroUI React MCP server; the server is not callable in this session, so official HeroUI docs were used to verify component APIs.
- The public shell has a HeroUI mobile navigation drawer with labeled navigation, sign-in links, Escape/backdrop dismissal, and focus containment; desktop navigation remains inline.
- Volunteer and organizer shells retain their mobile bottom tabs and desktop navigation patterns; the organizer shell now has a controlled mobile navigation drawer and a collapsible desktop sidebar. The shared status Chip now covers the documented cancelled state and labels no-shows plainly.
- Shared layouts are lazy-loaded with their route groups to keep shell-only HeroUI overlays out of the initial JavaScript chunk.
- The Phase 1 repository scan found no `components.json`, shadcn source files, or direct shadcn/Radix/CVA/tailwind-merge dependencies, so there was nothing from shadcn to remove. Phase 1 build passed without Vite chunk warnings; lint exits 0 with 9 pre-existing warnings elsewhere; `git diff --check` passes. Server tests: 55 passed, 2 existing password-reset mock failures. Responsive browser, keyboard, Lighthouse, and screenshot checks are **unverified** because no supported browser is installed.
- Data-loading failures across public event lists/details, volunteer views, and organizer views use a shared accessible error panel with retry where retry is available. Form-submit errors remain inline with their forms.
- Empty states now include an inline decorative illustration; organizer data pages use the shared page skeleton while loading. Reduced-motion preferences suppress long animation and transition effects globally, including HeroUI skeleton motion; existing pulse placeholders also have a motion-reduce fallback.
- Applicant details and QR scanning use controlled HeroUI Drawers, which provide focus containment and keyboard dismissal. Shared HeroUI buttons route legacy `onClick` props through `onPress`; profile images now include intrinsic dimensions. The volunteer privacy copy matches what the applicant screen actually renders.
- Phase 6 verification in this session: client production build passed; lint exited 0 with 9 existing hook-related warnings; source scan found one directly styled Drawer trigger and no nested interactive trigger; `git diff --check` passed. Server tests reported 55 passed and the same 2 password-reset mock failures. Browser/keyboard/theme persistence/OS mode/QR scanning, Lighthouse, and screenshots remain **unverified** because no browser executable is installed.

## Partly done, unavailable, or unverified

- Volunteer cancellation is not implemented by the API. The My events Cancel control is disabled and marked “Coming soon.”
- Change password, account deletion, data download, notification preferences, and score appeals have no API endpoints. Related settings controls are disabled or informational.
- Settings cannot report the sign-in provider because the current user/profile APIs do not return it.
- The profile API does not return account `createdAt`; the volunteer profile therefore does not show a member-since date.
- Google sign-in requires both client `VITE_GOOGLE_CLIENT_ID` and server `GOOGLE_CLIENT_ID`; runtime configuration and the external Google flow are **unverified** here.
- Reset email delivery requires Brevo configuration. If sending fails, the route intentionally returns the neutral success message and clears the temporary reset token.
- Public/app views were not manually checked at the specified viewport sizes or keyboard-only. Lighthouse and README screenshots are **unverified** because Chrome/Chromium and Lighthouse are unavailable in this environment.
- `/org/settings` is implemented as a limited settings page (appearance/sign-out); organization name, description, email, and logo are unavailable because the current API has no organization settings model or endpoint.
- Overview totals require successful application-list requests for each of the organizer’s events. Large event counts may therefore make the overview request many calls; runtime performance is **unverified**.

## Known bugs and gaps

1. **Password-reset tests fail with the current mail-response mock.** `server/src/services/brevo.js` calls and logs `response.text()`. The auth tests’ mocked fetch response does not define `text()`. The mail call throws, the route clears the token, and two password-reset tests fail. The most recent test run in this session reported 55 passed and 2 failed (57 total). The real Fetch `Response.text()` path is not shown to fail by this mock issue, but its production behavior is **unverified**.
2. **Applicant API response contains volunteer email.** `GET /api/events/:id/applications` populates `name`, `email`, `role`, and `trustScore`. The Phase 5 organizer applicant UI does not display the email; the response field itself remains because Phase 5 does not change API behavior.
3. **Seed city and filter validation differ.** `server/src/seed.js` creates events in Pune, but `GET /api/events` only accepts Mumbai, Delhi, Bengaluru, or Chennai as a city filter. A Pune city filter is rejected.
4. **Seed accounts start without completed profiles.** The seed upserts do not set onboarding fields, while organizer actions require completed onboarding and volunteers need full profile completion to apply. Seed accounts need onboarding before those actions work.
5. **Brevo response content is written to server logs.** The current mail service logs the text returned by Brevo. The exact provider response content is **unverified**.
6. **No client test script is defined.** Automated tests are server-side only; client behavior beyond build/lint is **unverified** unless separately checked in a browser.

## Important files and folder structure

```text
AGENTS.md                                      Project rules, UI system, routes and phase requirements
client/
  package.json                                 Client scripts and dependencies
  .env.example                                 Client VITE_GOOGLE_CLIENT_ID template
  index.html                                   Vite document shell and pre-paint theme selection
  vite.config.js                               React/Tailwind Vite config and /api proxy to localhost:5000
  src/main.jsx                                 React entry, router and AuthProvider mount
  src/App.jsx                                  Lazy page imports, route table and protected-route checks
  src/index.css                                Tailwind, HeroUI, fonts, theme and base styles
  src/styles/theme.css                         HeroUI token/theme overrides
  src/api/client.js                            Axios client, cookie credentials and API error helper
  src/auth/AuthContext.jsx                     Session, login, register, onboarding, upload and logout calls
  src/auth/paths.js                            Role home paths
  src/hooks/useTheme.js                        Light/Dark/System preference persistence
  src/layouts/PublicLayout.jsx                 Public site shell
  src/layouts/AuthLayout.jsx                   Authentication shell
  src/layouts/VolunteerLayout.jsx              Volunteer sidebar, mobile tabs and account menu
  src/layouts/OrganizerLayout.jsx              Organizer shell/navigation
  src/pages/LandingPage.jsx                    Public landing page
  src/pages/AuthPage.jsx                       Login/register and Google sign-in button
  src/pages/ForgotPasswordPage.jsx             Password reset request form
  src/pages/ResetPasswordPage.jsx              Password reset form
  src/pages/OnboardingPage.jsx                 Three-step profile onboarding
  src/pages/ProfilePage.jsx                    Profile view/edit page
  src/pages/FaqPage.jsx                        FAQ content
  src/pages/HowItWorksPage.jsx                 How-it-works content
  src/pages/ForOrganizersPage.jsx               Organizer marketing page
  src/pages/LegalPage.jsx                      Terms/privacy placeholder content
  src/pages/ErrorPage.jsx                      General error page
  src/pages/NotFoundPage.jsx                   Not-found page
  src/pages/volunteer/EventsPage.jsx            Event discovery and filters
  src/pages/volunteer/EventDetailPage.jsx       Event detail and apply UI
  src/pages/volunteer/MyApplicationsPage.jsx    My events tabs and cards
  src/pages/volunteer/IdCardPage.jsx            Accepted application ID route
  src/pages/volunteer/ScorePage.jsx             Trust score/history page
  src/pages/volunteer/SettingsPage.jsx          Volunteer settings tabs
  src/pages/organizer/OrganizerEventsPage.jsx   Organizer event list
  src/pages/organizer/OverviewPage.jsx          Organizer overview and API-derived counts
  src/pages/organizer/CheckInEventsPage.jsx     Check-in event chooser
  src/pages/organizer/CreateEventPage.jsx       Organizer event create/edit stepper
  src/pages/organizer/ApplicantsPage.jsx        Organizer applicant review UI
  src/pages/organizer/CheckInPage.jsx           Organizer QR/manual check-in UI
  src/pages/volunteer/SettingsPage.jsx          Volunteer account, appearance, and privacy tabs
  src/pages/organizer/OrganizerSettingsPage.jsx Organizer appearance, sign-out, and unavailable organization settings
  src/components/Button.jsx                    HeroUI Button wrapper
  src/components/Input.jsx                     HeroUI Input wrapper with label/error markup
  src/components/Textarea.jsx                  HeroUI TextArea wrapper
  src/components/Card.jsx                      HeroUI Card wrapper
  src/components/Badge.jsx                     HeroUI Chip status badge
  src/components/EventCard.jsx                 Event listing card
  src/components/EventCardSkeleton.jsx         Event-card loading placeholder
  src/components/Avatar.jsx                    Profile image or initials fallback
  src/components/IdCard.jsx                    Event ID and QR presentation
  src/components/ScoreRing.jsx                 Trust score ring
  src/components/ProfileCompletionCard.jsx     API completion summary
  src/components/PageSkeleton.jsx              Reduced-motion-aware page skeleton
  src/components/EmptyState.jsx                Empty list presentation
  src/components/ErrorState.jsx                 Shared accessible data error and retry panel
  src/components/Logo.jsx                      CrewUp wordmark
  src/components/ThemeToggle.jsx               Light/Dark/System control
  src/components/PageHeader.jsx                Shared page heading
  src/components/PageSeo.jsx                   Document title/description helper
  src/components/PayBadge.jsx                  Free/paid event price label
  src/components/Spinner.jsx                   Loading indicator
  src/components/event-date.js                 Event date formatter
  src/assets/                                  Local image and template assets
server/
  package.json                                 Server scripts and dependencies
  .env.example                                 Server environment-variable template
  src/server.js                                Database connection and HTTP listener
  src/app.js                                   Express middleware, API mounts, production client serving and error route
  src/config/env.js                            Validated environment schema and dotenv loading
  src/config/db.js                             Mongoose connection
  src/middleware/auth.js                       Cookie JWT auth, role and profile-completion checks
  src/middleware/error-handler.js              Central HTTP error response handling
  src/models/User.js                           User schema
  src/models/Event.js                          Event schema
  src/models/Application.js                    Application schema and unique event/volunteer index
  src/models/ScoreEvent.js                     Score change schema and unique application index
  src/routes/auth.js                           Auth, onboarding, password recovery and photo routes
  src/routes/events.js                         Event discovery, organizer CRUD, apply and check-in routes
  src/routes/applications.js                   Organizer accept/reject and no-show routes
  src/routes/me.js                             Profile, volunteer applications and score routes
  src/services/profile-completion.js            Age/profile completion calculations
  src/services/score.js                        Score ledger and clamped trust-score update
  src/services/brevo.js                        Password-reset email delivery
  src/seed.js                                  Demo account/event seed script
  src/routes/auth.test.mjs                     Auth, password recovery and onboarding tests
  src/routes/events.test.mjs                   Event, application creation and check-in tests
  src/routes/applications.test.mjs             Organizer decision and no-show tests
  src/routes/me.test.mjs                        Profile and volunteer self-service tests
  src/middleware/auth.test.mjs                 Authentication/authorization middleware tests
  src/seed.test.mjs                            Demo seed script test
  src/production.test.mjs                      Production app behavior test
docs/STATUS.md                                 This repository status summary
```

## Data models

All four Mongoose schemas use timestamps, so `createdAt` and `updatedAt` are also stored.

### User

- `name` (required string), `email` (required, unique, lowercase string)
- `passwordHash` (optional, excluded from default queries), `googleSub` (optional, sparse unique, excluded from default queries)
- `role` (`organizer` or `volunteer`), `trustScore` (0–100, default 70)
- `mobile` (string, default empty), `gender` (`woman`, `man`, `nonBinary`, `preferNotToSay`, or empty), `city` (string)
- `dateOfBirth` (Date or null), `termsAcceptedAt` (Date or null), `privacyAcceptedAt` (Date or null)
- `skills` (string array), `profilePhotoUrl` (string), `bio` (string)
- `onboardingCompletedAt` (Date or null)
- `passwordResetTokenHash` (optional, excluded from default queries), `passwordResetExpiresAt` (optional, excluded from default queries)

### Event

- `organizerId` (required User reference), `title`, `description`, `city`, `venue`, `date`, `roleName`
- `headcount` (required integer, minimum 1), `filledCount` (integer, minimum 0, default 0)
- `pay` (number, minimum 0, default 0), `perks` (string array)

### Application

- `eventId` (required Event reference), `volunteerId` (required User reference)
- `status`: `applied`, `accepted`, `rejected`, `attended`, or `noShow` (default `applied`)
- `checkInCode` (string or null), `checkedInAt` (Date or null)
- Unique compound index on `eventId` + `volunteerId`

### ScoreEvent

- `volunteerId` (required User reference), `applicationId` (required Application reference, unique)
- `delta` (number), `reason` (`attended` or `noShow`)

## API routes

All routes are mounted under `/api`. Authenticated routes use the `crewup_token` cookie unless noted.

| Method | Route | Access and purpose |
| --- | --- | --- |
| `POST` | `/auth/register` | Public; create email/password account and cookie |
| `POST` | `/auth/login` | Public; sign in (rate limited) |
| `POST` | `/auth/google` | Public; Google ID-token sign-in |
| `POST` | `/auth/logout` | Clear auth cookie |
| `GET` | `/auth/me` | Authenticated current user |
| `POST` | `/auth/forgot-password` | Public; request neutral-response reset email (rate limited) |
| `POST` | `/auth/reset-password` | Public; consume token and set password (rate limited) |
| `POST` | `/auth/onboarding` | Authenticated; complete profile and policy acceptance |
| `POST` | `/auth/profile-photo` | Authenticated; upload JPG/PNG photo to Cloudinary |
| `GET` | `/events` | Public event list; optional `type`, `city`, `from`, `to`, `sort` query fields |
| `GET` | `/events/:id` | Public event detail |
| `GET` | `/events/mine` | Onboarded organizer; list own events |
| `POST` | `/events` | Onboarded organizer; create event |
| `PATCH` | `/events/:id` | Owning organizer; update event |
| `POST` | `/events/:id/apply` | Volunteer with complete profile; apply to event |
| `GET` | `/events/:id/applications` | Owning organizer; list event applicants |
| `POST` | `/events/:id/checkin` | Owning organizer; check in using `{ "code": "XXXXXXXX" }` |
| `PATCH` | `/applications/:id` | Onboarded organizer; accept or reject an applied application |
| `POST` | `/applications/:id/no-show` | Onboarded organizer; mark accepted application no-show |
| `GET` | `/me/profile` | Authenticated; own profile and completion summary |
| `PATCH` | `/me/profile` | Authenticated; update allowlisted profile fields |
| `GET` | `/me/applications` | Onboarded volunteer; own applications and populated event details |
| `GET` | `/me/score` | Onboarded volunteer; current score and score history |

There is no volunteer cancellation, password-change, account-delete, notification-preference, data-export, or score-appeal route in the current server.

## Environment variables

`server/src/config/env.js` loads the repository-root `.env` if present; otherwise it tries `server/.env`. The client and server each have an `.env.example` template.

| Variable | Requirement/default | Use |
| --- | --- | --- |
| `MONGODB_URI` | Required; valid URL | MongoDB connection |
| `JWT_SECRET` | Required; at least 32 characters | Signs/verifies auth cookies |
| `PORT` | Optional; default `5000` | Express listener |
| `CLIENT_BASE_URL` | Optional; default `http://localhost:5173` | Base URL used to form reset links |
| `GOOGLE_CLIENT_ID` | Optional | Server-side Google token audience; Google endpoint returns 503 when absent |
| `CLOUDINARY_CLOUD_NAME` | Optional as a variable; all Cloudinary values required for upload | Cloudinary profile photos |
| `CLOUDINARY_API_KEY` | Optional as a variable; all Cloudinary values required for upload | Cloudinary profile photos |
| `CLOUDINARY_API_SECRET` | Optional as a variable; all Cloudinary values required for upload | Cloudinary profile photos |
| `BREVO_API_KEY` | Optional | Brevo reset email; delivery is unavailable without it |
| `BREVO_SENDER_EMAIL` | Optional; if set, must be email-formatted | Brevo sender; required with API key to deliver email |
| `BREVO_SENDER_NAME` | Optional; default `CrewUp` | Brevo sender name |
| `NODE_ENV` | Read directly from process environment; not part of the Zod env schema | Enables production static serving and secure auth cookie |
| `VITE_GOOGLE_CLIENT_ID` | Optional client build variable | Enables Google Identity Services button in the client |

The Vite development server proxies `/api` to `http://localhost:5000`.

## Run locally

```sh
cd server
npm install
npm run dev
```

In a second terminal:

```sh
cd client
npm install
npm run dev
```

Provide `MONGODB_URI` and `JWT_SECRET` before starting the server. For demo records, run `npm run seed` from `server`; the seeded records are demo data.

## Tests and checks

```sh
cd server
npm test
```

The server uses Vitest and MongoMemoryServer in its tests. The latest Task 1 run completed with **55 passed, 2 failed, 57 total**; both failures are the password-reset response-mock issue listed above. The event, application, onboarding, and score test files passed in that run.

Client commands:

```sh
cd client
npm run build
npm run lint
```

The client `npm test` command runs Node tests for race-safe authentication session updates; all 3 passed in Task 1. `npm run build` passed without warnings. `npm run lint` exits successfully with existing hook-related warnings. Browser checks for login/register/logout/session refresh at desktop and 360px, keyboard behavior, Lighthouse, and screenshots are **unverified** because the environment has no Chrome/Chromium executable. README screenshots were not generated.
