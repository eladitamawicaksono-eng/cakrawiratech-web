'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, Clock, Wrench, CheckCircle } from 'lucide-react';

const STEPS = ['Antrean', 'Dikerjakan', 'Selesai'] as const;

interface OrderData {
  order_code: string;
  customer_name: string;
  device_type: string;
  device_model: string;
  service_package: string;
  status: (typeof STEPS)[number];
  payment_status: string;
  booking_date: string;
  booking_time: string;
}

export default function OrderTracker() {
  const [code, setCode] = useState('');
  const [order, setOrder] = useState<OrderData | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setOrder(null);

    const { data, error } = await supabase
      .from('bookings')
      .select('order_code, customer_name, device_type, device_model, service_package, status, payment_status, booking_date, booking_time')
      .eq('order_code', code.trim().toUpperCase())
      .single();

    setLoading(false);
    if (error || !data) {
      setErrorMsg('ID Pesanan tidak ditemukan. Pastikan format sesuai contoh (misal: CWT-001).');
      return;
    }
    setOrder(data as OrderData);
  };

  const currentStepIndex = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-800 p-6 md:p-8 max-w-3xl mx-auto">
      <h3 className="text-xl font-bold text-navy-900 dark:text-white">Lacak Status Servis</h3>
      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
        Masukkan ID Pesanan untuk memantau pengerjaan perangkat Anda secara langsung.
      </p>

      <form onSubmit={handleTrack} className="mt-4 flex gap-3">
        <input
          type="text"
          placeholder="Contoh: CWT-001"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-900 text-slate-900 dark:text-white uppercase focus:outline-none focus:border-cyan-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-xl font-semibold bg-cyan-500 hover:bg-cyan-400 text-navy-950 inline-flex items-center gap-2"
        >
          <Search className="w-4 h-4" />
          {loading ? 'Mencari...' : 'Cek Status'}
        </button>
      </form>

      {errorMsg && <p className="mt-3 text-sm text-rose-500">{errorMsg}</p>}

      {order && (
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
          <div className="flex flex-wrap justify-between gap-2 text-sm mb-6">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400">Perangkat & Paket</span>
              <p className="font-bold text-navy-900 dark:text-white">
                {order.device_type} {order.device_model} • {order.service_package}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 dark:text-slate-400">Status Pembayaran</span>
              <p className="font-semibold text-cyan-600 dark:text-cyan-400">{order.payment_status}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {STEPS.map((step, idx) => {
              const active = idx <= currentStepIndex;
              const Icon = idx === 0 ? Clock : idx === 1 ? Wrench : CheckCircle;
              return (
                <div
                  key={step}
                  className={`p-3 rounded-xl border text-center transition ${
                    active
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5 mx-auto mb-1" />
                  <p className="text-xs font-bold">{step}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}