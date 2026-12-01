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

### Admin dashboard
- Refresh original Grade 7–9 CBC-aligned lesson-plan and assessment drafts
- Scheduled daily refresh through Vercel Cron, protected by `CRON_SECRET`
- Upload and publish PDF/DOCX materials through Cloudinary, or register a hosted file URL
- Set generated-resource pricing and pause/resume new online payments
- Review recent orders and confirm, cancel, or refund-status orders
- Generated resources store KICD/KNEC source links and a teacher-review disclaimer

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
- `CRON_SECRET` – secret used by the scheduled materials refresh
- `AUTO_RESOURCE_PRICE_KES` – default price for generated materials (admin can override it)
- `DARAJA_TILL_NUMBER` or `DARAJA_SHORTCODE` – live Till/Paybill number
- `NEXT_PUBLIC_MPESA_SEND_MONEY_NUMBER` – manual Send Money fallback (defaults to `0717276195`)
- Cloudinary keys for direct admin uploads (or provide a hosted file URL)
- Daraja sandbox credentials (from developer.safaricom.co.ke)

### 3. Database

```bash
npx prisma db push
npm run db:seed
```

Vercel now runs the additive Prisma schema sync automatically during its build whenever
`DATABASE_URL` is available, so the temporary-password flow can create the new
`registration_invites` table during deployment. If a deployment was built before this hook was
added, run `npm run db:deploy` once using the production `DATABASE_URL`.

If registration shows a generic failure, confirm that the Vercel deployment has `DATABASE_URL`,
`RESEND_API_KEY`, and the verified `EMAIL_FROM` value, then run `npx prisma db push` using the same
production `DATABASE_URL`. The application now reports a specific 503 message when the registration
table or production database is unavailable. Email audit logging is best-effort, so a missing audit
table no longer prevents a valid Resend delivery.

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

Administrators can pause new checkouts from `/admin`. The M-Pesa callback remains the source of
truth for automatic fulfillment. Checkout also offers Send Money to `0717276195` by default; when
the administrator verifies a manual payment and clicks **Confirm paid**, the system creates secure
download tokens and sends the order confirmation email.

---

## Adding Documents (Admin)

1. Sign in as an administrator and open `/admin`.
2. Select Grade 7, 8, or 9 and use **Generate selected materials** to generate original CBC-aligned draft packs, or wait for the daily Vercel Cron refresh.
3. Open the **Automatically generated materials** library in `/admin` to review and open each generated draft.
4. Review generated drafts against the current KICD curriculum design and school assessment plan.
5. Use the upload form to publish reviewed PDF/DOCX files. Cloudinary variables are required for direct uploads; a hosted URL can be supplied when Cloudinary is unavailable.

The source registry is documented in [`docs/cbc-sources.md`](docs/cbc-sources.md). The generator uses public KICD and KNEC references as alignment metadata and does not claim that generated content is an official KICD or KNEC publication.

---

## Deployment to Vercel

1. Push the repo to GitHub.
2. Import project in Vercel.
3. Add all environment variables from `.env.example`.
4. Set `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to your production domain.
5. Set `DARAJA_CALLBACK_URL` to `https://your-domain.vercel.app/api/payments/mpesa/callback`.
6. Deploy.
7. Run `npx prisma db push` and `npm run db:seed` against the production database (or use Prisma Accelerate / Neon branching).
8. Add `CRON_SECRET` in Vercel. The `vercel.json` schedule calls `/api/cron/refresh-materials` daily.

Recommended: Neon serverless Postgres + Vercel.

---

## Further hardening options

The core admin, content refresh, checkout, callback, download, and upload workflows are implemented. For a larger production operation, add rate limiting on auth and payment endpoints, automated PDF rendering for generated HTML drafts, and sitemap/robots generation.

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
