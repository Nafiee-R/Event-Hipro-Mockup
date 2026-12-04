import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Calendar, Clock, MapPin, ExternalLink, AlertTriangle, CheckCircle2, Ticket } from 'lucide-react';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import EventImage from '../../../components/EventImage';
import { getEventBySlug } from '../../../lib/events';
import { formatDateID, formatTimeRangeWIB, formatPriceIDR, isEventEnded } from '../../../lib/date';

export const revalidate = 0;

interface PageProps {
  params: {
    slug: string;
  };
}

export default async function EventDetailPage({ params }: PageProps) {
  const event = await getEventBySlug(params.slug);

  if (!event) {
    return (
      <div className="min-h-screen flex flex-col bg-ink text-ivory">
        <Header />
        <main className="flex-1 flex items-center justify-center py-32 px-6">
          <div className="max-w-md w-full text-center bg-ink-panel/60 border border-brass/20 rounded-2xl p-8 sm:p-10 shadow-dark">
            <div className="w-16 h-16 rounded-full bg-brass/10 border border-brass/30 flex items-center justify-center mx-auto mb-6 text-brass">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ivory mb-3">
              Acara Tidak Tersedia
            </h1>
            <p className="text-warmGray text-sm mb-8 leading-relaxed">
              Tautan yang Anda tuju mungkin belum diterbitkan, telah dihapus, atau alamat URL telah disesuaikan.
            </p>
            <Link
              href="/#events"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-brass text-ink font-semibold text-sm hover:bg-brass-light transition-all min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              <span>Kembali ke Agenda</span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const ended = isEventEnded(event.ends_at);
  const performers = event.performers || [];
  const gallery = event.gallery || [];
  const capacity = Number(event.capacity ?? 30);
  const booked = Number(event.booked_count ?? 0);
  const remaining = Math.max(0, capacity - booked);
  const isFull = remaining === 0;

  return (
    <div className="min-h-screen flex flex-col bg-ink text-ivory">
      <Header />

      <main className="flex-1 pb-24">
        {/* Panoramic Hero Banner */}
        <div className="relative w-full aspect-[16/10] sm:aspect-[21/9] lg:aspect-[3/1] max-h-[540px] bg-ink-panel overflow-hidden">
          <EventImage
            src={event.cover_url}
            alt={event.cover_alt || event.title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />

          {/* Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-transparent to-ink/60 pointer-events-none" />

          {/* Back Button Floating on Banner */}
          <div className="absolute top-24 left-5 sm:left-8 lg:left-12 z-20">
            <Link
              href="/#events"
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-ink/75 hover:bg-brass hover:text-ink text-ivory text-xs font-semibold backdrop-blur-md border border-white/15 transition-all min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Agenda</span>
            </Link>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 sm:pt-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            {/* Left Column: Metadata & Admission CTA (4 cols desktop) */}
            <div className="lg:col-span-4 order-2 lg:order-1">
              <div className="bg-ink-panel/85 border border-brass/25 rounded-2xl p-6 sm:p-7 shadow-dark space-y-6 sticky top-28">
                {/* Category & Status */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#E86026]/20 text-[#E86026] border border-[#E86026]/30">
                    {event.category}
                  </span>
                  {event.has_schedule_changed && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Jadwal berubah
                    </span>
                  )}
                  {ended && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-warmGray border border-white/15">
                      Acara selesai
                    </span>
                  )}
                </div>

                {/* Practical Details Block */}
                <div className="space-y-4 pt-2">
                  {/* Date */}
                  <div className="flex items-start space-x-3.5">
                    <Calendar className="w-5 h-5 text-brass mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-warmGray uppercase tracking-wider font-semibold">
                        Tanggal
                      </p>
                      <p className="text-ivory font-medium text-base">
                        {formatDateID(event.starts_at, true)}
                      </p>
                    </div>
                  </div>

                  {/* Time Range */}
                  <div className="flex items-start space-x-3.5">
                    <Clock className="w-5 h-5 text-brass mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-warmGray uppercase tracking-wider font-semibold">
                        Waktu Pelaksanaan
                      </p>
                      <p className="text-ivory font-medium text-base">
                        {formatTimeRangeWIB(event.starts_at, event.ends_at)}
                      </p>

                      {/* Rescheduled notice with previous schedule */}
                      {event.latest_schedule_change && (
                        <div className="mt-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
                          <p className="font-semibold mb-0.5">Sebelumnya:</p>
                          <p>
                            {formatDateID(event.latest_schedule_change.old_starts_at, true)} ·{' '}
                            {formatTimeRangeWIB(
                              event.latest_schedule_change.old_starts_at,
                              event.latest_schedule_change.old_ends_at
                            )}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Venue */}
                  <div className="flex items-start space-x-3.5">
                    <MapPin className="w-5 h-5 text-brass mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-warmGray uppercase tracking-wider font-semibold">
                        Ruang Acara
                      </p>
                      <p className="text-ivory font-medium text-base">
                        {event.venue_name || event.venue_id}
                      </p>
                    </div>
                  </div>

                  {/* Price & Capacity */}
                  <div className="flex items-start space-x-3.5">
                    <Ticket className="w-5 h-5 text-brass mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-warmGray uppercase tracking-wider font-semibold">
                        Tarif &amp; Kuota Sesi
                      </p>
                      <p className="text-ivory font-medium text-base">
                        {formatPriceIDR(event.price_idr)}
                      </p>
                      <p className="text-xs text-warmGray mt-0.5">
                        {isFull ? 'Sesi penuh' : `Tersedia ${remaining} dari ${capacity} kursi`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Admission Action Section — Single Primary CTA */}
                <div className="pt-4 border-t border-brass/20 space-y-3">
                  {ended ? (
                    <div className="w-full text-center py-3.5 px-4 rounded-xl bg-white/5 border border-white/10 text-warmGray text-sm font-medium">
                      Acara telah selesai
                    </div>
                  ) : isFull ? (
                    <div className="w-full text-center py-3.5 px-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm font-semibold">
                      Kapasitas sesi penuh
                    </div>
                  ) : (
                    <Link
                      href={`/booking/${event.slug}`}
                      className="w-full inline-flex items-center justify-center space-x-2 py-3.5 px-4 rounded-xl bg-brass hover:bg-brass-light text-ink font-bold text-sm transition-all shadow-md min-h-[44px]"
                    >
                      <Ticket className="w-4 h-4" />
                      <span>Pesan pengalaman</span>
                    </Link>
                  )}

                  {event.attendance_note && (
                    <p className="text-xs text-warmGray leading-relaxed bg-ink/50 p-3 rounded-lg border border-white/5">
                      {event.attendance_note}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Title & Narrative (8 cols desktop) */}
            <div className="lg:col-span-8 order-1 lg:order-2 flex flex-col justify-start">
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold text-ivory tracking-tight leading-[1.15] mb-8">
                {event.title}
              </h1>

              {/* Narrative Content */}
              <div className="prose prose-invert max-w-none text-warmGray text-base sm:text-lg leading-relaxed space-y-6">
                <p className="text-ivory/95 font-light leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>

              {/* Experience Product 80/10/10 Breakdown */}
              {event.product && (
                <div className="mt-10 p-6 rounded-2xl bg-[#181411] border border-brass/25 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2E251E] pb-4">
                    <div>
                      <span className="text-[11px] font-mono text-brass uppercase tracking-wider">
                        {event.product.sku} · Pedoman 80/10/10
                      </span>
                      <h2 className="font-serif text-2xl font-semibold text-ivory mt-0.5">
                        {event.product.name}
                      </h2>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brass/15 text-brass border border-brass/30">
                      Inti: {event.product.core_pillar}
                    </span>
                  </div>

                  {event.product.elements && event.product.elements.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {event.product.elements.map((el) => (
                        <div
                          key={el.id}
                          className={`p-4 rounded-xl border ${
                            el.role === 'core'
                              ? 'bg-brass/10 border-brass/35'
                              : 'bg-[#12100E] border-[#342C24]'
                          }`}
                        >
                          <p className="text-[10px] uppercase tracking-wider font-bold text-brass">
                            {el.role === 'core' ? 'Pilar Inti (80%)' : 'Pelengkap (10%)'}
                          </p>
                          <p className="font-serif text-base font-semibold text-ivory mt-1">
                            {el.pillar}
                          </p>
                          <p className="text-xs text-warmGray mt-1.5 leading-relaxed">
                            {el.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-warmGray pt-2">
                    <div>
                      <p className="font-semibold text-ivory mb-1">Inklusi Pengalaman</p>
                      <p className="leading-relaxed">{event.product.inclusions}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-ivory mb-1">Ketentuan &amp; Durasi ({event.product.duration_minutes} menit)</p>
                      <p className="leading-relaxed">{event.product.terms}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Performer Section (Pengisi Acara) */}
              {performers.length > 0 && (
                <div className="mt-14 pt-10 border-t border-brass/20">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ivory mb-6 tracking-wide">
                    Pengisi Acara
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {performers.map((performer) => (
                      <div
                        key={performer.id}
                        className="flex items-center space-x-4 p-4 rounded-xl bg-ink-panel/60 border border-white/5"
                      >
                        <div className="relative w-16 h-16 rounded-full overflow-hidden bg-ink border border-brass/40 flex-shrink-0 flex items-center justify-center">
                          {performer.portrait_url ? (
                            <Image
                              src={performer.portrait_url}
                              alt={performer.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="font-serif text-xl font-bold text-brass">
                              {performer.name.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="font-serif text-xl font-semibold text-ivory">
                            {performer.name}
                          </h3>
                          <p className="text-xs text-warmGray mt-1 line-clamp-2">
                            {performer.bio}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Asymmetric Gallery Section */}
              {gallery.length > 0 && (
                <div className="mt-14 pt-10 border-t border-brass/20">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ivory mb-2 tracking-wide">
                    Dokumentasi & Ruang
                  </h2>
                  <p className="text-xs text-warmGray mb-6">
                    Galeri visual suasana kegiatan di Grand Hotel De Djokja.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {gallery[0] && (
                      <div className="md:col-span-2 relative aspect-[16/10] bg-ink-panel rounded-xl overflow-hidden border border-white/10 group">
                        <Image
                          src={gallery[0].image_url}
                          alt={gallery[0].alt_text || 'Dokumentasi kegiatan'}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {gallery[0].caption && (
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/60 to-transparent p-3 text-xs text-ivory/90">
                            {gallery[0].caption}
                          </div>
                        )}
                      </div>
                    )}

                    {gallery.slice(1, 3).map((item) => (
                      <div
                        key={item.id}
                        className="md:col-span-1 relative aspect-[16/10] md:aspect-auto bg-ink-panel rounded-xl overflow-hidden border border-white/10 group"
                      >
                        <Image
                          src={item.image_url}
                          alt={item.alt_text || 'Foto pendamping'}
                          fill
                          sizes="(max-width: 768px) 100vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {item.caption && (
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/60 to-transparent p-2.5 text-[11px] text-ivory/90">
                            {item.caption}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
