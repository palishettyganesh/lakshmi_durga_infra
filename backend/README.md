# Backend API

Run this service independently from the frontend.

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install --upgrade pip
pip install -r requirements-dev.txt
Copy-Item .env.example .env
```

Set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and a long random `JWT_SECRET` in `.env`. For a TiDB Cloud public endpoint, set `DB_SSL_CA` to the path of the CA certificate downloaded from the TiDB Cloud Connect dialog and leave `DB_SSL_VERIFY_IDENTITY=true`. Add Cloudinary values when image uploads are enabled.

Apply database migrations only after confirming the TiDB database is reachable:

```powershell
alembic upgrade head
py -m app.bootstrap_admin
uvicorn app.main:app --reload --port 8000
```

`py -m app.bootstrap_admin` reads the initial admin email/password from the ignored `.env` file, hashes its password with Argon2, and creates the owner account only when it does not already exist. It stores JWT session IDs as SHA-256 hashes in TiDB. After the first successful run, remove `BOOTSTRAP_ADMIN_PASSWORD` from `.env`.

API documentation: `http://127.0.0.1:8000/api/docs`.

## Live Products catalogue

- Set `FRONTEND_ORIGINS` on the API service to the exact frontend origin. Use comma-separated values for multiple approved origins.
- Set `VITE_API_BASE_URL` to the backend origin before starting or building the React site.
- The Products editor lives at `/admin/services`. Sign in there with an active database user whose role is `owner` or `editor`.
- Publish name, description, visibility, and order changes within each category. The API uses the existing `system_settings` table. Run the existing migrations before serving the API.
- Open public catalogue pages check for changes every three seconds while active and refresh when revisited. The standalone static Cloudflare preview needs a fresh build or replacement with the connected React site to use the API.

## Individual Services catalogue

The Services & Products workspace at /admin/services includes a separate Services editor for owners and editors. The first save seeds the Services catalogue with the 17 defaults. Subsequent saves use a revision check and persist edits, order, publication, and featured selection in the existing system_settings table. The public endpoint omits unpublished services. Services uses the same frontend origin and API base configuration as Products.

The editor can preview and assign the approved Company Profile images already bundled with the site. With Cloudinary configured, the editor can preview and upload approved JPEG, PNG, or WebP images up to 2 MB. Portico Ceilings and Canopy Works start with labelled placeholders.
