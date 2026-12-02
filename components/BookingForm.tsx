'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import {
  Laptop,
  Monitor,
  Calendar,
  Clock,
  Wrench,
  Send,
  Lock,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface BookingFormProps {
  initialPackage?: string;
}

const SERVICE_PACKAGES = [
  {
    name: 'Basic Cleaning & Dusting',
    price: 85000,
    desc: 'Pembersihan kipas, heatsink, keyboard, & bodi luar',
  },
  {
    name: 'Deep Cleaning + Repaste Thermal',
    price: 150000,
    desc: 'Bongkar total + pasta termal performa tinggi',
  },
  {
    name: 'Ultimate Overhaul + Thermal Pad',
    price: 250000,
    desc: 'Deep cleaning + repaste + ganti thermal pad VRM/VRAM',
  },
];

const ADDON_OPTIONS = [
  { label: 'Upgrade RAM / SSD (Konsultasi & Pasang)', price: 0 },
  { label: 'Install Ulang Windows / Linux', price: 50000 },
];

const TIME_SLOTS = [
  '08:00 WIB',
  '09:00 WIB',
  '10:30 WIB',
  '13:00 WIB',
  '15:00 WIB',
  '17:00 WIB',
];

export default function BookingForm({ initialPackage }: BookingFormProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const [customerName, setCustomerName] = useState<string>('');
  const [customerWa, setCustomerWa] = useState<string>('');
  const [deviceType, setDeviceType] = useState<'Laptop' | 'PC Desktop'>('Laptop');
  const [deviceModel, setDeviceModel] = useState<string>('');
  const [selectedPackage, setSelectedPackage] = useState<string>(
  initialPackage || SERVICE_PACKAGES[0].name
 );
  const [bookingDate, setBookingDate] = useState<string>('');
  const [bookingTime, setBookingTime] = useState<string>('09:00 WIB');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [notes, setNotes] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [createdOrderCode, setCreatedOrderCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!mounted) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        const metaName = currentUser.user_metadata?.full_name as string | undefined;
        if (metaName) {
          setCustomerName((prev) => prev || metaName);
        }
      }
      setAuthLoading(false);
    }

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        const metaName = currentUser.user_metadata?.full_name as string | undefined;
        if (metaName) {
          setCustomerName((prev) => prev || metaName);
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const estimatedTotal = useMemo(() => {
    const pkg = SERVICE_PACKAGES.find((p) => p.name === selectedPackage);
    const basePrice = pkg ? pkg.price : 85000;
    const addonTotal = selectedAddons.reduce((sum, label) => {
      const found = ADDON_OPTIONS.find((a) => a.label === label);
      return sum + (found ? found.price : 0);
    }, 0);
    return basePrice + addonTotal;
  }, [selectedPackage, selectedAddons]);

  const handleLoginToBook = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/#booking`,
      },
    });
  };

  const toggleAddon = (label: string) => {
    setSelectedAddons((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setErrorMsg(null);
    setSubmitting(true);

    try {
      const randomCode = Math.floor(100000 + Math.random() * 900000);
      const orderCode = `CKR-${randomCode}`;
      const combinedNotes = [
        `Jam Drop-Off: ${bookingTime}`,
        notes.trim() ? notes.trim() : null,
      ]
        .filter(Boolean)
        .join(' | ');

      const { error } = await supabase.from('bookings').insert({
        order_code: orderCode,
        user_id: user.id,
        customer_name: customerName.trim(),
        customer_wa: customerWa.trim(),
        device_type: deviceType,
        device_model: deviceModel.trim(),
        service_package: selectedPackage,
        addon_services: selectedAddons,
        booking_date: bookingDate || null,
        notes: combinedNotes,
        status: 'Menunggu Konfirmasi',
        payment_status: 'Belum Lunas',
        total_price: estimatedTotal,
      });

      if (error) {
        setErrorMsg(`Gagal menyimpan pesanan: ${error.message}`);
        return;
      }

      setCreatedOrderCode(orderCode);

      const waMessage = encodeURIComponent(
        `Halo Admin Cakrawiratech, saya sudah melakukan booking servis:\n\n` +
          `• Kode Order: ${orderCode}\n` +
          `• Nama: ${customerName.trim()}\n` +
          `• Perangkat: ${deviceType} - ${deviceModel.trim()}\n` +
          `• Paket: ${selectedPackage}\n` +
          `• Jadwal: ${bookingDate || '-'} (${bookingTime})\n` +
          `• Tambahan: ${selectedAddons.length > 0 ? selectedAddons.join(', ') : 'Tidak ada'}\n` +
          `• Estimasi Biaya: Rp ${estimatedTotal.toLocaleString('id-ID')}\n` +
          `• Catatan: ${notes.trim() || '-'}`
      );

      window.open(`https://wa.me/6282261249689?text=${waMessage}`, '_blank');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 text-center text-sm text-slate-500">
        Memeriksa sesi akun...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-white via-slate-50 to-cyan-50/40 dark:from-slate-900 dark:via-slate-900/95 dark:to-cyan-950/20 p-8 sm:p-10 shadow-xl text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-500 flex items-center justify-center animate-float-slow">
          <Lock className="w-7 h-7" />
        </div>
        <div className="max-w-lg mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-500">
            <Sparkles className="w-3.5 h-3.5" />
            Terintegrasi dengan Dashboard Klien
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Login Terlebih Dahulu untuk Booking Servis
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Masuk dengan akun Google agar tiket pesanan otomatis tersimpan di{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              Dashboard Klien
            </span>
            , memudahkan pantauan progres pengerjaan dan unggah bukti pembayaran QRIS.
          </p>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => void handleLoginToBook()}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
          >
            Masuk dengan Akun Google
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (createdOrderCode) {
    return (
      <div className="rounded-3xl border border-emerald-500/30 bg-white dark:bg-slate-900/90 p-8 sm:p-10 text-center space-y-5 shadow-xl">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
            Booking Berhasil Tercatat
          </p>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Kode Tiket: <span className="font-mono text-cyan-500">{createdOrderCode}</span>
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Pesanan Anda sudah masuk ke antrean sistem dan dapat langsung dipantau melalui Dashboard.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition"
          >
            Buka Dashboard Sekarang
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreatedOrderCode(null);
              setDeviceModel('');
              setNotes('');
              setSelectedAddons([]);
            }}
            className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Buat Pesanan Lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 sm:p-8 shadow-xl space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Login sebagai{' '}
          <span className="font-semibold text-cyan-500">{user.email}</span>
        </div>
        <Link
          href="/dashboard"
          className="text-xs font-semibold text-cyan-500 hover:underline inline-flex items-center gap-1"
        >
          Lihat Riwayat di Dashboard
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {/* Nama & WhatsApp */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Nama Lengkap *
          </label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Contoh: Jundan Pratama"
            className="w-full px-4 py-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Nomor WhatsApp Aktif *
          </label>
          <input
            type="tel"
            required
            value={customerWa}
            onChange={(e) => setCustomerWa(e.target.value)}
            placeholder="Contoh: 088290944871"
            className="w-full px-4 py-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>
      </div>

      {/* Jenis & Model Perangkat */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Jenis Perangkat *
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {(['Laptop', 'PC Desktop'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setDeviceType(type)}
                className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold border flex items-center justify-center gap-2 transition cursor-pointer ${
                  deviceType === type
                    ? 'border-cyan-500 bg-cyan-500/10 text-cyan-500'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400'
                }`}
              >
                {type === 'Laptop' ? (
                  <Laptop className="w-4 h-4" />
                ) : (
                  <Monitor className="w-4 h-4" />
                )}
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Merek & Tipe Perangkat *
          </label>
          <input
            type="text"
            required
            value={deviceModel}
            onChange={(e) => setDeviceModel(e.target.value)}
            placeholder="Contoh: Lenovo Legion 5 / Asus ROG"
            className="w-full px-4 py-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>
      </div>

      {/* Pilihan Paket Servis */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
          Pilih Paket Layanan *
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {SERVICE_PACKAGES.map((pkg) => {
            const active = selectedPackage === pkg.name;
            return (
              <button
                key={pkg.name}
                type="button"
                onClick={() => setSelectedPackage(pkg.name)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-cyan-500 bg-cyan-500/10 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <p className="font-bold text-sm text-slate-900 dark:text-white">
                  {pkg.name}
                </p>
                <p className="text-xs font-extrabold text-cyan-500 mt-1">
                  Rp {pkg.price.toLocaleString('id-ID')}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                  {pkg.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tanggal & Jam Operasional */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            <Calendar className="w-3.5 h-3.5 text-cyan-500" />
            Tanggal Drop-Off *
          </label>
          <input
            type="date"
            required
            value={bookingDate}
            onChange={(e) => setBookingDate(e.target.value)}
            className="w-full px-4 py-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 transition"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-500" />
            Jam Operasional (07:30 – 18:00 WIB) *
          </label>
          <select
            value={bookingTime}
            onChange={(e) => setBookingTime(e.target.value)}
            className="w-full px-4 py-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 transition"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Kebutuhan Tambahan */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
          <Wrench className="w-3.5 h-3.5 text-cyan-500" />
          Kebutuhan Tambahan (Opsional)
        </label>
        <div className="flex flex-wrap gap-2.5">
          {ADDON_OPTIONS.map((addon) => {
            const checked = selectedAddons.includes(addon.label);
            return (
              <button
                key={addon.label}
                type="button"
                onClick={() => toggleAddon(addon.label)}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  checked
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-500'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400'
                }`}
              >
                {checked ? '✓ ' : '+ '}
                {addon.label}
                {addon.price > 0 ? ` (+Rp ${addon.price.toLocaleString('id-ID')})` : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Keluhan */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
          Keluhan / Catatan Khusus
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Kipas berisik, suhu cepat panas saat main game, atau debu tebal..."
          className="w-full px-4 py-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 transition"
        />
      </div>

      {/* Footer Estimasi & Tombol Submit */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Estimasi Biaya Awal</p>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Mulai dari Rp {estimatedTotal.toLocaleString('id-ID')}
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {submitting ? 'Menyimpan Pesanan...' : 'Booking & Konfirmasi via WhatsApp'}
        </button>
      </div>
    </form>
  );
}