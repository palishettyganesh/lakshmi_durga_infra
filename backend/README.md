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

## Security and production configuration

- Never commit `.env`; keep database, JWT, bootstrap-admin, and Cloudinary credentials in the hosting provider's secret manager. `.env.example` contains placeholders only.
- For `ENVIRONMENT=production`, the API requires a JWT secret of at least 32 characters, explicit HTTPS `FRONTEND_ORIGINS`, and a readable database CA certificate with identity verification enabled. Generate a high-entropy secret, for example with `py -c "import secrets; print(secrets.token_hex(32))"`.
- Passwords are hashed with Argon2 via `pwdlib`; session tokens are short-lived and revocable. Bootstrap an owner once, then remove `BOOTSTRAP_ADMIN_PASSWORD` from the environment.
- The API returns generic errors for unexpected failures and does not include request values in validation errors. Review server logs privately and redact credentials before forwarding logs.
- CORS allows only configured origins and does not use cookie authentication. Keep the frontend and API on HTTPS in production; terminate TLS at the hosting proxy, set HSTS there, and configure request-size/time limits and distributed rate limits for `/api/v1/auth/login` and upload routes. Do not rely on per-process memory for production rate limits.
- Restrict API docs at the hosting proxy or disable them for public production deployments if they are not needed. Keep database network access private where possible and use a least-privilege database account.

### Dependency security checks

Run scans from the respective project directories before releases:

```powershell
# backend (install the audit tool into the active virtual environment if needed)
python -m pip install pip-audit
pip-audit -r requirements.txt

# frontend (use the committed package-lock.json)
npm audit
npm audit --omit=dev
```

Review advisories and changelogs, update within the supported ranges, then rerun the backend tests and `npm test` / `npm run build`. Avoid blindly applying `npm audit fix --force`; test major upgrades separately. Python requirements use bounded ranges rather than exact pins and do not currently have a committed resolver lockfile, so use a reviewed, generated lock/constraints file for repeatable deployments.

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
