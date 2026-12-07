import type { Metadata } from 'next';
import './globals.css';
import { portfolioProfile as profile, profileName } from '@/lib/portfolio-profile';
import { safePublicUrl } from '@/lib/project-content';
import AccessibilityProvider from '@/components/os/AccessibilityProvider';

export const metadata: Metadata = {
  title: { default: `${profileName} | Portfolio OS`, template: `%s | ${profileName}` },
  description: profile.introduction,
  ...(safePublicUrl(profile.siteUrl) ? { metadataBase: new URL(profile.siteUrl) } : {}),
  openGraph: { title: `${profileName} | Portfolio OS`, description: profile.introduction, type: 'website' },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full w-full overflow-hidden">
      <body className="h-full w-full bg-black text-white antialiased">
        <AccessibilityProvider>{children}</AccessibilityProvider>
      </body>
    </html>
  );
}
