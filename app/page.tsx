'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import ThemeToggle from '@/components/ThemeToggle';
import BookingForm from '@/components/BookingForm';
import OrderTracker from '@/components/OrderTracker';
import {
  Sparkles,
  ShieldCheck,
  Cpu,
  ThermometerSnowflake,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Menu,
  X,
  ArrowRight,
  Wrench,
  CheckCircle2,
  Clock,
  Smartphone,
  LogOut,
} from 'lucide-react';

interface LobbySlide {
  badge: string;
  title: string;
  subtitle: string;
  highlight: string;
  accent: string;
  ctaLabel: string;
  ctaHref: string;
}

const LOBBY_SLIDES: LobbySlide[] = [
  {
    badge: 'Deep Cleaning & Thermal Care',
    title: 'Turunkan Suhu Laptop Hingga 20°C Tanpa Throttling',
    subtitle:
      'Pembersihan debu mikro pada heatsink dan kipas disertai penggantian pasta termal performa tinggi untuk menjaga FPS dan umur komponen.',
    highlight: 'Gratis Pengecekan Suhu Awal & Akhir',
    accent: 'from-cyan-500/20 via-sky-500/10 to-transparent',
    ctaLabel: 'Booking Deep Cleaning',
    ctaHref: '#booking',
  },
  {
    badge: 'Transparansi Foto Pengerjaan',
    title: 'Dokumentasi Kondisi Sebelum & Sesudah Servis',
    subtitle:
      'Setiap tahap pembongkaran, pembersihan heatsink, hingga aplikasi thermal paste didokumentasikan secara transparan untuk ketenangan Anda.',
    highlight: '100% Tanpa Tukar Komponen',
    accent: 'from-emerald-500/20 via-teal-500/10 to-transparent',
    ctaLabel: 'Lihat Paket Layanan',
    ctaHref: '#paket',
  },
  {
    badge: 'Bundling Performa Maksimal',
    title: 'Cleaning Menyeluruh + Install Ulang Windows / Linux',
    subtitle:
      'Kombinasikan perawatan fisik perangkat keras dengan sistem operasi yang segar, bebas bloatware, dan siap dipakai kerja maupun gaming.',
    highlight: 'Hemat & Selesai di Hari yang Sama',
    accent: 'from-amber-500/20 via-orange-500/10 to-transparent',
    ctaLabel: 'Pilih Paket Bundling',
    ctaHref: '#booking',
  },
  {
    badge: 'Portal Klien & QRIS Real-Time',
    title: 'Pantau Progres Servis & Bayar QRIS dari Smartphone',
    subtitle:
      'Satu akun Google menghubungkan jadwal booking, pelacakan status teknisi secara langsung, hingga unggah bukti pembayaran QRIS.',
    highlight: 'Terintegrasi Penuh dengan Dashboard',
    accent: 'from-indigo-500/20 via-cyan-500/10 to-transparent',
    ctaLabel: 'Buka Portal Dashboard',
    ctaHref: '/dashboard',
  },
];

const PRICING_CARDS = [
  {
    name: 'Basic Cleaning & Dusting',
    price: 'Rp 85.000',
    tag: 'Perawatan Rutin',
    features: [
      'Pembersihan kipas & ventilasi udara',
      'Pembersihan keyboard, layar, & casing',
      'Pengecekan suhu idle & load',
      'Estimasi pengerjaan 45–60 menit',
    ],
  },
  {
    name: 'Deep Cleaning + Repaste Thermal',
    price: 'Rp 150.000',
    tag: 'Paling Populer',
    featured: true,
    features: [
      'Bongkar total heatsink & motherboard',
      'Bersihkan kerak debu mikro menyeluruh',
      'Repaste thermal paste performa tinggi',
      'Foto dokumentasi sebelum & sesudah',
    ],
  },
  {
    name: 'Ultimate Overhaul + Thermal Pad',
    price: 'Rp 250.000',
    tag: 'Laptop Gaming & PC',
    features: [
      'Semua fitur Deep Cleaning + Repaste',
      'Penggantian thermal pad VRM & VRAM',
      'Optimasi startup & manajemen kabel PC',
      'Garansi perawatan 30 hari',
    ],
  },
];

