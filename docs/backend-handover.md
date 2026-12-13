# Backend handover

## Current boundary
All interactions are frontend demonstrations. No database, authentication provider, external integrations or uploads are connected. No security is implied by admin presentation. Do not persist approval, customer data or tokens in browser storage. Enable real forms only after the HTTP service and consent handling are ready.

## Routes and modules
Public: /, /about, /services, /services/$slug, /projects, /projects/$slug, /design-studio, /process, /gallery, /testimonials, /contact, /book-consultation, /my-projects.
Admin: /admin/login plus dashboard, enquiries, leads, customers, projects, services, designs, quotations, appointments, gallery, testimonials, cms, employees, integrations, reports, settings and audit-logs.

## API and entities
The replaceable client reads VITE_API_BASE_URL. Planned groups: /api/v1/auth, users, services, projects, enquiries, leads, customers, appointments, quotations, media, designs, gallery, testimonials, notifications, analytics. Future implementation: FastAPI, TiDB, SQLAlchemy, Alembic and Cloudinary. Entities need stable IDs, timestamps, ownership/assignment, validation, pagination and audit history. All HTTP requests require appropriate server-enforced authorization, structured error responses and lifecycle status validation.

## Form contracts
Enquiry: name, phone, email, service, propertyType, location, message.
Consultation adds date, time preference, optional size and budget. A request is not a confirmed appointment.
Quotation: customer, project reference, material description, quantity, unit, rate, labour, additional charges, discount, company-confirmed tax, notes and terms. Use decimal arithmetic in backend, INR presentation. Statuses: Draft, Sent, Accepted, Rejected, Revised.
Design: project, customer, designer, room, title, description, published Spline URL, renders, version, created/updated dates, evaluation, feedback and explicit approval.

## Access matrix
Owner: all. Manager: business operations, leads, projects, quotations and appointments. Designer: assigned projects/designs/revisions. Sales: enquiries/leads/customers/follow-ups. Content editor: services/gallery/CMS/testimonials. Validate all operations on the server; UI hiding is not authorization. Customer access is scoped to their own project records. Auth integration should use secure session handling, expiration, CSRF protection where applicable and no exposed private keys.

## Design workflow
Requirements → brief → concept → human evaluation → customer review → revision → explicit version-specific approval → quotation → procurement → execution → quality review → handover. Each new version retains immutable prior data and reviews. Capture approving customer identity, version ID, timestamp and comments server-side. Viewing is never approval. Measurement, structural, electrical and engineering checks require qualified human verification.

## Media and integrations
Use server-issued signed upload workflows for Cloudinary. Validate type/size, virus-scan documents, enforce customer ownership, store captions and alt text. Room photos and floor plans may contain private information. Support published HTTPS Spline URLs with allowlisted hosts and preview fallback. WhatsApp, email and Meta remain disconnected until credentials and signed callbacks are configured. Add retry queues, delivery statuses and redacted audit events.

## Data provenance and outstanding checks
Catalogue photos are extracted from supplied company PDFs; these are product images, not verified completed projects. Concept renders are generated and labelled. Phone 9948597692, alternate 7386697692 and infrastructure email/address come from supplied profile. Governorpet location comes from the brief; precise showroom address and business hours remain unconfirmed. Profile dates conflict, so no founding year is claimed. Project-client photos need attribution and confirmation before individual completed-project pages. Reviews require permission and verification.

## Prototype limitations
Several editorial/admin forms are preparation previews rather than persisted CRUD. Calendar and appointment status management currently use list presentation. Admin scene creation, version history, roles, audit logs, integrations and customer approval are prototypes. All sections need server-backed validation, pagination, transactions, upload progress, delivery and authentication before production use.
