# Frontend

## Setup

### Install dependencies

```bash
npm install
# or
pnpm install
```

### Environment variables

Copy `.env.example` to `.env.local` and update the values:

```env
NEXT_PUBLIC_API_ROOT=http://localhost:4000
NODE_ENV=development
NEXT_PUBLIC_FRONT_URL_DEV=http://localhost:3000
NEXT_PUBLIC_FRONT_URL_PROD=https://yourdomain.com
```

- `NEXT_PUBLIC_API_ROOT` - Backend API URL
- `NEXT_PUBLIC_FRONT_URL_DEV` - Frontend URL for development
- `NEXT_PUBLIC_FRONT_URL_PROD` - Frontend URL for production

## Development

```bash
npm run dev
```

Server runs at `http://localhost:3000`

## Build

```bash
npm run build
```
