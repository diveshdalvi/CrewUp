# CrewUp
MERN app in JavaScript. /client = React + Vite + Tailwind. /server = Express + Mongoose.

## Roles
organizer, volunteer (chosen at registration; volunteers confirm they are 18+)

## Models
- User: name, email (unique), passwordHash, role, trustScore (default 70)
- Event: organizerId, title, description, city, venue, date, roleName, headcount, filledCount, pay, perks
- Application: eventId, volunteerId, status (applied|accepted|rejected|attended|noShow), checkInCode, checkedInAt. Unique on eventId + volunteerId
- ScoreEvent: volunteerId, applicationId (unique), delta, reason

## API (prefix /api)
- POST /auth/register, /auth/login, /auth/logout; GET /auth/me
- GET /events, GET /events/:id; POST, PATCH /events (owning organizer)
- POST /events/:id/apply (volunteer)
- GET /events/:id/applications (owning organizer)
- PATCH /applications/:id (accept or reject, owning organizer)
- POST /events/:id/checkin {code}; POST /applications/:id/no-show
- GET /me/applications, GET /me/score

## Rules
- JWT in an httpOnly, sameSite=lax cookie
- Validate every input with Zod; one central error handler
- Never let filledCount exceed headcount
- Attended: +3. No-show: -20. Keep score between 0 and 100
- Never score the same application twice
- Never return passwordHash

## Way of working
Plan first. One small feature at a time. No new libraries without asking. Write tests for each API.

## UI rules
- Mobile-first: design for 360px wide, then adapt with Tailwind md: and lg:
- Volunteer pages are phone-first; organizer pages are laptop-first but must work on phones
- Volunteer navigation: bottom bar (Events, My applications, Score)
- Organizer navigation: sidebar on laptop, top menu on phone
- Applicants: table on laptop, cards on phone
- No horizontal scrolling; tap targets at least 44px high
- Colors: indigo #4338CA (primary), amber #F59E0B (accent), background #F8FAFC
- Status: green, amber or red, always with a text label
- Rounded 8px cards, consistent spacing, one primary button per screen
- Every list has loading, empty and error states
- Every input has a label and shows its error below it
- Reuse shared components: Button, Input, Card, Badge, Spinner, EmptyState
- Use Tailwind only; no new UI libraries without asking