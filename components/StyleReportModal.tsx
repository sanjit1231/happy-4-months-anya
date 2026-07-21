'use client';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function StyleReportModal({ open, onClose }: Props) {
  if (!open) return null;

  function handlePurchase() {
    // TODO: wire to a Stripe Payment Link / Checkout Session.
    // For now this is a stub — no real payment is taken.
    // e.g. window.location.href = 'https://buy.stripe.com/your_payment_link';
    // eslint-disable-next-line no-console
    console.log('[loveseat] Style report purchase clicked — TODO: Stripe Payment Link');
    alert('Payments are coming soon! (Stripe integration is a TODO.)');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-brand to-brand-dark p-6 text-center ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-5xl" aria-hidden>
          ✨
        </div>
        <h2 className="mt-4 text-xl font-bold">See your style profile</h2>
        <p className="mt-2 text-sm text-white/90">
          You&apos;ve got taste. Get a personalized breakdown of your furniture style — the
          materials, palettes, and shapes you keep swiping right on — plus curated picks.
        </p>
        <div className="mt-5 text-3xl font-extrabold">$7</div>
        <button
          onClick={handlePurchase}
          className="mt-4 w-full rounded-full bg-white px-6 py-3 font-bold text-brand-dark transition hover:bg-white/90"
        >
          Get my style report
        </button>
        <button
          onClick={onClose}
          className="mt-3 text-sm font-semibold text-white/70 hover:text-white"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}
