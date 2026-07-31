import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Developer Portfolio OS',
  description: 'Windows 11 Inspired Architectural Design Portfolio',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full w-full select-none overflow-hidden">
      <body className="h-full w-full bg-black text-white antialiased">
        {children}
      </body>
    </html>
  );
}