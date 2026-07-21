import Link from 'next/link';
import SellerSubmissionForm from '@/components/SellerSubmissionForm';

export const metadata = {
  title: 'List your furniture — Loveseat',
  description: 'Local makers & sellers: get free exposure to buyers swiping near you.',
};

export default function SellPage() {
  return (
    <div className="flex flex-1 flex-col px-5 pb-10">
      <div className="mb-5">
        <Link href="/" className="text-sm font-semibold text-white/50 hover:text-white">
          ← Back to swiping
        </Link>
        <h1 className="mt-3 text-2xl font-bold">List your furniture</h1>
        <p className="mt-2 text-white/70">
          Local maker or seller? Put your pieces in front of buyers swiping nearby — free, no
          account required. Fill this out and we&apos;ll review it.
        </p>
      </div>

      <SellerSubmissionForm />
    </div>
  );
}
