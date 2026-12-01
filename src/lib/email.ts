import { Resend } from "resend";
import prisma from "./prisma";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM = process.env.EMAIL_FROM || "BRIAN TECH <noreply@briantech.aclclouds.online>";

async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  type: string;
}) {
  let auditId: string | undefined;
  try {
    const audit = await prisma.emailNotification.create({
      data: {
        to: params.to,
        subject: params.subject,
        body: params.html,
        type: params.type,
        status: resend ? "PENDING" : "SKIPPED_NO_API_KEY",
      },
      select: { id: true },
    });
    auditId = audit.id;
  } catch (error) {
    console.warn("[email] audit log unavailable; continuing with delivery", error);
  }

  if (!resend) {
    console.warn("[email] RESEND_API_KEY not set – email not sent");
    return { success: false, reason: "no_api_key" as const };
  }

  try {
    const result = await resend.emails.send({
      from: FROM,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    if (auditId) {
      await prisma.emailNotification.update({ where: { id: auditId }, data: { status: "SENT", sentAt: new Date() } }).catch((error) => console.warn("[email] could not update audit log", error));
    }
    return { success: true, id: result.data?.id };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    if (auditId) {
      await prisma.emailNotification.update({ where: { id: auditId }, data: { status: "FAILED", error: errorMessage } }).catch((error) => console.warn("[email] could not update audit log", error));
    }
    console.error("[email] send failed", err);
    return { success: false, error: errorMessage };
  }
}

export async function sendTemporaryPasswordEmail(params: { to: string; temporaryPassword: string }) {
  const subject = "Your Brian Edu Resources login details";
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#17383b;">
      <div style="background:#0f766e;color:#fff;border-radius:16px;padding:24px;">
        <p style="margin:0 0 8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;">Brian Edu Resources</p>
        <h1 style="margin:0;font-size:24px;">Your portal access is ready</h1>
      </div>
      <p style="margin-top:24px;">Use the temporary password below to return to the registration page and create your account.</p>
      <p style="font-size:24px;letter-spacing:.16em;font-weight:700;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px;text-align:center;">${params.temporaryPassword}</p>
      <p style="color:#64748b;font-size:13px;">This temporary password expires in 30 minutes and can be used once. If you did not request access, you can ignore this email.</p>
      <p style="margin-top:28px;color:#64748b;font-size:13px;">BRIAN TECH · Kenyan CBC Educational Resources</p>
    </div>
  `;
  return sendTransactionalEmail({ to: params.to, subject, html, type: "REGISTRATION_PASSWORD" });
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  orderNumber: string;
  totalAmount: number;
  items: { title: string; price: number }[];
  downloadLinks: { title: string; url: string }[];
}) {
  const subject = `Your order ${params.orderNumber} is confirmed – Brian Edu Resources`;
  const itemsHtml = params.items
    .map((i) => `<li>${i.title} – KSh ${i.price}</li>`)
    .join("");
  const linksHtml = params.downloadLinks
    .map(
      (l) =>
        `<li><a href="${l.url}" style="color:#0d9488;font-weight:600;">${l.title}</a></li>`
    )
    .join("");

  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;">
      <h1 style="color:#0f766e;font-size:22px;">Thank you for your purchase!</h1>
      <p>Order <strong>${params.orderNumber}</strong> has been paid successfully.</p>
      <p>Total: <strong>KSh ${params.totalAmount}</strong></p>
      <h2 style="font-size:16px;margin-top:24px;">Items</h2>
      <ul>${itemsHtml}</ul>
      <h2 style="font-size:16px;margin-top:24px;">Download your documents</h2>
      <p>These links are unique to your order. Keep this email safe.</p>
      <ul>${linksHtml}</ul>
      <p style="margin-top:32px;color:#64748b;font-size:13px;">
        Need help? WhatsApp us or reply to this email.<br/>
        Brian Edu Resources – Kenyan CBC Educational Materials
      </p>
    </div>
  `;

  return sendTransactionalEmail({ to: params.to, subject, html, type: "ORDER_CONFIRMATION" });
}
