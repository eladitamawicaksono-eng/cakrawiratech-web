import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';
import BookingForm from '@/components/BookingForm';
import OrderTracker from '@/components/OrderTracker';
import {
  Cpu,
  Thermometer,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  MessageCircle,
  LayoutDashboard,
  CheckCircle2,
  Clock,
} from 'lucide-react';

const PACKAGES = [
  {
    name: 'Basic Cleaning',
    price: 'Rp 75.000',
    desc: 'Pembersihan debu ringan bagian luar dan kipas tanpa pembongkaran heatsink.',
    features: [
      'Pembersihan debu kisi ventilasi & kipas',
      'Pembersihan layar, keyboard, dan bodi',
      'Pengecekan suhu awal & akhir',
      'Estimasi pengerjaan 30–45 menit',
    ],
    highlighted: false,
  },
  {
    name: 'Deep Clean + Repaste',
    price: 'Rp 150.000',
    desc: 'Paket paling diminati untuk mengatasi laptop/PC cepat panas dan kipas berisik.',
    features: [
      'Pembongkaran & pembersihan menyeluruh komponen',
      'Ganti thermal paste high-performance',
      'Pembersihan kipas & heatsink hingga tuntas',
      'Stress test suhu & garansi servis 14 hari',
    ],
    highlighted: true,
  },
  {
    name: 'Full Overhaul PC / Gaming',
    price: 'Rp 250.000',
    desc: 'Perawatan lengkap untuk PC rakitan dan laptop gaming dengan beban kerja berat.',
    features: [
      'Deep cleaning total seluruh komponen & casing',
      'Repaste CPU & GPU + pengecekan thermal pad',
      'Perapian manajemen kabel (PC Desktop)',
      'Optimasi startup & garansi servis 30 hari',
    ],
    highlighted: false,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-navy-950/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="font-extrabold text-xl tracking-tight text-navy-900 dark:text-white">
            CAKRAWIRA<span className="text-cyan-500">TECH</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#layanan" className="hover:text-cyan-500 transition">
              Layanan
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

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-navy-900 dark:bg-cyan-500 text-white dark:text-navy-950 hover:opacity-90 transition"
            >
              <LayoutDashboard className="w-4 h-4" />
              Portal Klien
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-16 md:py-24 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Spesialis Cleaning & Perawatan PC / Laptop
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-navy-900 dark:text-white leading-tight">
              Kembalikan Performa Dingin &amp; Senyap Perangkat Anda
            </h1>

            <p className="mt-5 max-w-2xl mx-auto text-base sm:text-lg text-slate-600 dark:text-slate-300">
              Debu menumpuk dan thermal paste kering membuat laptop atau PC cepat panas, melambat, hingga mati mendadak. Cakrawiratech menangani pembersihan mendalam secara aman dan terukur.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="#booking"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-cyan-500 hover:bg-cyan-400 text-navy-950 shadow-lg shadow-cyan-500/20 transition"
              >
                Booking Jadwal Servis
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#lacak"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 hover:border-cyan-500 transition"
              >
                Lacak Status Pesanan
              </a>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 flex items-center gap-3">
                <Thermometer className="w-6 h-6 text-cyan-500 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-navy-900 dark:text-white">Suhu Turun Signifikan</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Pasta termal performa tinggi</p>
                </div>
              </div>
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-cyan-500 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-navy-900 dark:text-white">Aman &amp; Bergaransi</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Prosedur anti-statis standar</p>
                </div>
              </div>
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 flex items-center gap-3">
                <Clock className="w-6 h-6 text-cyan-500 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-navy-900 dark:text-white">Pantau Real-Time</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Cek progres langsung dari web</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Keunggulan / Layanan */}
        <section id="layanan" className="py-16 px-4 sm:px-6 border-t border-slate-200/70 dark:border-slate-800/70 bg-white dark:bg-navy-900/40">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
                Kenapa Perangkat Perlu Dirawat Berkala?
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Pembersihan rutin setiap 6–12 bulan menjaga umur komponen prosesor dan kartu grafis tetap awet.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-900">
                <Cpu className="w-8 h-8 text-cyan-500 mb-4" />
                <h3 className="text-lg font-bold text-navy-900 dark:text-white">Deep Dust Removal</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Membersihkan sumbatan debu pada sirip heatsink, bilah kipas, motherboard, dan jalur sirkulasi udara hingga bersih.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-900">
                <Thermometer className="w-8 h-8 text-cyan-500 mb-4" />
                <h3 className="text-lg font-bold text-navy-900 dark:text-white">Repaste Thermal CPU &amp; GPU</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Mengganti pasta lama yang sudah mengeras dengan thermal paste berkualitas untuk mencegah thermal throttling.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-900">
                <ShieldCheck className="w-8 h-8 text-cyan-500 mb-4" />
                <h3 className="text-lg font-bold text-navy-900 dark:text-white">Laporan &amp; Pengecekan Suhu</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Setiap perangkat diuji suhu sebelum dan sesudah pengerjaan agar hasil pendinginan terukur dengan jelas.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Paket Layanan */}
        <section id="paket" className="py-16 px-4 sm:px-6 border-t border-slate-200/70 dark:border-slate-800/70">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
                Pilihan Paket Perawatan
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Harga transparan tanpa biaya tersembunyi. Pilih paket sesuai kebutuhan perangkat Anda.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PACKAGES.map((pkg) => (
                <div
                  key={pkg.name}
                  className={`rounded-2xl p-6 flex flex-col justify-between border ${
                    pkg.highlighted
                      ? 'border-cyan-500 bg-white dark:bg-navy-900 shadow-xl shadow-cyan-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900'
                  }`}
                >
                  <div>
                    {pkg.highlighted && (
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-cyan-500 text-navy-950 mb-3">
                        Paling Populer
                      </span>
                    )}
                    <h3 className="text-xl font-bold text-navy-900 dark:text-white">{pkg.name}</h3>
                    <p className="mt-2 text-2xl font-extrabold text-cyan-600 dark:text-cyan-400">
                      {pkg.price}
                    </p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{pkg.desc}</p>

                    <ul className="mt-6 space-y-2.5">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href="#booking"
                    className={`mt-8 block text-center py-2.5 px-4 rounded-xl text-sm font-bold transition ${
                      pkg.highlighted
                        ? 'bg-cyan-500 hover:bg-cyan-400 text-navy-950'
                        : 'bg-slate-100 dark:bg-navy-800 hover:bg-cyan-500 hover:text-navy-950 text-navy-900 dark:text-white'
                    }`}
                  >
                    Pilih Paket Ini
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Form Booking */}
        <section id="booking" className="py-16 px-4 sm:px-6 border-t border-slate-200/70 dark:border-slate-800/70 bg-white dark:bg-navy-900/40">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
                Reservasi Jadwal Servis
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Isi formulir di bawah untuk mendapatkan kode antrean otomatis dan konfirmasi langsung via WhatsApp.
              </p>
            </div>
            <BookingForm />
          </div>
        </section>

        {/* Lacak Status Servis */}
        <section id="lacak" className="py-16 px-4 sm:px-6 border-t border-slate-200/70 dark:border-slate-800/70">
          <OrderTracker />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-extrabold text-lg text-navy-900 dark:text-white">
              CAKRAWIRA<span className="text-cyan-500">TECH</span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Layanan Cleaning &amp; Perawatan PC / Laptop Profesional.
            </p>
          </div>

          <a
            href="https://wa.me/6282261249689"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-navy-950 transition"
          >
            <MessageCircle className="w-4 h-4" />
            Konsultasi WhatsApp (0822-6124-9689)
          </a>
        </div>
      </footer>
    </div>
  );
} 