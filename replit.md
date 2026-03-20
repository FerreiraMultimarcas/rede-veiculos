# Rede Veículos

## Overview

Full-stack automotive vehicle listing platform built with React + Vite frontend and Express API backend in a pnpm monorepo.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **Frontend**: React 19 + Vite + Tailwind CSS + Wouter routing + React Query
- **Backend**: Express 5 API server
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod, drizzle-zod
- **API codegen**: Orval (from OpenAPI spec)
- **UI packages**: framer-motion, lucide-react, recharts, date-fns, react-hook-form

## Structure

```text
artifacts/
├── api-server/           # Express API backend (port 8080, routed at /api)
│   └── src/
│       ├── routes/       # auth, brands, vehicles, leads, profiles, admin
│       └── lib/auth.ts   # Session management + route guards
└── rede-veiculos/        # React + Vite frontend (routed at /)
    └── src/
        ├── pages/        # Home, Estoque, VehicleDetail, Login, Signup
        │   ├── Dashboard/ # Overview, Vehicles, VehicleForm, Leads, Profile
        │   └── Admin/     # Overview
        ├── components/   # ui.tsx, layout.tsx, VehicleCard.tsx
        └── lib/          # auth.ts, mock-data.ts

lib/
├── api-spec/             # OpenAPI 3.1 spec + Orval codegen config
├── api-client-react/     # Generated React Query hooks
├── api-zod/              # Generated Zod schemas
└── db/
    └── src/schema/       # profiles, brands (+ models), vehicles (+ images), leads
```

## User Roles

- **visitante** — access to all public pages (/,  /estoque, /veiculo/:id)
- **anunciante** — access to advertiser dashboard (/dashboard/*)
- **admin** — access to admin panel (/admin)

## Public Pages

- `/` — Home with hero, quick search, featured vehicles, brands, CTA
- `/estoque` — Vehicle listing with sidebar filters + pagination
- `/veiculo/:id` — Vehicle detail with gallery, specs, lead form, WhatsApp CTA
- `/login` + `/cadastro` — Authentication forms
- `/contato` — Contact page

## Dashboard (Protected)

- `/dashboard` — Stats: total vehicles, active, sold, total leads
- `/dashboard/veiculos` — My vehicles table with edit/delete/status toggle
- `/dashboard/veiculos/novo` — New vehicle form with image upload
- `/dashboard/veiculos/:id/editar` — Edit vehicle
- `/dashboard/leads` — Leads received
- `/dashboard/perfil` — Profile settings

## Admin (Protected, admin role)

- `/admin` — Stats + recent users, vehicles, leads tables

## API Routes

All routes prefixed with `/api`:

- `POST /api/auth/signup` — Register new account
- `POST /api/auth/login` — Login
- `GET /api/brands` — List brands
- `GET /api/brands/:id/models` — List models by brand
- `GET /api/vehicles` — List vehicles (with filters)
- `GET /api/vehicles/my` — Advertiser's vehicles (auth required)
- `GET /api/vehicles/:id` — Vehicle detail
- `POST /api/vehicles/create` — Create vehicle (auth)
- `PUT /api/vehicles/:id/update` — Update vehicle (auth)
- `DELETE /api/vehicles/:id/delete` — Delete vehicle (auth)
- `POST /api/upload/vehicle-image` — Upload image (auth, multipart)
- `POST /api/leads` — Submit lead (public)
- `GET /api/leads/my` — Advertiser's leads (auth)
- `GET /api/profiles/me` — Get profile (auth)
- `PUT /api/profiles/me/update` — Update profile (auth)
- `GET /api/profiles/dashboard-stats` — Dashboard stats (auth)
- `GET /api/admin/stats` — Admin overview (admin only)
- `GET /api/admin/users` — All users (admin only)
- `GET /api/admin/leads` — All leads (admin only)

## Database Tables

- `profiles` — User profiles (id, role, full_name, email, phone, whatsapp, city, state)
- `brands` — Vehicle brands (id, name, slug)
- `vehicle_models` — Vehicle models with brand FK
- `vehicles` — Listings with all specs, status, view/click counters
- `vehicle_images` — Images per vehicle with cover flag
- `leads` — Leads with source (form/whatsapp), status

## Seeded Data

- 21 car brands (Chevrolet, VW, Fiat, Ford, Toyota, Honda, Hyundai, Jeep, Porsche, etc.)
- 147+ vehicle models across all brands
- 6 demo vehicles (Mercedes G63, BMW M3, Audi e-tron, Porsche 911, Toyota SW4, Camaro SS) with Unsplash photos
- Admin user: `admin@redeveiculos.com.br` / `Admin@2025` (role: admin)

### Seed scripts (run from workspace root with `npx tsx lib/db/src/<file>.ts`):
- `seed-models.ts` — Add all vehicle models for every brand
- `seed-vehicles.ts` — Add 6 demo vehicles + admin user
- `dedup-vehicles.ts` — Remove duplicate vehicles
- `fix-models.ts` — Fix vehicle→model FK linkages

## Authentication

Session-based (in-memory Map). Tokens stored in localStorage on frontend.  
Passwords hashed with SHA-256 + salt. For production, replace with bcrypt + persistent session store.

## Development

```bash
# Install dependencies
pnpm install

# Push schema to DB
pnpm --filter @workspace/db run push

# Run API server
pnpm --filter @workspace/api-server run dev

# Run frontend
pnpm --filter @workspace/rede-veiculos run dev

# Re-run codegen after API spec changes
pnpm --filter @workspace/api-spec run codegen
```
