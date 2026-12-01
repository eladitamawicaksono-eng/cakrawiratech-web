'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Calendar, Clock, Wrench, CheckCircle2, Send, MapPin } from 'lucide-react';

const SERVICE_PACKAGES = [
  {
    id: 'Basic (Quick Care)',
    name: 'Basic (Quick Care)',
    price: 65000,
    duration: '~35 menit',
    badge: '',
    features: [
      'Bersih layar, keyboard, bodi & port I/O',
      'Sedot & tiup debu ventilasi tanpa bongkar',
      'Cek kesehatan SSD/HDD & baterai',
    ],
  },
  {
    id: 'Standard (Deep Clean)',
    name: 'Standard (Deep Clean)',
    price: 135000,
    duration: '~75 menit',
    badge: 'Best Seller',
    features: [
      'Bongkar casing & heatsink menyeluruh',
      'Cuci kipas & pelumasan poros kipas',
      'Repasta standar (Arctic MX-4 / Z5) & uji suhu',
    ],
  },
  {
    id: 'Professional (Pro/Gaming)',
    name: 'Professional (Pro/Gaming)',
    price: 225000,
    duration: '~105 menit',
    badge: 'Performa Maksimal',
    features: [
      'Semua fitur paket Standard (Deep Clean)',
      'Repasta performa tinggi (Kryonaut / PTM7950)',
      'Ganti thermal pad, rapikan kabel & garansi 30 hari',
    ],
  },
];

const ADDON_OPTIONS = [
  'Upgrade RAM / SSD (Konsultasi & Pasang)',
  'Install Ulang Windows / Linux',
];

// Slot jam drop-off menyesuaikan jam operasional 07:30 - 18:00 WIB
const OPERATIONAL_SLOTS = [
  '07:30 WIB',
  '09:00 WIB',
  '10:30 WIB',
  '13:00 WIB',
  '14:30 WIB',
  '16:00 WIB',
  '16:30 WIB',
];

