'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import ThemeToggle from '@/components/ThemeToggle';
import {
  LogOut,
  Upload,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  RefreshCw,
  Search,
  Laptop,
  Monitor,
  Wrench,
  Clock,
  CreditCard,
  MessageCircle,
  QrCode,
  X,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: 'client' | 'admin';
}

interface Booking {
  id: string;
  order_code: string;
  user_id: string | null;
  customer_name: string;
  customer_wa: string;
  device_type: 'Laptop' | 'PC Desktop';
  device_model: string;
  service_package: string;
  addon_services: string[] | null;
  booking_date?: string | null;
  notes?: string | null;
  status?: string;
  payment_status?: string;
  payment_proof_url?: string | null;
  total_price?: number | null;
  created_at?: string;
}

const ADMIN_EMAILS = ['cakrawiratech@gmail.com'];

const SERVICE_STATUS_STEPS = [
  'Menunggu Konfirmasi',
  'Proses Cleaning & Repaste',
  'Quality Control',
  'Selesai & Siap Diambil',
];

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Filter & Pencarian
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'unpaid' | 'done'>('all');
  const [deviceFilter, setDeviceFilter] = useState<'ALL' | 'Laptop' | 'PC Desktop'>('ALL');

  // Modal QRIS & Notifikasi Draft Booking
  const [showQrisModal, setShowQrisModal] = useState<boolean>(false);
  const [qrisImageError, setQrisImageError] = useState<boolean>(false);
  const [autoBookedCode, setAutoBookedCode] = useState<string | null>(null);

  const isAdmin = useMemo(() => {
    if (!user?.email) return false;
    return (
      profile?.role === 'admin' ||
      ADMIN_EMAILS.includes(user.email.toLowerCase())
    );
  }, [profile, user]);

  const fetchBookings = useCallback(async (currentUser: User, adminAccess: boolean) => {
    let query = supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (!adminAccess) {
      query = query.eq('user_id', currentUser.id);
    }

    const { data, error } = await query;
    if (!error && data) {
      setBookings(data as Booking[]);
    }
  }, []);

  const syncUserAndData = useCallback(
    async (currentUser: User) => {
      const emailLower = (currentUser.email ?? '').toLowerCase();
      const defaultRole: 'admin' | 'client' = ADMIN_EMAILS.includes(emailLower)
        ? 'admin'
        : 'client';

      const { data: existingById } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle();

      let resolvedProfile = existingById as Profile | null;

      if (!resolvedProfile && currentUser.email) {
        const { data: existingByEmail } = await supabase
          .from('profiles')
          .select('*')
          .eq('email', currentUser.email)
          .maybeSingle();
        resolvedProfile = existingByEmail as Profile | null;
      }

      if (!resolvedProfile) {
        const newProfile: Profile = {
          id: currentUser.id,
          email: currentUser.email ?? '',
          full_name:
            (currentUser.user_metadata?.full_name as string | undefined) ??
            currentUser.email?.split('@')[0] ??
            'Pengguna',
          phone: null,
          role: defaultRole,
        };

        const { data: inserted } = await supabase
          .from('profiles')
          .upsert(newProfile)
          .select()
          .maybeSingle();

        resolvedProfile = (inserted as Profile | null) ?? newProfile;
      }

      setProfile(resolvedProfile);

      const adminAccess =
        resolvedProfile.role === 'admin' || ADMIN_EMAILS.includes(emailLower);

      // Simpan otomatis draf booking jika user mengisi formulir sebelum login
      const pendingRaw = window.localStorage.getItem('cakrawiratech_pending_booking');
      if (pendingRaw) {
        window.localStorage.removeItem('cakrawiratech_pending_booking');
        try {
          const pendingBooking = JSON.parse(pendingRaw) as Record<string, unknown>;
          const { error: insertDraftError } = await supabase
            .from('bookings')
            .insert({
              ...pendingBooking,
              user_id: currentUser.id,
            });
          if (!insertDraftError && typeof pendingBooking.order_code === 'string') {
            setAutoBookedCode(pendingBooking.order_code);
          }
        } catch {
          // Abaikan jika format draf tidak valid
        }
      }

      await fetchBookings(currentUser, adminAccess);
    },
    [fetchBookings]
  );

  useEffect(() => {
    let isMounted = true;

    async function initSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!isMounted) return;

      if (session?.user) {
        setUser(session.user);
        await syncUserAndData(session.user);
      }
      if (isMounted) {
        setLoading(false);
      }
    }

    void initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        void syncUserAndData(currentUser);
      } else {
        setProfile(null);
        setBookings([]);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [syncUserAndData]);

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setBookings([]);
  };

  const handleManualRefresh = async () => {
    if (!user) return;
    setRefreshing(true);
    await syncUserAndData(user);
    setRefreshing(false);
  };

  const handleStatusChange = async (bookingId: string, newStatus: string) => {
    setUpdatingId(bookingId);
    const { error } = await supabase
      .from('bookings')
      .update({ status: newStatus })
      .eq('id', bookingId);

    if (!error) {
      setBookings((prev) =>
        prev.map((item) =>
          item.id === bookingId ? { ...item, status: newStatus } : item
        )
      );
    }
    setUpdatingId(null);
  };

  const handleVerifyPayment = async (bookingId: string) => {
    setUpdatingId(bookingId);
    const { error } = await supabase
      .from('bookings')
      .update({ payment_status: 'Lunas' })
      .eq('id', bookingId);

    if (!error) {
      setBookings((prev) =>
        prev.map((item) =>
          item.id === bookingId ? { ...item, payment_status: 'Lunas' } : item
        )
      );
    }
    setUpdatingId(null);
  };

  const handleUploadProof = async (bookingId: string, file: File) => {
    setUploadingId(bookingId);
    try {
      const fileExt = file.name.split('.').pop() ?? 'jpg';
      const filePath = `proofs/${bookingId}-${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        alert('Gagal mengunggah file. Pastikan bucket payment-proofs tersedia di Supabase.');
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from('payment-proofs').getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('bookings')
        .update({
          payment_proof_url: publicUrl,
          payment_status: 'Menunggu Verifikasi',
        })
        .eq('id', bookingId);

      if (!updateError) {
        setBookings((prev) =>
          prev.map((item) =>
            item.id === bookingId
              ? {
                  ...item,
                  payment_proof_url: publicUrl,
                  payment_status: 'Menunggu Verifikasi',
                }
              : item
          )
        );
      }
    } finally {
      setUploadingId(null);
    }
  };

  const formatWaLink = (booking: Booking) => {
    const cleanPhone = booking.customer_wa.replace(/\D/g, '');
    const normalizedPhone = cleanPhone.startsWith('0')
      ? `62${cleanPhone.slice(1)}`
      : cleanPhone;
    const currentStatus = booking.status ?? 'Menunggu Konfirmasi';
    const message = encodeURIComponent(
      `Halo Kak ${booking.customer_name}, update pesanan Cakrawiratech (${booking.order_code}) untuk ${booking.device_type} ${booking.device_model}:\n\n• Paket: ${booking.service_package}\n• Status Servis: ${currentStatus}\n• Pembayaran: ${booking.payment_status ?? 'Belum Lunas'}\n\nTerima kasih telah mempercayakan perangkat Anda kepada Cakrawiratech!`
    );
    return `https://wa.me/${normalizedPhone}?text=${message}`;
  };

  const stats = useMemo(() => {
    const total = bookings.length;
    const done = bookings.filter((b) =>
      (b.status ?? '').toLowerCase().includes('selesai')
    ).length;
    const active = total - done;
    const paid = bookings.filter((b) => b.payment_status === 'Lunas').length;
    return { total, active, done, paid };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((item) => {
      const matchesSearch =
        item.order_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.device_model.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (deviceFilter !== 'ALL' && item.device_type !== deviceFilter) {
        return false;
      }

      const isDone = (item.status ?? '').toLowerCase().includes('selesai');
      if (statusFilter === 'active' && isDone) return false;
      if (statusFilter === 'done' && !isDone) return false;
      if (statusFilter === 'unpaid' && item.payment_status === 'Lunas') return false;

      return true;
    });
  }, [bookings, searchQuery, statusFilter, deviceFilter]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200">
        <div className="flex items-center gap-3 text-sm font-medium">
          <RefreshCw className="w-5 h-5 animate-spin text-cyan-500" />
          Memuat Portal Cakrawiratech...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-xl text-center">
          <div className="mx-auto mb-4 w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Portal Cakrawiratech
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Masuk menggunakan akun Google untuk memantau riwayat servis, mengunggah bukti pembayaran QRIS/Transfer, atau mengakses panel teknisi.
          </p>
          <button
            onClick={() => void handleGoogleLogin()}
            className="mt-6 w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold transition cursor-pointer"
          >
            Masuk dengan Akun Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-extrabold tracking-tight text-lg">
              CAKRAWIRA<span className="text-cyan-500">TECH</span>
            </Link>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                isAdmin
                  ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                  : 'bg-cyan-500/10 text-cyan-500 border-cyan-500/30'
              }`}
            >
              {isAdmin ? 'Dashboard Admin' : 'Dashboard Klien'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => void handleManualRefresh()}
              title="Muat Ulang Data"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 transition cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? 'animate-spin text-cyan-500' : ''}`}
              />
            </button>
            <ThemeToggle />
            <button
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-rose-500/30 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Banner Konfirmasi Draf Booking Otomatis */}
        {autoBookedCode && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center justify-between gap-3 text-sm text-emerald-500">
            <span>
              Booking Anda dengan kode tiket{' '}
              <strong className="font-mono">{autoBookedCode}</strong> berhasil dicatat ke sistem!
            </span>
            <button
              type="button"
              onClick={() => setAutoBookedCode(null)}
              aria-label="Tutup notifikasi"
              className="p-1 rounded-lg hover:bg-emerald-500/20 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Sapaan & Banner Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Halo, {profile?.full_name || user.email}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {isAdmin
                ? 'Kelola seluruh antrean servis masuk, perbarui progres pengerjaan, dan verifikasi pembayaran pelanggan.'
                : 'Pantau status pengerjaan perangkat dan unggah bukti pembayaran QRIS / Transfer Anda.'}
            </p>
          </div>
          {!isAdmin && (
            <Link
              href="/#booking"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition"
            >
              + Booking Servis Baru
            </Link>
          )}
        </div>

        {/* Kartu Statistik KPI */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>Total Pesanan</span>
              <Wrench className="w-4 h-4 text-cyan-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.total}</p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>Antrean Aktif</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.active}</p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>Selesai Servis</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.done}</p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>Pembayaran Lunas</span>
              <CreditCard className="w-4 h-4 text-indigo-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.paid}</p>
          </div>
        </div>

        {/* Banner Metode Pembayaran */}
        <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-base text-slate-900 dark:text-white">
              Metode Pembayaran Fase 1 (QRIS / Transfer Manual)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Silakan lakukan pembayaran setelah perangkat selesai dicek/dikerjakan, lalu unggah bukti transfer pada kartu pesanan atau konfirmasi ke WA{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                082261249689
              </span>
              .
            </p>
          </div>
          <button
            onClick={() => setShowQrisModal(true)}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            Lihat Kode QRIS
          </button>
        </div>

        {/* Bar Pencarian & Filter */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white dark:bg-slate-900/70 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode order, nama pelanggan, atau model laptop/PC..."
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'active', label: 'Aktif' },
                { id: 'unpaid', label: 'Belum Lunas' },
                { id: 'done', label: 'Selesai' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <select
              value={deviceFilter}
              onChange={(e) =>
                setDeviceFilter(e.target.value as 'ALL' | 'Laptop' | 'PC Desktop')
              }
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
            >
              <option value="ALL">Semua Perangkat</option>
              <option value="Laptop">Laptop</option>
              <option value="PC Desktop">PC Desktop</option>
            </select>
          </div>
        </div>

        {/* Daftar Kartu Pesanan */}
        {filteredBookings.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Belum ada data pesanan servis yang sesuai dengan filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredBookings.map((item) => {
              const currentStatus = item.status ?? 'Menunggu Konfirmasi';
              const stepIndex = Math.max(
                0,
                SERVICE_STATUS_STEPS.findIndex(
                  (s) => s.toLowerCase() === currentStatus.toLowerCase()
                )
              );
              const progressPercent = ((stepIndex + 1) / SERVICE_STATUS_STEPS.length) * 100;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 sm:p-6 shadow-sm space-y-4"
                >
                  {/* Baris Atas Kartu */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="px-3 py-1 rounded-lg bg-cyan-500/10 text-cyan-500 font-mono font-bold text-xs">
                        {item.order_code}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                        {item.device_type === 'Laptop' ? (
                          <Laptop className="w-3.5 h-3.5 text-cyan-500" />
                        ) : (
                          <Monitor className="w-3.5 h-3.5 text-cyan-500" />
                        )}
                        {item.device_type} • {item.device_model}
                      </span>
                      {item.booking_date && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {item.booking_date}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          item.payment_status === 'Lunas'
                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-500 border border-amber-500/30'
                        }`}
                      >
                        {item.payment_status ?? 'Belum Lunas'}
                      </span>
                    </div>
                  </div>

                  {/* Detail Pelanggan & Paket */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Pelanggan</p>
                      <p className="font-semibold mt-0.5">{item.customer_name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        WA: {item.customer_wa}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Paket Layanan</p>
                      <p className="font-semibold text-cyan-500 mt-0.5">
                        {item.service_package}
                      </p>
                      {item.addon_services && item.addon_services.length > 0 && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Add-on: {item.addon_services.join(', ')}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Status Pengerjaan
                      </p>
                      <p className="font-semibold mt-0.5">{currentStatus}</p>
                      {item.notes && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Catatan: {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar Tahapan Servis */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Progres Pengerjaan</span>
                      <span>{Math.round(progressPercent)}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-cyan-500 transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Tombol Aksi Admin vs Klien */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.payment_proof_url && (
                        <a
                          href={item.payment_proof_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Lihat Bukti Bayar
                        </a>
                      )}

                      {isAdmin && (
                        <a
                          href={formatWaLink(item)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/20 transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Kirim Update WA
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isAdmin ? (
                        <>
                          <select
                            disabled={updatingId === item.id}
                            value={currentStatus}
                            onChange={(e) =>
                              void handleStatusChange(item.id, e.target.value)
                            }
                            className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none cursor-pointer"
                          >
                            {SERVICE_STATUS_STEPS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>

                          {item.payment_status !== 'Lunas' && (
                            <button
                              disabled={updatingId === item.id}
                              onClick={() => void handleVerifyPayment(item.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition cursor-pointer"
                            >
                              <ShieldCheck className="w-4 h-4" />
                              Konfirmasi Lunas
                            </button>
                          )}
                        </>
                      ) : (
                        item.payment_status !== 'Lunas' && (
                          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition">
                            <Upload className="w-4 h-4" />
                            {uploadingId === item.id
                              ? 'Mengunggah...'
                              : 'Upload Bukti Bayar'}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  void handleUploadProof(item.id, file);
                                }
                              }}
                            />
                          </label>
                        )
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal QRIS */}
      {showQrisModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="max-w-sm w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Pembayaran QRIS Cakrawiratech</h3>
              <button
                onClick={() => setShowQrisModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex flex-col items-center justify-center text-center">
              {!qrisImageError ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/qris.png"
                    alt="Kode QRIS Cakrawiratech"
                    onError={() => setQrisImageError(true)}
                    className="w-56 h-56 object-contain rounded-lg"
                  />
                </>
              ) : (
                <div className="py-6 space-y-2">
                  <QrCode className="w-12 h-12 mx-auto text-cyan-500" />
                  <p className="text-sm font-semibold">QRIS / Transfer Manual</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Letakkan file gambar QRIS bernama <code className="text-cyan-500">qris.png</code> ke dalam folder <code className="text-cyan-500">public/</code> atau hubungi WhatsApp Admin di{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      082261249689
                    </span>
                    .
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowQrisModal(false)}
              className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}