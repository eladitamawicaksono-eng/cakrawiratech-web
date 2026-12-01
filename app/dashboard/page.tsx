'use client';

import { useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import ThemeToggle from '@/components/ThemeToggle';
import { LogOut, Upload, CheckCircle2, ShieldCheck, Calendar, RefreshCw } from 'lucide-react';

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
  addon_services: string[];
  estimated_price: number;
  booking_date: string;
  booking_time: string;
  notes: string | null;
  status: 'Antrean' | 'Dikerjakan' | 'Selesai';
  payment_status: 'Belum Bayar' | 'Menunggu Verifikasi' | 'Lunas';
  payment_proof_url: string | null;
}

async function loadBookingsForUser(user: User) {
  const { data: prof } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const typedProf = (prof as Profile | null) ?? null;

  let query = supabase
    .from('bookings')
    .select('*')
    .order('booking_date', { ascending: true });

  if (typedProf?.role !== 'admin') {
    query = query.eq('user_id', user.id);
  }

  const { data: list } = await query;
  return { typedProf, list: (list as Booking[]) || [] };
}

async function uploadPaymentProof(bookingId: string, orderCode: string, file: File) {
  const fileExt = file.name.split('.').pop();
  const filePath = `${orderCode}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('payment-proofs')
    .upload(filePath, file);

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data: publicUrlData } = supabase.storage
    .from('payment-proofs')
    .getPublicUrl(filePath);

  await supabase
    .from('bookings')
    .update({
      payment_proof_url: publicUrlData.publicUrl,
      payment_status: 'Menunggu Verifikasi',
    })
    .eq('id', bookingId);
}

export default function DashboardPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(async ({ data: { session: currentSession } }) => {
      if (!active) return;
      setSession(currentSession);
      if (currentSession) {
        const res = await loadBookingsForUser(currentSession.user);
        if (!active) return;
        setProfile(res.typedProf);
        setBookings(res.list);
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (nextSession) {
        loadBookingsForUser(nextSession.user).then((res) => {
          if (!active) return;
          setProfile(res.typedProf);
          setBookings(res.list);
          setLoading(false);
        });
      } else {
        setProfile(null);
        setBookings([]);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const syncData = async (user: User) => {
    const res = await loadBookingsForUser(user);
    setProfile(res.typedProf);
    setBookings(res.list);
  };

  const handleRefresh = async () => {
    if (!session) return;
    setLoading(true);
    await syncData(session.user);
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleUploadProof = async (bookingId: string, orderCode: string, file: File) => {
    setUploadingId(bookingId);
    try {
      await uploadPaymentProof(bookingId, orderCode, file);
    } catch (err) {
      alert('Gagal mengunggah bukti: ' + (err instanceof Error ? err.message : 'Terjadi kesalahan'));
    }
    setUploadingId(null);
    if (session) await syncData(session.user);
  };

  const handleStatusChange = async (id: string, newStatus: Booking['status']) => {
    await supabase.from('bookings').update({ status: newStatus }).eq('id', id);
    if (session) await syncData(session.user);
  };

  const handleVerifyPayment = async (id: string) => {
    await supabase.from('bookings').update({ payment_status: 'Lunas' }).eq('id', id);
    if (session) await syncData(session.user);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-navy-950 text-slate-600 dark:text-slate-300">
        Memuat sistem Cakrawiratech...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50 dark:bg-navy-950">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-8 text-center shadow-lg">
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Portal Cakrawiratech</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Masuk menggunakan akun Google untuk memantau riwayat servis, mengunggah bukti pembayaran QRIS/Transfer, atau mengakses panel teknisi.
          </p>
          <button
            onClick={handleGoogleLogin}
            className="mt-6 w-full py-3 px-4 rounded-xl font-bold bg-cyan-500 hover:bg-cyan-400 text-navy-950 transition"
          >
            Masuk dengan Akun Google
          </button>
        </div>
      </div>
    );
  }

  const isAdmin = profile?.role === 'admin';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-lg text-navy-900 dark:text-white">
              CAKRAWIRA<span className="text-cyan-500">TECH</span>
            </span>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
              {isAdmin ? 'Panel Admin' : 'Dashboard Klien'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              title="Muat Ulang Data"
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-cyan-500"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <ThemeToggle />
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20"
            >
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold">
            Halo, {profile?.full_name || session.user.email}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? 'Kelola antrean jadwal drop-off, perbarui progres servis, dan verifikasi bukti pembayaran klien.'
              : 'Pantau status pengerjaan perangkat dan unggah bukti pembayaran QRIS / Transfer Anda.'}
          </p>
        </div>

        {!isAdmin && (
          <div className="mb-8 p-5 rounded-2xl border border-cyan-500/30 bg-cyan-500/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-navy-900 dark:text-white">
                Metode Pembayaran Fase 1 (QRIS / Transfer Manual)
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Silakan lakukan pembayaran setelah perangkat selesai dicek/dikerjakan, lalu unggah bukti transfer pada kartu pesanan di bawah atau konfirmasi ke WA <strong>082261249689</strong>.
              </p>
            </div>
            <a
              href="/images/qris-cakrawiratech.jpg"
              target="_blank"
              rel="noreferrer"
              className="shrink-0 px-4 py-2 rounded-xl text-xs font-bold bg-navy-900 dark:bg-cyan-500 text-white dark:text-navy-950"
            >
              Lihat Kode QRIS
            </a>
          </div>
        )}

        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 text-sm text-slate-500">
              Belum ada data pesanan servis.
            </div>
          ) : (
            bookings.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-navy-900 text-cyan-400">
                      {item.order_code}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">
                      Status: {item.status}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                        item.payment_status === 'Lunas'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {item.payment_status}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold">
                    {item.device_type} — {item.device_model}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Paket: <strong>{item.service_package}</strong> • Estimasi Rp{' '}
                    {item.estimated_price.toLocaleString('id-ID')}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-cyan-500" />
                    Jadwal: {item.booking_date} ({item.booking_time}) • Klien: {item.customer_name} ({item.customer_wa})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {isAdmin ? (
                    <>
                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value as Booking['status'])
                        }
                        className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-800"
                      >
                        <option value="Antrean">Antrean</option>
                        <option value="Dikerjakan">Dikerjakan</option>
                        <option value="Selesai">Selesai</option>
                      </select>

                      {item.payment_proof_url && (
                        <a
                          href={item.payment_proof_url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 rounded-xl text-xs font-semibold border border-cyan-500 text-cyan-600 dark:text-cyan-400"
                        >
                          Lihat Bukti Bayar
                        </a>
                      )}

                      {item.payment_status !== 'Lunas' && (
                        <button
                          onClick={() => handleVerifyPayment(item.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-navy-950"
                        >
                          <ShieldCheck className="w-4 h-4" /> Konfirmasi Lunas
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      {item.payment_status !== 'Lunas' ? (
                        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-navy-950">
                          <Upload className="w-4 h-4" />
                          {uploadingId === item.id ? 'Mengunggah...' : 'Upload Bukti Bayar'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadProof(item.id, item.order_code, file);
                            }}
                          />
                        </label>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
                          <CheckCircle2 className="w-4 h-4" /> Pembayaran Terverifikasi
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}