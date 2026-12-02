import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="auth-page">
      <div className="auth-orbit auth-orbit-one" aria-hidden="true" />
      <div className="auth-orbit auth-orbit-two" aria-hidden="true" />
      <div className="auth-doodle auth-doodle-star" aria-hidden="true">✦</div>
      <div className="auth-doodle auth-doodle-pencil" aria-hidden="true">✎</div>

      <div className="auth-shell">
        <aside className="auth-welcome">
          <Link href="/" className="auth-brand" aria-label="Brian Edu Resources home">
            <BrandLogo compact />
            <span>BRIAN <strong>EDU</strong></span>
          </Link>
          <div className="auth-welcome-copy">
            <span className="auth-kicker">Kiwanja Ndege JSS learning desk</span>
            <h2>Grow ideas.<br /><em>Build futures.</em></h2>
            <p>One calm, secure place for teachers, schools and curious learners to find the resources that move learning forward.</p>
          </div>
          <div className="auth-learning-note">
            <span className="auth-note-icon">✦</span>
            <div><strong>Today&apos;s reminder</strong><br /><span>Every lesson is a chance to make a difference.</span></div>
          </div>
          <div className="auth-pills" aria-label="Portal features">
            <span>◌ CBC ready</span><span>↗ Secure access</span>
          </div>
        </aside>

        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-card-heading">
            <span className="auth-eyebrow">{eyebrow}</span>
            <h1 id="auth-title">{title}</h1>
            <p>{description}</p>
          </div>
          {children}
          <div className="auth-footer">{footer}</div>
        </section>
      </div>
    </div>
  );
}