export default function BookingForm() {
  const [selectedPkg, setSelectedPkg] = useState(SERVICE_PACKAGES[1]);
  const [addons, setAddons] = useState<string[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerWa, setCustomerWa] = useState('');
  const [deviceType, setDeviceType] = useState<'Laptop' | 'PC Desktop'>('Laptop');
  const [deviceModel, setDeviceModel] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState(OPERATIONAL_SLOTS[1]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<string | null>(null);
  const [todayStr, setTodayStr] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      const now = new Date();
      const offset = now.getTimezoneOffset() * 60000;
      const localDate = new Date(now.getTime() - offset).toISOString().split('T')[0];
      setTodayStr(localDate);
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const toggleAddon = (item: string) => {
    setAddons((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        user_id: userData?.user?.id ?? null,
        customer_name: customerName,
        customer_wa: customerWa,
        device_type: deviceType,
        device_model: deviceModel,
        service_package: selectedPkg.name,
        addon_services: addons,
        estimated_price: selectedPkg.price,
        booking_date: bookingDate,
        booking_time: bookingTime,
        notes,
      })
      .select('order_code')
      .single();

    setLoading(false);

    if (error) {
      alert('Terjadi kendala saat menyimpan jadwal: ' + error.message);
      return;
    }

    const orderCode = data.order_code;
    setCreatedOrder(orderCode);

    const addonText = addons.length > 0 ? addons.join(', ') : '-';
    const message = [
      `Halo Admin *Cakrawiratech*, saya ingin konfirmasi booking servis:`,
      ``,
      `*ID Pesanan:* ${orderCode}`,
      `*Nama:* ${customerName}`,
      `*Perangkat:* ${deviceType} - ${deviceModel}`,
      `*Paket:* ${selectedPkg.name} (Mulai dari Rp ${selectedPkg.price.toLocaleString('id-ID')})`,
      `*Layanan Tambahan:* ${addonText}`,
      `*Jadwal Drop-off:* ${bookingDate} pukul ${bookingTime}`,
      `*Catatan:* ${notes || '-'}`,
      ``,
      `Lokasi drop-off: Jl. H. Gedu, Bojonggede. Mohon konfirmasinya, terima kasih!`,
    ].join('\n');

    const waUrl = `https://wa.me/6282261249689?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  return (
    <section id="booking" className="py-16 px-4 max-w-6xl mx-auto">
      <div className="mb-10">
        <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30">
          Reservasi Jadwal Servis
        </span>
        <h2 className="mt-3 text-3xl font-bold text-navy-900 dark:text-white">
          Pilih Paket &amp; Jadwal Drop-Off
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300 flex items-center gap-2 text-sm">
          <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
          Drop-off Workshop: Jl. H. Gedu, RT.002/RW.004, Susukan, Bojonggede, Kab. Bogor (07:30 – 18:00 WIB) •{' '}
          <span className="italic text-cyan-600 dark:text-cyan-400">Home service sedang dalam proses</span>
        </p>
      </div>

      {/* Pilihan 3 Kartu Paket */}
      <div className="grid md:grid-cols-3 gap-6 mb-10">
        {SERVICE_PACKAGES.map((pkg) => {
          const active = selectedPkg.id === pkg.id;
          return (
            <div
              key={pkg.id}
              onClick={() => setSelectedPkg(pkg)}
              className={`cursor-pointer rounded-2xl p-6 border-2 transition-all ${
                active
                  ? 'border-cyan-500 bg-white dark:bg-navy-800 shadow-lg shadow-cyan-500/10'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-900/60 hover:border-cyan-500/50'
              }`}
            >
              <div className="flex justify-between items-start gap-2">
                <h3 className="text-lg font-bold text-navy-900 dark:text-white">{pkg.name}</h3>
                {pkg.badge && (
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-cyan-500 text-navy-950">
                    {pkg.badge}
                  </span>
                )}
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Mulai dari</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-cyan-600 dark:text-cyan-400">
                  Rp {pkg.price.toLocaleString('id-ID')}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">({pkg.duration})</span>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {pkg.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Form Input Detail */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-800 p-6 md:p-8 shadow-sm"
      >
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Budi Santoso"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Nomor WhatsApp Aktif *
            </label>
            <input
              type="tel"
              required
              placeholder="Contoh: 081234567890"
              value={customerWa}
              onChange={(e) => setCustomerWa(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Jenis Perangkat *
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(['Laptop', 'PC Desktop'] as const).map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setDeviceType(type)}
                  className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition ${
                    deviceType === type
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-400'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Merek &amp; Tipe Perangkat *
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Lenovo IdeaPad Gaming 3 / PC Rakitan i5"
              value={deviceModel}
              onChange={(e) => setDeviceModel(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-cyan-500" /> Tanggal Drop-Off *
            </label>
            <input
              type="date"
              required
              min={todayStr || undefined}
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-cyan-500" /> Jam Operasional (07:30 – 18:00 WIB) *
            </label>
            <select
              value={bookingTime}
              onChange={(e) => setBookingTime(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            >
              {OPERATIONAL_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Layanan Tambahan Bertahap */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-1.5">
            <Wrench className="w-4 h-4 text-cyan-500" /> Kebutuhan Tambahan (Opsional)
          </label>
          <div className="flex flex-wrap gap-3">
            {ADDON_OPTIONS.map((item) => {
              const checked = addons.includes(item);
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleAddon(item)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                    checked
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {checked ? '✓ ' : '+ '}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Keluhan / Catatan Khusus
          </label>
          <textarea
            rows={2}
            placeholder="Contoh: Kipas bunyi berisik saat main game, atau suhu cepat panas..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-slate-200 dark:border-slate-700">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Estimasi Biaya Awal</p>
            <p className="text-xl font-bold text-navy-900 dark:text-white">
              Mulai dari Rp {selectedPkg.price.toLocaleString('id-ID')}
            </p>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold bg-cyan-500 hover:bg-cyan-400 text-navy-950 transition disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Menyimpan Jadwal...' : 'Booking & Konfirmasi via WhatsApp'}
          </button>
        </div>

        {createdOrder && (
          <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-700 dark:text-emerald-300">
            Booking berhasil dicatat dengan ID Pesanan <strong>{createdOrder}</strong>. Simpan kode ini untuk melacak progres servis.
          </div>
        )}
      </form>
    </section>
  );
}