const ADMIN_EMAILS = ['cakrawiratech@gmail.com'];

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [activeOrderCount, setActiveOrderCount] = useState<number>(0);

  // State Slider
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // State Mobile Menu & Selected Package
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [selectedPackage, setSelectedPackage] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    let mounted = true;

    async function checkSessionAndOrders() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!mounted) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        const emailLower = (currentUser.email ?? '').toLowerCase();
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', currentUser.id)
          .maybeSingle();

        const adminRole =
          profile?.role === 'admin' || ADMIN_EMAILS.includes(emailLower);

        if (mounted) {
          setIsAdmin(adminRole);
        }

        let bookingQuery = supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true });

        if (!adminRole) {
          bookingQuery = bookingQuery.eq('user_id', currentUser.id);
        }

        const { count } = await bookingQuery;
        if (mounted && typeof count === 'number') {
          setActiveOrderCount(count);
        }
      }
    }

    void checkSessionAndOrders();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setActiveOrderCount(0);
      } else {
        void checkSessionAndOrders();
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Auto-slide setiap 5.5 detik
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % LOBBY_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % LOBBY_SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + LOBBY_SLIDES.length) % LOBBY_SLIDES.length
    );
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 45) nextSlide();
    if (diff < -45) prevSlide();
    setTouchStartX(null);
  };

  const handleSelectPackage = (pkgName: string) => {
    setSelectedPackage(pkgName);
    const bookingEl = document.getElementById('booking');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleQuickLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setActiveOrderCount(0);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors overflow-x-hidden">
      {/* Header Utama */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-extrabold tracking-tight text-lg sm:text-xl">
            CAKRAWIRA<span className="text-cyan-500">TECH</span>
          </Link>

          {/* Navigasi Desktop */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#keunggulan" className="hover:text-cyan-500 transition">
              Keunggulan
            </a>
            <a href="#paket" className="hover:text-cyan-500 transition">
              Paket Harga
            </a>
            <a href="#booking" className="hover:text-cyan-500 transition">
              Booking
            </a>
            <a href="#lacak" className="hover:text-cyan-500 transition">
              Lacak Servis
            </a>
          </nav>

          {/* Tombol Kanan Desktop & Mobile */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs sm:text-sm transition-all duration-300 hover:-translate-y-0.5"
            >
              <LayoutDashboard className="w-4 h-4" />
              {user
                ? isAdmin
                  ? 'Dashboard Admin'
                  : 'Dashboard Saya'
                : 'Portal Klien'}
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menu Navigasi"
              className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 transition cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Drawer Navigasi Smartphone */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-3 animate-fade-up">
            <div className="grid grid-cols-2 gap-2 text-sm font-semibold">
              <a
                href="#keunggulan"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-center"
              >
                Keunggulan
              </a>
              <a
                href="#paket"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-center"
              >
                Paket Harga
              </a>
              <a
                href="#booking"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-center"
              >
                Booking Servis
              </a>
              <a
                href="#lacak"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-center"
              >
                Lacak Tiket
              </a>
            </div>

            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 rounded-xl bg-cyan-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4" />
              {user
                ? isAdmin
                  ? 'Buka Dashboard Admin'
                  : 'Buka Dashboard Klien'
                : 'Login & Buka Portal Klien'}
            </Link>
          </div>
        )}
      </header>

      {/* Banner Terpadu Saat Sudah Login (Menyatukan Lobby & Dashboard) */}
      {user && (
        <div className="border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 via-sky-500/5 to-transparent">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold bg-emerald-500/15 text-emerald-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Sesi Aktif
              </span>
              <span className="font-semibold">
                {(user.user_metadata?.full_name as string | undefined) || user.email}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                • {activeOrderCount} Pesanan Tercatat
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                {isAdmin ? 'Kelola Antrean Admin' : 'Buka Dashboard Saya'}
              </Link>
              <button
                type="button"
                onClick={() => void handleQuickLogout()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 text-xs font-semibold hover:bg-rose-500/20 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-16 sm:space-y-24">
        {/* Hero Section dengan Animasi Halus */}
        <section className="relative rounded-3xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 p-6 sm:p-12 overflow-hidden shadow-xl animate-fade-up">
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-500/10 blur-3xl" />

          <div className="relative z-10 max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-500 border border-cyan-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Spesialis Perawatan & Deep Cleaning Laptop / PC
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Kembalikan Performa Dingin &amp; Senyap{' '}
              <span className="text-cyan-500">Perangkat Anda.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              Cakrawiratech menghadirkan layanan pembersihan menyeluruh, penggantian thermal paste premium, dan pemantauan status servis secara real-time dalam satu portal terpadu.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <a
                href="#booking"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:-translate-y-0.5"
              >
                {user ? 'Booking Servis Sekarang' : 'Login & Booking Servis'}
                <ArrowRight className="w-4 h-4" />
              </a>

              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 hover:border-cyan-500/50 font-semibold text-sm transition-all duration-300 hover:-translate-y-0.5"
              >
                <LayoutDashboard className="w-4 h-4 text-cyan-500" />
                {user ? 'Masuk ke Dashboard' : 'Portal Klien / Admin'}
              </Link>
            </div>
          </div>
        </section>

        {/* Interactive Showcase & Promo Slider (Carousel + Touch Swipe Mobile) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">Sorotan Layanan &amp; Promo</h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Geser atau gunakan tombol navigasi untuk melihat keunggulan Cakrawiratech
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Slide Sebelumnya"
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-cyan-500 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Slide Berikutnya"
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-cyan-500 transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-lg"
          >
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {LOBBY_SLIDES.map((slide) => (
                <div
                  key={slide.title}
                  className={`w-full shrink-0 p-6 sm:p-10 bg-gradient-to-br ${slide.accent}`}
                >
                  <div className="max-w-2xl space-y-4">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-500">
                      {slide.badge}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold leading-snug">
                      {slide.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {slide.subtitle}
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
                        <CheckCircle2 className="w-4 h-4" />
                        {slide.highlight}
                      </span>

                      {slide.ctaHref.startsWith('/') ? (
                        <Link
                          href={slide.ctaHref}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
                        >
                          {slide.ctaLabel}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <a
                          href={slide.ctaHref}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
                        >
                          {slide.ctaLabel}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Indikator Titik Slide */}
            <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-2">
              {LOBBY_SLIDES.map((slide, index) => (
                <button
                  key={slide.badge}
                  type="button"
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Pilih slide ${index + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    currentSlide === index
                      ? 'w-7 bg-cyan-500'
                      : 'w-2 bg-slate-300 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Keunggulan Layanan */}
        <section id="keunggulan" className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold">Mengapa Cakrawiratech?</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Standar pengerjaan rapi, aman, dan terpantau langsung dari ponsel Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: ThermometerSnowflake,
                title: 'Suhu Stabil & Dingin',
                desc: 'Mengatasi overheat dan thermal throttling pada laptop kerja maupun gaming.',
              },
              {
                icon: ShieldCheck,
                title: 'Aman & Bergaransi',
                desc: 'Penanganan ESD-safe serta dokumentasi foto kondisi dalam perangkat.',
              },
              {
                icon: Clock,
                title: 'Pengerjaan Terjadwal',
                desc: 'Pilih tanggal dan jam drop-off sesuai waktu luang Anda tanpa antre lama.',
              },
              {
                icon: Smartphone,
                title: 'Pantau via Dashboard',
                desc: 'Cek progres dari pembersihan hingga siap diambil lewat smartphone.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-cyan-500/50 transition-all duration-300 hover:-translate-y-1.5 shadow-sm"
                >
                  <div className="w-11 h-11 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base">{item.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Paket Harga */}
        <section id="paket" className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold">Pilihan Paket Servis</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Klik paket yang sesuai untuk langsung mengisi formulir pemesanan di bawah.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRICING_CARDS.map((card) => (
              <div
                key={card.name}
                className={`rounded-3xl p-6 sm:p-8 border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 ${
                  card.featured
                    ? 'border-cyan-500 bg-gradient-to-b from-cyan-500/10 via-white to-white dark:via-slate-900 dark:to-slate-900 shadow-xl shadow-cyan-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70'
                }`}
              >
                <div className="space-y-4">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                      card.featured
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {card.tag}
                  </span>
                  <h3 className="text-xl font-bold">{card.name}</h3>
                  <p className="text-3xl font-extrabold text-cyan-500">{card.price}</p>
                  <ul className="space-y-2.5 pt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {card.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPackage(card.name)}
                  className={`mt-6 w-full py-3 rounded-xl font-bold text-sm transition cursor-pointer ${
                    card.featured
                      ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-cyan-500 hover:text-slate-950'
                  }`}
                >
                  Pilih Paket Ini
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Bagian Booking (Wajib Login Google) */}
        <section id="booking" className="space-y-6 scroll-mt-24">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-500">
              <Wrench className="w-3.5 h-3.5" />
              Reservasi Jadwal Online
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold">Booking Jadwal Servis</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Pesanan terhubung otomatis dengan Dashboard Anda untuk pelacakan status &amp; pembayaran QRIS.
            </p>
          </div>

          <BookingForm
            key={selectedPackage ?? 'default'}
            initialPackage={selectedPackage}
          />
        </section>

        {/* Bagian Lacak Pesanan Publik */}
        <section id="lacak" className="space-y-6 scroll-mt-24">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-500">
              <Cpu className="w-3.5 h-3.5" />
              Cek Status Cepat
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold">Lacak Status Servis</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Masukkan kode tiket pemesanan Anda (contoh: CKR-123456) untuk melihat progres pengerjaan.
            </p>
          </div>

          <OrderTracker />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            © {new Date().getFullYear()} Cakrawiratech. Spesialis Perawatan Laptop &amp; PC.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="hover:text-cyan-500 transition">
              Dashboard Klien &amp; Admin
            </Link>
            <a
              href="https://wa.me/6282261249689"
              target="_blank"
              rel="noreferrer"
              className="hover:text-cyan-500 transition"
            >
              WhatsApp: 082261249689
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}