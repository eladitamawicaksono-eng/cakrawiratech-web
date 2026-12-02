'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Search,
  Laptop,
  Monitor,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';

interface TrackedOrder {
  id: string;
  order_code: string;
  customer_name: string;
  device_type: string;
  device_model: string;
  service_package: string;
  booking_date: string | null;
  status: string | null;
  payment_status: string | null;
}

const STATUS_STEPS = [
  'Menunggu Konfirmasi',
  'Proses Cleaning & Repaste',
  'Quality Control',
  'Selesai & Siap Diambil',
];

export default function OrderTracker() {
  const [ticketInput, setTicketInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [notFound, setNotFound] = useState<boolean>(false);

  const handleTrack = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = ticketInput.trim().toUpperCase();
    if (!cleaned) return;

    setLoading(true);
    setNotFound(false);
    setOrder(null);

    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(
          'id, order_code, customer_name, device_type, device_model, service_package, booking_date, status, payment_status'
        )
        .ilike('order_code', cleaned)
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
      } else {
        setOrder(data as TrackedOrder);
      }
    } finally {
      setLoading(false);
    }
  };

  const currentStatus = order?.status ?? 'Menunggu Konfirmasi';
  const stepIndex = Math.max(
    0,
    STATUS_STEPS.findIndex(
      (s) => s.toLowerCase() === currentStatus.toLowerCase()
    )
  );
  const progressPercent = ((stepIndex + 1) / STATUS_STEPS.length) * 100;

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 sm:p-8 shadow-xl space-y-6">
      <div className="space-y-1">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Cek Progres Tiket Anda
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Masukkan ID Pesanan untuk memantau pengerjaan perangkat Anda secara langsung.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleTrack(e)}
        className="flex flex-col sm:flex-row items-stretch gap-3"
      >
        <input
          type="text"
          value={ticketInput}
          onChange={(e) => setTicketInput(e.target.value)}
          placeholder="CONTOH: CWT-123456"
          className="w-full min-w-0 flex-1 px-4 py-3.5 rounded-2xl text-sm font-mono uppercase bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 transition"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-bold text-sm transition cursor-pointer"
        >
          <Search className="w-4 h-4" />
          {loading ? 'Mencari...' : 'Cek Status'}
        </button>
      </form>

      {notFound && (
        <div className="p-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-500 text-xs sm:text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>
            Kode pesanan tidak ditemukan. Periksa kembali penulisan kode tiket Anda.
          </span>
        </div>
      )}

      {order && (
        <div className="rounded-2xl border border-cyan-500/30 bg-slate-50 dark:bg-slate-950/70 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-lg bg-cyan-500/15 text-cyan-500 font-mono font-bold text-xs">
                {order.order_code}
              </span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {order.customer_name}
              </span>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                order.payment_status === 'Lunas'
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : 'bg-amber-500/15 text-amber-500'
              }`}
            >
              {order.payment_status ?? 'Belum Lunas'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              {order.device_type === 'Laptop' ? (
                <Laptop className="w-4 h-4 text-cyan-500 shrink-0" />
              ) : (
                <Monitor className="w-4 h-4 text-cyan-500 shrink-0" />
              )}
              <span>
                {order.device_type} • <strong>{order.device_model}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0" />
              <span>{order.service_package}</span>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-500 shrink-0" />
              <span>{order.booking_date || 'Jadwal fleksibel'}</span>
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-cyan-500">
                <Clock className="w-3.5 h-3.5" />
                {currentStatus}
              </span>
              <span>{Math.round(progressPercent)}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-cyan-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}