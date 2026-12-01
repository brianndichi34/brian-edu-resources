# Brian Edu Resources: CBC content engine and admin commerce

## Movement and design

Use a practical school-admin console: teal for trust and workflow, orange for review and attention, slate for data surfaces. Keep the existing Kiwanja Ndege JSS-inspired educational visual language and use clear status badges rather than decorative complexity.

## Product decisions

- Use official KICD and KNEC pages as metadata sources, not as content to copy or re-sell.
- Generate original CBC-aligned draft materials from structured learning-area and assessment metadata.
- Mark generated resources as drafts and store their source links and refresh timestamp.
- Let administrators refresh, publish/unpublish, price, and replace resources.
- Let administrators upload files through Cloudinary when configured, with a safe URL fallback for hosted files.
- Keep M-Pesa STK Push and callback fulfillment automatic, but add admin payment enable/disable, order review, manual confirmation, cancellation, and refund status controls.
- Add a daily Vercel cron refresh route protected by CRON_SECRET.

## Main structure

- `src/lib/cbc-catalog.ts` and `src/lib/cbc-generator.ts`: curriculum registry and deterministic resource generation.
- `src/app/api/admin/*`: admin-only refresh, upload, catalog, orders, and payment settings endpoints.
- `src/app/admin/page.tsx` and `src/components/AdminConsole.tsx`: admin controls.
- `src/app/api/cron/refresh-materials/route.ts`: scheduled refresh.
- `src/app/cart/page.tsx`, document detail, and payment-status API: customer purchase flow.
- Prisma fields on `Document` and `SiteSetting`: provenance, generated content, and operational settings.
