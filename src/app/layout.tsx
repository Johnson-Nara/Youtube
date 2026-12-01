import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bible Kids Video Creator',
  description:
    'Free AI-powered Bible storytelling studio for kids with 3D animated videos, Tamil & English narration, and direct YouTube publishing.',
  openGraph: {
    title: 'Bible Kids Video Creator',
    description:
      'Free AI-powered Bible storytelling studio for kids with 3D animated videos, Tamil & English narration, and direct YouTube publishing.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8F7FC] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
