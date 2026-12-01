# BRIAN EDU RESOURCES

**Kenyan CBC Digital Educational Resources Marketplace**

A complete full-stack platform for selling schemes of work, lesson plans, records of work, notes, exams and other CBC teaching materials to Kenyan teachers, schools and tutors.

Pay with Safaricom M-Pesa (STK Push), receive documents by email, and manage everything from a secure admin dashboard.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL (Neon recommended) |
| ORM | Prisma |
| Auth | NextAuth.js (Auth.js) v5 – Credentials + JWT |
| Payments | Safaricom Daraja API (STK Push) |
| Email | Resend |
| File storage | Cloudinary (or any S3-compatible) |
| Hosting | Vercel |

---

## Features Implemented / Scaffolded

### Public site
- Professional homepage with hero, categories, grades, how-it-works, WhatsApp CTA
- Document marketplace with search + filters (grade, category, term, subject)
- SEO-friendly URLs and metadata
- Responsive design (mobile-first)

### Commerce
- Shopping cart (extend with localStorage or DB-backed)
- Checkout with email + phone
- M-Pesa STK Push initiation
- Secure payment callback verification
- Automatic order status update to PAID
- Secure download tokens
- Order confirmation email with download links

### Customer account
- Two-step registration: request a one-time temporary password by email, then complete the account with name, phone, and a permanent password
- Order history & purchased documents
- Profile management

The login page includes a first-time admin setup option only when no administrator exists. Set
`ADMIN_SETUP_KEY` in production to require an additional bootstrap key; once the first admin is
created, the setup option closes automatically.

### Admin dashboard (to be completed)
- CRUD for documents (upload PDF/DOCX via Cloudinary)
- Manage categories, grades, subjects
- View orders & payments
- Featured resources
- Sales overview

### Security
- Server-side payment verification only
- Role-based admin protection
- Environment variables for all secrets
- Prisma parameterized queries
- Download tokens (not public file URLs)

---

## Project Structure

```
brian-edu-resources/
├── prisma/
│   ├── schema.prisma      # Full data model
│   └── seed.ts            # Categories, grades, subjects, admin user
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Homepage
│   │   ├── documents/               # Listing + detail
│   │   ├── cart/  checkout/ account/
│   │   ├── admin/                   # Protected admin area
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/
│   │   │   ├── documents/
│   │   │   ├── orders/
│   │   │   ├── payments/mpesa/
│   │   │   └── downloads/
│   │   └── (auth)/login|register/
│   ├── components/        # Header, Footer, UI
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   ├── mpesa.ts       # Daraja STK helpers
│   │   ├── email.ts       # Resend + order emails
│   │   └── utils.ts
│   └── types/
├── .env.example
├── package.json
└── README.md
```

---

## Getting Started

### 1. Clone & install

```bash
cd brian-edu-resources
npm install
```

### 2. Environment

```bash
cp .env.example .env
```

Fill in:

- `DATABASE_URL` – Neon Postgres connection string
- `AUTH_SECRET` – `openssl rand -base64 32`
- `RESEND_API_KEY` + `EMAIL_FROM` (verified sender: `BRIAN TECH <noreply@briantech.aclclouds.online>`)
- `ADMIN_SETUP_KEY` – a long random key for first-admin setup from the login page
- Cloudinary keys (optional at first)
- Daraja sandbox credentials (from developer.safaricom.co.ke)

### 3. Database

```bash
npx prisma db push
npm run db:seed
```

Run `npx prisma db push` against the production database after deploying schema changes. The
temporary-password flow requires the new `registration_invites` table before `/api/auth/register/request`
and `/api/auth/register/complete` can create accounts.

This creates tables and seeds:

- 11 document categories
- 13 grades (PP1 → DTE)
- Common subjects
- Admin user (email/password from `.env`)

### 4. Run locally

```bash
npm run dev
```

Open http://localhost:3000

---

## M-Pesa Integration

1. Create an app on the Safaricom Developer portal.
2. Use **sandbox** first (`DARAJA_ENV=sandbox`).
3. Set `DARAJA_CALLBACK_URL` to a publicly reachable URL (use ngrok or Vercel preview for testing).
4. Flow:
   - Customer checks out → backend calls `initiateStkPush`
   - Customer enters PIN
   - Safaricom hits `/api/payments/mpesa/callback`
   - Backend verifies, marks order PAID, creates download tokens, sends email

**Never** unlock downloads on frontend “success” messages alone.

---

## Adding Documents (Admin)

1. Upload PDF/DOCX to Cloudinary (or your storage).
2. Create a `Document` record via admin UI or Prisma Studio with:
   - title, slug, price (KES), fileUrl, categoryId, gradeId, term, etc.
3. Set `isActive = true` and optionally `isFeatured = true`.

Bulk import can be added with a CSV + script.

---

## Deployment to Vercel

1. Push the repo to GitHub.
2. Import project in Vercel.
3. Add all environment variables from `.env.example`.
4. Set `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to your production domain.
5. Set `DARAJA_CALLBACK_URL` to `https://your-domain.vercel.app/api/payments/mpesa/callback`.
6. Deploy.
7. Run migrations / seed against the production database (or use Prisma Accelerate / Neon branching).

Recommended: Neon serverless Postgres + Vercel.

---

## Remaining Work (to reach 100%)

The scaffold provides the architecture, data model, core APIs and UI. Complete these for production:

1. **Document detail page** (`/documents/[slug]`) – add to cart / buy now.
2. **Cart** – client-side (localStorage) or server-side cart items table (already in schema).
3. **Checkout page** – collect email/phone, call order + STK API.
4. **Payment callback route** – already designed in `lib/mpesa.ts`; implement the handler that:
   - Finds payment by CheckoutRequestID
   - Verifies ResultCode === 0
   - Updates Order + Payment
   - Creates Download records
   - Triggers email
5. **Download route** – `/api/downloads/[token]` that streams the file after validating token + order status.
6. **Admin UI** – protect with `role === ADMIN`, CRUD forms for documents, order list, basic reports.
7. **Registration / Login pages** – use the existing NextAuth credentials provider.
8. **Cloudinary upload helper** for admin document uploads.
9. **Rate limiting** on auth and payment endpoints (e.g. Upstash).
10. **Sitemap + robots.txt** generation.

---

## Security Checklist

- [x] Secrets only in env vars
- [x] Server-side payment verification
- [x] Role checks for admin
- [x] Prisma (no raw SQL injection)
- [ ] HTTPS only in production
- [ ] Rate limiting
- [ ] Content-Security-Policy headers
- [ ] Download tokens expire or are single-use if desired

---

## Branding

All branding is temporary and editable:

- Site name: `BRIAN EDU RESOURCES`
- Logo: simple “BE” mark (replace with your SVG/PNG)
- WhatsApp number: update in Footer + env
- Colours: teal palette in `tailwind.config.ts` and `globals.css`

---

## License & Ownership

This codebase is original work created for you. You own and operate the finished marketplace. Do not copy private content or backend logic from any third-party site.

---

**Built for Kenyan educators.**
Questions or custom features? Extend the admin and payment modules as needed.
