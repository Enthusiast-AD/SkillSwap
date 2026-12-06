# Peersy

Peersy is a peer-to-peer skill exchange platform built for 1:1 live learning. Members can swap skills directly at zero credit cost or book sessions using community credits billed strictly by elapsed classroom minutes.

## Features

- **Dual Exchange Modes**: Book sessions via **Direct Barter** (1-for-1 skill swap, 0 credits) or **Credit Escrow** (60 starting credits per user, `1 credit/min` billed on actual LiveKit room duration with automatic refunds for unused minutes).
- **Skill Discovery & Smart Matching**: Manage `TEACH` and `LEARN` skill profiles with atomic skill syncing, discover complementary peers, and search skills ranked by `exact > prefix > substring` match (excluding suspended accounts).
- **Scheduling & Session Chat**: Configure recurring weekly availability slots, propose and respond to meeting times inline, exchange persistent session messages with unread counters, receive in-app notifications, and get automated session reminders via Resend email.
- **Built-in LiveKit 1:1 Video Classroom**: Browser-based video rooms opening 10 minutes before scheduled start (with a 15-minute grace buffer), camera/microphone pre-join check, screen sharing, persistent room chat, and webhook-verified duration tracking (`/api/livekit/webhook`).
- **Reviews & Moderation**: Post-session 1–5 star ratings and comments, organizer no-show reporting, and an admin review queue with automated warning and account-suspension enforcement.
- **Auth & Transactional Integrity**: Email/password registration and Google OAuth 2.0 (hash-fragment `#token` handoff), JWT authentication with live account status checks, Helmet security headers, strict CORS allowlisting, rate limiting, `express-validator` input validation, and PostgreSQL row-level locking (`SELECT ... FOR UPDATE`) for credit escrow and session transitions.
- **API Documentation & Syndication**: Interactive OpenAPI / Swagger UI at `/api/docs`, static reference in [API_DOCUMENTATION.md](API_DOCUMENTATION.md), and an RSS feed of latest skills at `/api/feeds/skills.rss`.

## Tech Stack

### Client (`client/`)
- **Core**: React 18, TypeScript, Vite 6, React Router v7
- **Styling & Motion**: Tailwind CSS v4, Motion, Torph, BorderBeam, custom CSS transition tokens (`src/styles/transitions.css`)
- **UI & Icons**: Radix UI primitives (`Avatar`, `Dialog`, `Label`, `Slot`), Lucide React, Sonner
- **Video & Networking**: `@livekit/components-react`, `livekit-client`, Axios

### Backend (`backend/`)
- **Runtime & Framework**: Node.js (ESM), Express 5
- **Database & ORM**: PostgreSQL, Prisma ORM v7 (`@prisma/adapter-pg`)
- **Auth & Security**: Passport.js (`passport-google-oauth20`), `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `express-validator`
- **Integrations & Docs**: `livekit-server-sdk`, Resend (`resend`), Swagger (`swagger-jsdoc`, `swagger-ui-express`)

## Getting Started

### Prerequisites

- Node.js v18+
- [pnpm](https://pnpm.io/) (v10+ recommended)
- PostgreSQL 14+

### 1. Clone the Repository

```bash
git clone https://github.com/Enthusiast-AD/SkillSwap.git
cd SkillSwap
```

### 2. Backend Setup

```bash
cd backend
pnpm install
cp .env.example .env
```

Configure `backend/.env` (see `backend/.env.example` for defaults and notes):

| Category | Variables | Notes |
|---|---|---|
| Core & Database | `PORT`, `NODE_ENV`, `DATABASE_URL`, `DB_SSL_REJECT_UNAUTHORIZED` | PostgreSQL connection string; set `NODE_ENV=production` in production |
| Auth & URLs | `JWT_SECRET`, `CLIENT_URL`, `SITE_URL` | `JWT_SECRET` must be 32+ chars in production; `CLIENT_URL` controls CORS and OAuth redirects |
| Admin Bootstrap | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Seeds or updates the admin account on server startup |
| Google OAuth | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional; Google login routes stay guarded if unset |
| LiveKit Video | `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `LIVEKIT_URL` | Point LiveKit webhooks to `<backend-url>/api/livekit/webhook` |
| Email (Resend) | `RESEND_API_KEY`, `MAIL_FROM` | Used for session reminders and notifications |

Generate the Prisma client, apply database migrations, and start the API server:

```bash
pnpm db:generate
pnpm db:migrate
pnpm dev
```

The backend runs on `http://localhost:8000` (Swagger UI at `http://localhost:8000/api/docs`).

### 3. Frontend Setup

```bash
cd client
pnpm install
cp .env.example .env
```

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:8000/api
VITE_LIVEKIT_URL=wss://your-project.livekit.cloud
```

Start the development server or create a production build:

```bash
pnpm dev
pnpm build
```

The frontend runs on `http://localhost:5173`.

## Project Structure

```text
.
├── API_DOCUMENTATION.md          # Static REST API endpoint reference
├── backend/
│   ├── controllers/              # Route handlers (auth, users, skills, sessions, chat, availability, notifications, admin, feeds, LiveKit webhook)
│   ├── db/                       # PostgreSQL / Prisma client connection
│   ├── middlewares/              # JWT auth, admin guard, rate limiter, validators
│   ├── prisma/                   # schema.prisma and database migrations
│   ├── routes/                   # Express route modules
│   ├── services/                 # Credits escrow, email, notifications, reminders, admin bootstrap
│   ├── utils/                    # ApiError, ApiResponse, asyncHandler
│   ├── index.js                  # Express app entry point and error handler
│   ├── passport.js               # Google OAuth 2.0 strategy
│   └── swagger.js                # OpenAPI specification
├── client/
│   ├── public/                   # Static assets, favicons, manifest, robots, sitemap
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/       # Shared chrome, landing stage demos, scheduler, UI primitives
│   │   │   ├── context/          # AuthContext provider
│   │   │   ├── pages/            # Auth, landing, dashboard/, meet/, and knowledge/ views
│   │   │   └── services/         # Axios API client and interceptors
│   │   ├── assets/peers/         # Local WebP peer portraits for landing demos
│   │   ├── styles/               # Tailwind layers, theme tokens, fonts, transitions.css
│   │   └── main.tsx              # React entry point
│   ├── index.html
│   ├── pnpm-workspace.yaml
│   └── vite.config.ts
└── readme.md
```

## API Overview

| Mount Path | Purpose |
|---|---|
| `/api/auth` | Registration, login, and Google OAuth endpoints |
| `/api/users` | Authenticated user profile, password updates, and public peer profiles |
| `/api/skills` | Ranked skill search and matching discovery |
| `/api/sessions` | Session lifecycle, credit/barter acceptance, reviews, no-show reports, LiveKit tokens, chat messages, and time proposals |
| `/api/availability` | Weekly recurring availability slot management |
| `/api/notifications` | In-app notifications and read status |
| `/api/admin` | Moderation queue, no-show report review, and user suspension management |
| `/api/feeds/skills.rss` | RSS feed of recently added skills |
| `/api/livekit/webhook` | Raw-body verified LiveKit room lifecycle webhook |
| `/api/docs` | Interactive Swagger UI |

## Contributing

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Keep changes focused and verify builds (`cd client && pnpm build`) before committing.
3. Open a pull request against `main`.

## License

ISC
