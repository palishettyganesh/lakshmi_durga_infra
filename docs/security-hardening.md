# Backend and platform security hardening

## Audit findings and implemented safeguards

- Passwords were already hashed with Argon2 using `pwdlib` in both login verification and owner bootstrap. No plaintext-password storage path was found in the inspected backend.
- JWTs are now rejected unless the issuer, subject, token ID, issued-at, and expiry claims are present and correctly typed. The database continues to store only a SHA-256 hash of each session ID. Login tokens receive `no-store` / `no-cache` response headers.
- Request validation errors omit submitted input values, unexpected backend exceptions return a generic `500` message, and Cloudinary upload failures no longer return provider response text. Detailed unexpected exceptions are kept in server logs.
- API responses include `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and a restrictive `Permissions-Policy`.
- CORS remains origin-allowlist based and does not allow browser cookies. When `ENVIRONMENT=production`, configuration now requires a 32-character minimum JWT secret, HTTPS frontend origins, and a readable database CA file with identity verification enabled.
- Frontend lockfile audit (`npm audit`, including development dependencies): no known vulnerabilities reported.
- Backend runtime dependency audit (`pip-audit -r requirements.txt`): no known vulnerabilities reported.
- Backend development dependency audit found a vulnerable pytest 8.x range. The development requirement was raised to pytest 9.0.3 or later within major version 9; the subsequent development dependency audit reported no known vulnerabilities.

## Required deployment controls

- Set secrets in the hosting secret manager or an untracked `.env`. Never expose database credentials, JWT secrets, or Cloudinary secrets through frontend `VITE_*` variables.
- Terminate HTTPS at the hosting proxy, enable HSTS there, restrict database network access, and use a least-privilege database account.
- Configure distributed rate limits for login and upload routes, request-size/time limits, and abuse monitoring at the edge or reverse proxy. The application does not implement a distributed rate limiter.
- Restrict `/api/docs` and `/api/openapi.json` at the proxy or disable them when public API documentation is not required.
- Ensure production `FRONTEND_ORIGINS` exactly matches approved HTTPS origins and provide a mounted database CA certificate. The API intentionally fails startup for invalid production settings.
- Review logs for sensitive data before exporting them. The generic error handler limits API disclosure but does not replace secure log access and retention controls.

## Dependency maintenance

Frontend uses `package-lock.json`; install with `npm ci` and scan using `npm audit`. Python dependencies are defined with bounded version ranges but do not have a generated lockfile. Audit them with `pip-audit -r requirements.txt` and `pip-audit -r requirements-dev.txt`. Review advisories before changing versions, rerun tests/builds after upgrades, and do not use `npm audit fix --force` without a compatibility review.

## Scope and remaining gaps

The security PRD content available for this change specifies password hashing and dependency security but does not include details for the other six referenced areas. This change adds baseline response, token, and production-configuration protections without inventing requirements for the missing sections. There is no distributed login throttling, automated security-header/HSTS configuration at the hosting proxy, committed Python lockfile, or proof of production deployment configuration. These remain release tasks, not verified production guarantees.
