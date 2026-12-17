# Lakshmi Durga Interiors

## Project structure

- `frontend/` — TanStack Start / React website and administration interface.
- `backend/` — FastAPI service, TiDB configuration, migrations, and tests.
- `docs/` — architecture and database documentation.
- `document/` — supplied requirements documents.

## Run the frontend

```powershell
cd frontend
npm install
npm run dev
```

## Run the backend

Follow the instructions in [backend/README.md](backend/README.md). Database and Cloudinary credentials belong only in `backend/.env`, which is ignored by Git.
