import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Grand Hotel de Djokja · Djogja Living Culture',
  description: 'BEYOND HOTEL. BEYOND STAY. EXPERIENCE DJOGJA. Destinasi gaya hidup & budaya kontemporer di Yogyakarta dengan kurasi kebugaran, seni, musik, dan warisan.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#12100E',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col bg-[#12100E] text-ivory antialiased selection:bg-brass selection:text-ink">
        {children}
      </body>
    </html>
  );
}
