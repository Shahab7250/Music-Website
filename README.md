![Bajao banner](assets/banner.png)

# Bajao — Music Streaming Web App

A full-stack music streaming platform where users can discover, upload, and organize music. Artists can upload tracks and albums; listeners can stream, like, and build playlists. Backed by the Jamendo API for additional track discovery.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, Zustand, Howler.js, React Router v7 |
| Backend | Node.js, Express 5, Mongoose (MongoDB) |
| Auth | JWT (access + refresh tokens via HTTP-only cookies) |
| Storage | ImageKit (audio files + cover art) |
| Music API | Jamendo API (external track discovery) |

---

## Project Structure

```
Music Website/
├── server.js                  # Entry point — connects DB and starts server
├── src/
│   ├── app.js                 # Express app setup (middleware, routes)
│   ├── controllers/           # Route handler logic
│   ├── routes/                # Route definitions
│   ├── models/                # Mongoose schemas (User, Music, Album, Playlist)
│   ├── middlewares/           # Auth guard, error handler
│   ├── services/              # Jamendo API, ImageKit storage
│   ├── validators/            # express-validator rules
│   ├── utils/                 # asyncHandler wrapper
│   └── db/                    # MongoDB connection
├── frontend/
│   ├── src/
│   │   ├── pages/             # Home, Login, Register, Upload, Profile, Playlist
│   │   ├── components/        # Navbar, Sidebar, Player, MusicCard, ProtectedRoute
│   │   ├── store/             # Zustand stores (authStore, playerStore)
│   │   └── api/               # Axios instance
│   └── dist/                  # Production build output
└── scripts/
    └── cleanup-test-songs.js  # Utility to remove test data
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- [ImageKit](https://imagekit.io) account
- [Jamendo](https://developer.jamendo.com) developer account

### 1. Clone the repository

```bash
git clone <repo-url>
cd "Music Website"
```

### 2. Configure environment variables

Copy the example file and fill in your credentials:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit private key |
| `JAMENDO_CLIENT_ID` | Jamendo API client ID |
| `FRONTEND_URL` | Frontend origin for CORS (default: `http://localhost:5173`) |
| `PORT` | Backend port (default: `3000`) |

Also create `frontend/.env`:

```
VITE_API_URL=http://localhost:3000
```

### 3. Install dependencies

```bash
# Backend
npm install

# Frontend
cd frontend && npm install
```

### 4. Run in development

```bash
# Terminal 1 — backend (with hot reload)
npm run dev

# Terminal 2 — frontend
cd frontend && npm run dev
```

Backend runs on `http://localhost:3000`, frontend on `http://localhost:5173`.

### 5. Build for production

```bash
cd frontend && npm run build
```

The built assets are output to `frontend/dist/`.

---

## API Reference

All routes are prefixed with `/api`.

### Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | No | Register a new user |
| POST | `/login` | No | Login and receive tokens |
| POST | `/logout` | User | Logout and clear cookies |
| POST | `/refresh-token` | No | Refresh access token |
| GET | `/profile` | User | Get current user profile |
| POST | `/follow/:artistId` | User | Follow an artist |

### Music — `/api/music`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/upload` | Artist | Upload a track (multipart: `music`, `cover`) |
| POST | `/album` | Artist | Create an album |
| GET | `/` | User | List all tracks |
| GET | `/albums` | User | List all albums |
| GET | `/albums/:albumId` | User | Get album with tracks |
| GET | `/my-uploads` | Artist | Get own uploaded tracks |
| POST | `/:musicId/like` | User | Toggle like on a track |
| POST | `/:musicId/play` | User | Increment play count |

### Playlists — `/api/playlist`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/` | User | Create a playlist |
| GET | `/` | User | Get own playlists |
| GET | `/:playlistId` | User | Get playlist with tracks |
| DELETE | `/:playlistId` | User | Delete a playlist |
| POST | `/:playlistId/add/:musicId` | User | Add track to playlist |
| DELETE | `/:playlistId/remove/:musicId` | User | Remove track from playlist |

### Jamendo — `/api/jamendo`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/tracks` | User | Browse Jamendo tracks |
| GET | `/tracks/:trackId` | User | Get a single Jamendo track |
| GET | `/genres` | User | List available genres |

> **Auth levels:** `User` = any logged-in user · `Artist` = user with artist role

---

## Frontend Pages

| Route | Page | Access |
|---|---|---|
| `/` | Home — browse all music | Protected |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/upload` | Upload track/album | Artist only |
| `/profile` | User profile & followers | Protected |
| `/playlist/:id` | Playlist detail + player | Protected |

---

## Key Features

- **Audio player** — persistent bottom player powered by Howler.js with play/pause, seek, and track queue
- **Role-based access** — `user` vs `artist` roles with route-level guards on both frontend and backend
- **JWT auth** — short-lived access tokens + long-lived refresh tokens stored in HTTP-only cookies
- **File uploads** — audio and cover art streamed directly to ImageKit via Multer memory storage
- **Rate limiting** — auth endpoints are rate-limited in production (20 req / 15 min)
- **Security headers** — Helmet applied globally

---

## Scripts

```bash
# Remove test/seed songs from the database
node scripts/cleanup-test-songs.js
```
