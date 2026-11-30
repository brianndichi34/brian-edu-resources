import { Resend } from "resend";
import prisma from "./prisma";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM = process.env.EMAIL_FROM || "Brian Edu Resources <noreply@brianeduresources.co.ke>";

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

  // Log notification
  await prisma.emailNotification.create({
    data: {
      to: params.to,
      subject,
      body: html,
      type: "ORDER_CONFIRMATION",
      status: resend ? "PENDING" : "SKIPPED_NO_API_KEY",
    },
  });

  if (!resend) {
    console.warn("[email] RESEND_API_KEY not set – email not sent");
    return { success: false, reason: "no_api_key" };
  }

  try {
    const result = await resend.emails.send({
      from: FROM,
      to: params.to,
      subject,
      html,
    });

    await prisma.emailNotification.updateMany({
      where: { to: params.to, subject, status: "PENDING" },
      data: { status: "SENT", sentAt: new Date() },
    });

    return { success: true, id: result.data?.id };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    await prisma.emailNotification.updateMany({
      where: { to: params.to, subject, status: "PENDING" },
      data: { status: "FAILED", error: errorMessage },
    });
    console.error("[email] send failed", err);
    return { success: false, error: errorMessage };
  }
}
