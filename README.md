# CrewUp

> Work the events you love. Build a record organizers trust.

CrewUp is a MERN-stack web app that helps event organizers recruit and manage volunteers for gaming, music, tech and hackathon events, and helps young adults find opportunities and build a reliable track record.

## Table of contents

1. [Project description](#1-project-description)
2. [Features and functionality](#2-features-and-functionality)
3. [Technologies used](#3-technologies-used)
4. [Application architecture](#4-application-architecture)
5. [Setup and installation](#5-setup-and-installation)
6. [Running the application](#6-running-the-application)
7. [Screenshots and demo](#7-screenshots-and-demo)
8. [AI development experience (Code0)](#8-ai-development-experience-code0)
9. [Code0 tasks](#9-code0-tasks)
10. [Testing](#10-testing)
11. [API overview](#11-api-overview)
12. [Known limitations](#12-known-limitations)
13. [Future work](#13-future-work)

---

## 1. Project description

### The problem
Event teams usually recruit volunteers through WhatsApp messages, Instagram stories and Google Forms. For organizers this is slow, inconsistent and manual, with no way to verify who applies or to see their past reliability. For volunteers, especially newcomers, opportunities are easy to miss and there is no record of the work they have done.

### The solution
CrewUp gives both sides one place to work:
- Organizers post events with a role and headcount, review applicants, accept them, and check them in on the day.
- Volunteers apply to events, receive a QR check-in code, and build a trust score that organizers can see.

### Who it is for
- **Organizers:** college fest committees, tech communities, hackathon and event teams.
- **Volunteers:** adults (18+) who want paid or free volunteering, perks, and experience in coordination, communication and teamwork.

---

## 2. Features and functionality

### Accounts and roles
- Registration and login with email and password (hashed passwords, JWT in an HTTP-only cookie)
- Google sign-in (needs a Google client ID, see [setup](#5-setup-and-installation))
- Password reset by email (needs a Brevo account)
- Two roles, **organizer** and **volunteer**, with role-based access on both server and client
- Onboarding form: name, mobile, gender, city, date of birth (18+ is enforced on the server), optional skills and bio, terms and privacy acceptance
- Profile view and edit, with a profile-completion percentage that gates applying

### Events
- Organizers create, edit and list their events, each with a role, headcount, date, venue, city, and pay or perks
- Volunteers browse events and open event details; every event shows the organizer's name
- Filters by free/paid, city (Mumbai, Delhi, Bengaluru, Chennai), date range and sort order

### Applications
- Volunteers apply once per event; duplicates are blocked
- Organizers review applicants in a filterable list with a details drawer, then accept or reject them
- **Seats cannot be overfilled:** accepting a volunteer claims a seat with a single atomic database update, and a failed concurrent attempt releases the seat

### Check-in and attendance
- Each accepted volunteer gets an 8-character check-in code and a QR code on their ID card
- Organizers check volunteers in by typing the code or scanning the QR, and can mark no-shows
- Organizer check-in page shows live counters and the latest results

### Trust score
- Every volunteer starts at 70, on a scale of 0 to 100
- Checking in adds 3 points; a no-show subtracts 20
- Each change is stored as a separate score entry with its reason, and a unique index prevents scoring the same application twice
- Volunteers see their score and history; organizers see the score when reviewing applicants

### Interface and quality
- Responsive layouts: bottom tab bar for volunteers on phones, sidebar for organizers on laptops
- Light, dark and system themes, saved in the browser
- Loading, empty and error states with retry, reduced-motion support
- Zod validation on server routes and one central error handler

---

## 3. Technologies used

| Layer | Technology |
| --- | --- |
| Database | MongoDB (Atlas), Mongoose |
| Back end | Node.js, Express |
| Front end | React, Vite, React Router, Tailwind CSS v4 |
| UI components | HeroUI v3, Lucide icons |
| Validation | Zod |
| Authentication | JWT in an HTTP-only cookie, hashed passwords, Google Identity Services, google-auth-library |
| Security | helmet, rate limiting on sensitive routes, secure cookies in production |
| Email | Brevo transactional API (password reset) |
| Testing | Vitest, MongoMemoryServer, Node test runner (client) |
| Tooling | Git and GitHub, VS Code, Code0, Codex, Claude (planning documents) |

---

## 4. Application architecture

```mermaid
flowchart LR
  subgraph Client["React client (Vite)"]
    Pub[Public pages]
    Vol[Volunteer screens]
    Org[Organizer screens]
    Auth[Auth context]
  end
  subgraph Server["Express API"]
    MW[Auth and role middleware]
    R[Routes: auth, events, applications, me]
    Svc[Services: score, profile completion, mail]
    Err[Central error handler]
  end
  DB[(MongoDB)]
  Google[Google sign-in]
  Brevo[Brevo email]
  Pub & Vol & Org --> Auth
  Auth -->|HTTP /api, cookie| MW
  MW --> R --> Svc
  R & Svc --> DB
  R -.-> Google
  Svc -.-> Brevo
  R -.errors.-> Err
```

### Folder structure
```
CrewUp/
├── client/
│   └── src/
│       ├── api/            axios client
│       ├── auth/           auth context and role paths
│       ├── components/     shared UI components
│       ├── hooks/          theme hook
│       ├── layouts/        public, auth, volunteer, organizer shells
│       ├── pages/          public pages, volunteer/, organizer/
│       └── styles/         theme tokens
├── server/
│   └── src/
│       ├── config/         env validation, database connection
│       ├── middleware/     auth, roles, central error handler
│       ├── models/         User, Event, Application, ScoreEvent
│       ├── routes/         auth, events, applications, me (with tests)
│       ├── services/       score ledger, profile completion, public organizer, mail
│       ├── app.js          Express app (exported separately for tests)
│       ├── server.js       listener
│       └── seed.js         demo data
├── docs/                   STATUS.md and screenshots
├── AGENTS.md               context file for AI coding agents
└── README.md
```

### Data model
| Collection | Purpose and key fields |
| --- | --- |
| `users` | Role, profile fields (mobile, gender, city, date of birth, skills, bio, photo URL), terms acceptance, cached `trustScore` (0 to 100) |
| `events` | Organizer reference, title, description, city, venue, date, role name, `headcount`, `filledCount`, pay, perks |
| `applications` | One per volunteer per event (unique index); status `applied`, `accepted`, `rejected`, `attended` or `noShow`; check-in code and time |
| `scoreEvents` | Append-only history of score changes: delta and reason, unique per application |

### Key design decisions
- **No overfilled events:** acceptance increases `filledCount` only while it is below `headcount`, in one atomic update, so two simultaneous accepts cannot take the last seat.
- **Auditable trust score:** every change is recorded as a score entry, and a unique index per application prevents double scoring. The saved score is clamped to 0 to 100.
- **Separated back end:** routes, services, middleware, models and config live in separate modules, and the Express app is exported separately from the listener so tests run without opening a port.
- **Server-side authorization:** role, ownership and profile-completion checks are enforced by the server; the client only hides controls.
- **Safe public data:** events expose only an allowlisted organizer object (`id`, `displayName`, `photo`), and password hashes are excluded from user queries.
- **Race-safe sessions on the client:** a single auth context commits login, registration and logout results immediately, and ignores stale refresh responses.

---

## 5. Setup and installation

### Prerequisites
- Node.js v24.15.0 and npm
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or a local MongoDB)
- Git

### Steps
```bash
git clone https://github.com/diveshdalvi/CrewUp.git
cd CrewUp

# server
cd server
npm install
cp .env.example .env     # then fill in the values below

# client
cd ../client
npm install
cp .env.example .env     # only needed for Google sign-in
```

### Environment variables

`server/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | Random string of at least 32 characters, used to sign login cookies |
| `PORT` | no | API port, default `5000` |
| `CLIENT_BASE_URL` | no | Front-end address used in reset links, default `http://localhost:5173` |
| `GOOGLE_CLIENT_ID` | for Google sign-in | OAuth Web client ID from Google Cloud Console |
| `BREVO_API_KEY` | for password reset | Brevo API key |
| `BREVO_SENDER_EMAIL` | for password reset | Sender address verified in Brevo |
| `BREVO_SENDER_NAME` | no | Sender name, default `CrewUp` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | profile photos | Currently not working, see [known limitations](#12-known-limitations) |

`client/.env`

| Variable | Description |
| --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Same Google client ID, enables the Google button |

The app runs without the optional variables; the features that need them are simply unavailable. Never commit `.env` files.

---

## 6. Running the application

### Development
Run these in two terminals:
```bash
# terminal 1: API on http://localhost:5000
cd server
npm run start

# terminal 2: app on http://localhost:5173
cd client
npm run dev
```
The Vite dev server proxies `/api` to the API.

### Demo data and logins
```bash
cd server/src
npm run seed
```
This creates two demo accounts and two demo events.

| Role | Email | Password |
| --- | --- | --- |
| Organizer | organizer@crewup.demo | CrewUpDemo2026! |
| Volunteer | volunteer@crewup.demo | CrewUpDemo2026! |

The demo accounts start without a completed profile. On first login, finish the onboarding form (organizers need it to create events, volunteers need a complete profile to apply).

### Typical walkthrough
1. Log in as the organizer, complete onboarding, and create an event.
2. Log in as the volunteer, complete the profile, and apply to the event.
3. As the organizer, open the event's applicants and accept the volunteer.
4. As the volunteer, open the ID card to see the QR code and check-in code.
5. As the organizer, open check-in and enter or scan the code.
6. As the volunteer, open the score page to see the new score and its reason.

### Production build
```bash
cd client
npm run build
cd ../server
NODE_ENV=production npm start
```
In production mode the Express server serves the built client from `client/dist` and sets secure cookies.

---

## 7. Screenshots and demo

| Screen | Screenshot |
| --- | --- |
| Home / events list | [Home View](docs/screenshots/events.png) |
| Event detail | [Event Details](docs/screenshots/event_detail.png) |
| Volunteer: my events and QR code | [My Event](docs/screenshots/myevent.png) |
| Volunteer: trust score | [Trust Score](docs/screenshots/trust_score.png) |
| Organizer: create event | [Create Event](docs/screenshots/create_event.png) |
| Organizer: applicants | [Applicants](docs/screenshots/applicants.png) |
| Organizer: check-in | [Check-in](docs/screenshots/checkin.png) |
| Phone view | [Phone View](docs/screenshots/phone_view.png) |

---

## 8. AI development experience (Code0)

### Tools and how they were used
- **Code0** (VS Code extension) with **Codex** as its AI provider. Code0 does not include its own agent; it runs on a coding agent installed on your machine, which in this project was Codex.
- **Codex** run inside Code0.
- **Claude** (chat assistant) for the planning documents (requirements, technical design, data schema, implementation plan) and for drafting the prompts I gave to the coding agents. I reviewed and edited these myself.

### Honest summary of Code0 usage
I used Code0 mainly at the start of the project, for planning and for the first backend task. I then did most of the building with Codex directly, driven by a repository `AGENTS.md` file and a `docs/STATUS.md` file that the agent kept up to date. Part of the reason was practical: Code0 could not find my local repository at first (see task 3), which cost time, and its agent workflows depend on the same Codex usage allowance as running Codex directly.

### Workflow
1. Write the plan first: requirements, schema and a phased implementation plan, before generating any code.
2. Keep the rules in `AGENTS.md` (models, routes, validation, scoring rules, UI system) so each agent session starts with the same context.
3. Ask the agent for a plan, approve it, then build one small feature at a time.
4. Run the tests and the app, review the changes, and commit.
5. Have the agent record what is done, broken or unverified in `docs/STATUS.md`, and use that file to keep the README honest.

### What I verified myself
- I ran the app in the browser and reported the bugs I found: the theme toggle stuck in dark mode, a nested-button error in the filter drawer, the navbar not updating after the first login, and profile photo upload failing. These were then fixed, or documented as limitations.
- I read the agent's plan before approving it and checked the changes against my own requirements and schema.
- I kept the claims in this README limited to what the code and tests show, and listed the rest as known limitations.

### What did not work, and what I learned
- Cloudinary photo upload still fails (see limitations).
- Agent-generated code and the agent's own status notes both need checking. Several features were reported as implemented but could only be called verified after running them.
- Small, ordered tasks with an agreed plan worked far better than asking for a whole feature set at once.

---

## 9. Code0 tasks

| # | Task | How Code0 helped | What I verified myself | Outcome |
| --- | --- | --- | --- | --- |
| 1 | Plan the folder structure and build order | Code0 chat, running on Codex and set to ask before acting, proposed the project structure and build plan from `AGENTS.md` | Compared the proposal with my own requirements, data models and route list before approving anything | The `client/` and `server/` structure and the phase order were used |
| 2 | Express server foundation | Code0 Tasks turned the request into a written plan (context, approach, verification, rollback, done-when) that I approved before any code changed: Express app, MongoDB connection, environment config, central JSON error handler, app exported separately from the listener | Read the plan and checked it required the app to be importable by tests; confirmed the foundation later ran and was covered by the server tests | `app.js`, `server.js`, `config/env.js` and the error handler are the base the rest of the API was built on |
| 3 | Connecting the repository to Code0 | The first run stopped with "CrewUp isn't checked out", and a clone attempt failed because the folder already existed | Ran `git remote -v`, found the Code0 side was pointing at a repository address that did not match my folder, and corrected the remote | Local folder and GitHub repository matched, so tasks could proceed. Lesson: check the repository link before trusting an agent run |

Other implementation work (authentication, events, applications, check-in, scoring, the HeroUI interface and the bug fixes) was done with Codex outside Code0, as described in section 8.

---

## 10. Testing

### Automated
```bash
cd server && npm test      # API tests (Vitest, in-memory MongoDB)
cd client && npm test      # session-state unit tests
cd client && npm run build # production build
cd client && npm run lint
```

- **Server:** covers authentication and role checks, onboarding and profile rules, event listing and filters, event creation and ownership, applying and duplicate blocking, accepting without overfilling, check-in and no-show scoring, the score ledger, profile endpoints, organizer data allowlisting, the seed script and production mode.
- **Client:** three tests cover a late session refresh not overwriting a newer sign-in, logout clearing state immediately, and registration and Google responses updating the session.
- **Latest run:** server 55 passed and 2 failed (57 total). Both failures are in the password-reset tests, caused by the mocked mail response not providing a `text()` method; the application code is not shown to be at fault, but real email delivery has not been verified. Client tests and the production build pass; lint reports 9 existing React hook warnings.

### Manual
I walked through the main flow in the browser: register, onboarding, create event, apply, accept, check in, view score, plus theme switching and login/logout.

### Bugs found and fixed
- **Theme toggle stuck in dark mode:** the theme was not applied consistently across the document class, the `data-theme` attribute and the browser color scheme. One shared theme store now drives all three and follows the system setting.
- **Nested buttons in the mobile filter drawer:** a button was placed inside a drawer trigger that already renders a button, producing a console error. The trigger is now styled directly.
- **Navbar not updating after login:** the session was committed after navigating. The auth state now updates from the login response before the redirect, and stale refreshes are ignored.

---

## 11. API overview

All routes are under `/api`. Authenticated routes use the `crewup_token` cookie.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | public | Create account |
| POST | `/auth/login` | public | Log in (rate limited) |
| POST | `/auth/google` | public | Google sign-in |
| POST | `/auth/logout` | logged in | Log out |
| GET | `/auth/me` | logged in | Current user |
| POST | `/auth/forgot-password` | public | Request reset email (rate limited) |
| POST | `/auth/reset-password` | public | Set a new password with a reset token |
| POST | `/auth/onboarding` | logged in | Complete profile and accept policies |
| POST | `/auth/profile-photo` | logged in | Upload profile photo (currently failing) |
| GET | `/events` | public | List events (`type`, `city`, `from`, `to`, `sort`) |
| GET | `/events/:id` | public | Event details with organizer |
| GET | `/events/mine` | organizer | Own events |
| POST | `/events` | organizer | Create event |
| PATCH | `/events/:id` | owning organizer | Edit event |
| POST | `/events/:id/apply` | volunteer | Apply |
| GET | `/events/:id/applications` | owning organizer | List applicants |
| POST | `/events/:id/checkin` | owning organizer | Check in by code |
| PATCH | `/applications/:id` | organizer | Accept or reject |
| POST | `/applications/:id/no-show` | organizer | Mark no-show |
| GET | `/me/profile` | logged in | Own profile and completion |
| PATCH | `/me/profile` | logged in | Update profile |
| GET | `/me/applications` | volunteer | My applications |
| GET | `/me/score` | volunteer | My score and history |

---

## 12. Known limitations

- **Profile photo upload does not work.** Cloudinary rejects the upload with HTTP 403, which the API reports as a 502. The cause is not resolved; Cloudinary describes a 403 as a refused request even when credentials are valid, for example because of account or upload restrictions. Until fixed, profiles show initials instead of a photo.
- **Not browser-verified:** camera QR scanning on a real device, keyboard-only navigation, Lighthouse scores, and the full layout at every screen size. The Google sign-in flow and real email delivery depend on external accounts and were not verified end to end.
- **Two password-reset tests fail** because of a test mock (see [Testing](#10-testing)).
- **Applicant list response includes the volunteer's email.** The organizer screen does not display it, but the API field should be removed or restricted.
- **Applicant details are limited** to name, score and status; age, city, skills, bio and photo are not yet shown to organizers.
- **No volunteer cancellation.** The Cancel control is disabled and marked "Coming soon". Change password, account deletion, data download, notification preferences and score appeals are also unavailable, and the organizer settings page only offers appearance and sign-out.
- **Seed data:** demo accounts need onboarding before use, and the demo events are in Pune, which is not one of the four filterable cities.
- **No event categories** beyond free/paid, and no organization profile.
- No payments or payouts; pay is shown as information only. No chat, admin console, email verification, mobile-number verification or identity checks.
- A server crash between claiming a seat and updating the application could leave a seat counted without an assignment.
- The organizer overview makes one request per event to total applications, which may be slow with many events.
- Client automated tests cover only session handling; the interface is otherwise tested by hand.

---

## 13. Future work

- Fix profile photo upload, and add volunteer cancellation with score rules
- Richer applicant profiles for organizers, and event categories
- Online payments and payouts to volunteers after an event
- Event chat and group messaging
- Admin console for verification, disputes and score appeals
- Volunteer mobile app with geofenced attendance
- Identity and age verification suitable for production
- Certificates and skill badges

---

## Author

**Divesh Krishna Dalvi** · [GitHub](https://github.com/diveshdalvi) · [LinkedIn](https://www.linkedin.com/in/divesh-dalvi/) · [dalvidivesh1@gmail.com](mailto:dalvidivesh1@gmail.com)