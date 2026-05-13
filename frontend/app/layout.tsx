import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { AdminProvider } from '@/lib/admin-context'
import { DataProvider } from '@/lib/data-store'
import { Sidebar } from '@/components/sidebar'
import { Header } from '@/components/header'
import { CustomCursor } from '@/components/custom-cursor'
import './globals.css'

export const metadata: Metadata = {
  title: '포트폴리오',
  description: '아티스트 포트폴리오 웹사이트',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body className="font-sans antialiased">
        <AdminProvider>
          <DataProvider>
            <div className="flex min-h-screen relative">
              <Sidebar />
              <div className="flex-1 lg:ml-64">
                <Header />
                <main className="p-6">
                  {children}
                </main>
              </div>
            </div>
            <CustomCursor />
          </DataProvider>
        </AdminProvider>
        <Analytics debug={false} />
      </body>
    </html>
  )
}
