'use client';

import { useState } from 'react';
import { lookupZip, SUPPORTED_ZIPS } from '@/lib/zipLookup';
import type { LocalItem } from '@/lib/types';

interface FormState {
  sellerName: string;
  itemName: string;
  price: string;
  description: string;
  imageUrl: string;
  contactMethod: 'email' | 'phone';
  contact: string;
  zip: string;
}

const EMPTY: FormState = {
  sellerName: '',
  itemName: '',
  price: '',
  description: '',
  imageUrl: '',
  contactMethod: 'email',
  contact: '',
  zip: '',
};

function inputClass() {
  return 'w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-ink placeholder:text-ink/40 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30';
}

export default function SellerSubmissionForm() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Convert ZIP -> lat/lng via the static MVP lookup table.
    // TODO: replace with a real geocoding API so any address/ZIP resolves.
    const coords = lookupZip(form.zip);
    if (!coords) {
      setError(
        `We can't geocode that ZIP in the MVP yet. Supported test ZIPs: ${SUPPORTED_ZIPS.slice(0, 6).join(', ')}…`,
      );
      return;
    }

    const priceNum = Number(form.price);
    if (!form.sellerName || !form.itemName || !priceNum) {
      setError('Please fill in shop name, item name, and a valid price.');
      return;
    }

    const contactUrl =
      form.contactMethod === 'email'
        ? `mailto:${form.contact}`
        : `tel:${form.contact.replace(/[^\d+]/g, '')}`;

    // Build a listing in the same shape as the seed data so it flows through
    // the exact same distance-filtering logic. isLocal is always true here.
    const listing: LocalItem = {
      id: `submitted-${Date.now()}`,
      name: form.itemName,
      price: priceNum,
      imageUrl: form.imageUrl || 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=800&q=80',
      sellerName: form.sellerName,
      contactUrl,
      isLocal: true,
      lat: coords.lat,
      lng: coords.lng,
    };

    // No backend yet: log the full object so it's inspectable, and show a
    // friendly confirmation.
    // TODO: POST this to a real API route that writes to a database / moderation
    // queue, then surfaces approved listings in the deck.
    // eslint-disable-next-line no-console
    console.log('[loveseat:new-listing]', listing);

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-ink shadow-card">
        <div className="text-5xl" aria-hidden>
          🎉
        </div>
        <h2 className="mt-4 text-xl font-bold">Submitted!</h2>
        <p className="mt-2 text-ink/70">
          We&apos;ll review your listing and add it to the deck soon. Thanks for sharing your
          work with the neighborhood.
        </p>
        <button
          onClick={() => {
            setForm(EMPTY);
            setSubmitted(false);
          }}
          className="mt-6 rounded-full bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-dark"
        >
          Submit another piece
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl bg-white p-6 text-ink shadow-card"
    >
      <div>
        <label className="mb-1 block text-sm font-semibold">Shop / seller name</label>
        <input
          className={inputClass()}
          value={form.sellerName}
          onChange={(e) => update('sellerName', e.target.value)}
          placeholder="East Side Woodworks"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold">Item name</label>
        <input
          className={inputClass()}
          value={form.itemName}
          onChange={(e) => update('itemName', e.target.value)}
          placeholder="Reclaimed oak coffee table"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-semibold">Price (USD)</label>
          <input
            inputMode="decimal"
            className={inputClass()}
            value={form.price}
            onChange={(e) => update('price', e.target.value)}
            placeholder="320"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold">ZIP code</label>
          <input
            inputMode="numeric"
            className={inputClass()}
            value={form.zip}
            onChange={(e) => update('zip', e.target.value)}
            placeholder="78702"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold">Description</label>
        <textarea
          className={`${inputClass()} min-h-[90px] resize-y`}
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="Hand-built from salvaged oak, finished with natural oil…"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold">Image URL</label>
        <input
          className={inputClass()}
          value={form.imageUrl}
          onChange={(e) => update('imageUrl', e.target.value)}
          placeholder="https://…  (image upload is a TODO)"
        />
        <p className="mt-1 text-xs text-ink/50">
          MVP accepts an image URL. File upload is a TODO (needs object storage).
        </p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold">How should buyers reach you?</label>
        <div className="flex gap-2">
          <select
            className={`${inputClass()} max-w-[120px]`}
            value={form.contactMethod}
            onChange={(e) => update('contactMethod', e.target.value as 'email' | 'phone')}
          >
            <option value="email">Email</option>
            <option value="phone">Phone</option>
          </select>
          <input
            className={inputClass()}
            value={form.contact}
            onChange={(e) => update('contact', e.target.value)}
            placeholder={form.contactMethod === 'email' ? 'you@shop.com' : '(512) 555-0142'}
          />
        </div>
      </div>

      {error && <p className="text-sm font-semibold text-brand-dark">{error}</p>}

      <button
        type="submit"
        className="w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white transition hover:bg-brand-dark"
      >
        Submit listing — it&apos;s free
      </button>
      <p className="text-center text-xs text-ink/50">
        No account needed. We&apos;ll review and add approved pieces to the swipe deck.
      </p>
    </form>
  );
}
