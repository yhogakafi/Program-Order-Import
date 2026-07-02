import { Suspense } from 'react';
import OrderForm from '@/components/OrderForm';

export default function HomePage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink/50">Memuat…</p>}>
      <OrderForm />
    </Suspense>
  );
}
