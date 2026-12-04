import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import UpcomingEventsGrid from '../components/UpcomingEventsGrid';
import DiscoverSection from '../components/DiscoverSection';
import PillarsSection from '../components/PillarsSection';
import VenuesSection from '../components/VenuesSection';
import StoriesPreview from '../components/StoriesPreview';
import {
  getPublicEvents,
  getUpcomingHeroEvents,
  getVenues,
  getExperienceProducts,
  getStories,
} from '../lib/events';

export const revalidate = 0; // Dynamic data for live updates

export default async function HomePage() {
  const [upcomingEvents, allPublicEvents, venues, products, stories] = await Promise.all([
    getUpcomingHeroEvents(),
    getPublicEvents(),
    getVenues(),
    getExperienceProducts(),
    getStories(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-ink text-ivory">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <Hero upcomingEvents={upcomingEvents} />

        {/* Upcoming Events Grid */}
        <UpcomingEventsGrid events={allPublicEvents} />

        {/* Discover / Video Profil Section */}
        <DiscoverSection />

        {/* Tiga Pilar & Pengalaman Unggulan */}
        <PillarsSection products={products} />

        {/* Ruang Acara (Venues) */}
        <VenuesSection venues={venues} />

        {/* Stories & Testimoni Contoh */}
        <StoriesPreview stories={stories} />
      </main>

      <Footer />
    </div>
  );
}
