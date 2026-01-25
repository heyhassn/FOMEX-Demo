import React from "react"
import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import './globals.css'

export const metadata: Metadata = {
  title: 'FOMEX Demo',
  description: 'Minimalistic interactive video demonstration application',
}

export const viewport: Viewport = {
  themeColor: '#000000',
  userScalable: false,
  initialScale: 1,
  maximumScale: 1,
  width: 'device-width',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar" dir="ltr">
      <body className="font-sans antialiased overflow-hidden">
        {children}
        <Toaster
          position="top-center"
          expand={false}
          richColors
          toastOptions={{
            style: {
              background: 'transparent',
              border: 'none',
              boxShadow: 'none',
              padding: 0,
            },
          }}
        />
        <Analytics />
      </body>
    </html>
  )
}
