import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AMAANI Foods | Coming Soon',
  description: 'AMAANI Foods — Coming soon.',
  robots: { index: true, follow: true },
};

export default function ComingSoonPage() {
  return (
    <main className="public-coming-soon">
      <div className="public-coming-soon__content">
        <p className="public-coming-soon__brand">AMAANI <span>FOODS</span></p>
        <div className="public-coming-soon__rule" aria-hidden="true" />
        <h1>Coming Soon</h1>
      </div>
      <style>{`
        .public-coming-soon {
          min-height: 100vh;
          min-height: 100svh;
          display: grid;
          place-items: center;
          padding: clamp(16px, 5vw, 48px);
          text-align: center;
          background: #F8F4EF;
          color: #590B32;
        }
        .public-coming-soon__content { display: grid; justify-items: center; gap: 24px; }
        .public-coming-soon__brand { font-size: clamp(18px, 3vw, 24px); font-weight: 700; letter-spacing: .18em; }
        .public-coming-soon__brand span { font-size: .7em; font-weight: 600; letter-spacing: .18em; display: block; margin-top: 8px; }
        .public-coming-soon__rule { height: 1px; width: 44px; background: #B57987; }
        .public-coming-soon h1 { font-size: clamp(36px, 8vw, 84px); font-weight: 600; letter-spacing: -.045em; line-height: 1.12; }
      `}</style>
    </main>
  );
}
