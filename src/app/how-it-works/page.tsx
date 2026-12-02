import Link from "next/link";
import { Search, ShoppingCart, Smartphone, Mail } from "lucide-react";

export const metadata = {
  title: "How it works",
};

export default function HowItWorksPage() {
  const steps = [
    {
      icon: Search,
      title: "1. Find the document",
      body: "Use the search bar or filters by grade, subject, term and document type (schemes, lesson plans, exams, notes, etc.).",
    },
    {
      icon: ShoppingCart,
      title: "2. Add to cart & checkout",
      body: "Create and edit schemes for free. For protected resources, enter your M-Pesa phone number; email is optional.",
    },
    {
      icon: Smartphone,
      title: "3. Pay with M-Pesa STK Push",
      body: "You will receive a prompt on your phone. Enter your M-Pesa PIN to complete payment. Do not close the browser until confirmed.",
    },
    {
      icon: Mail,
      title: "4. View and download securely",
      body: "As soon as Safaricom confirms the payment, secure download links appear on screen and in your account. Email delivery is optional.",
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">How it works</h1>
      <p className="mt-2 text-slate-600">
        Simple, secure delivery of CBC teaching documents for Kenyan educators.
      </p>

      <div className="mt-10 space-y-8">
        {steps.map((s) => (
          <div key={s.title} className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
              <s.icon className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{s.title}</h2>
              <p className="mt-1 text-slate-600">{s.body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-xl bg-teal-50 p-6">
        <h3 className="font-semibold text-teal-900">Need help?</h3>
        <p className="mt-1 text-sm text-teal-800">
          Message us on WhatsApp if you cannot find a document or have a school bulk order.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/documents" className="btn-primary">
            Browse documents
          </Link>
          <a
            href="https://wa.me/254700000000"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            WhatsApp support
          </a>
        </div>
      </div>
    </div>
  );
}
