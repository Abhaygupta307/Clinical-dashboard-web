// 'use client'
import { PatientProvider } from '@/providers/patient-provider'
import { cookies } from 'next/headers'

import './globals.scss'

import { ReactScan } from '@/components/react-scan'
import { decrypt } from '@/libs/utils'
import QueryProvider from '@/providers/query-provider'
import ReduxProvider from '@/providers/redux-provider'
import { SiteProvider } from '@/providers/site-provider'
import { Inter } from 'next/font/google'

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

export default async function DashboardLayout({
  children, // ...props
}: {
  children: React.ReactNode
}) {
  const cookie = await cookies()
  const patientId = cookie.get('patient_id')?.value
  const athenaPatientId = cookie.get('athena_patient_id')?.value
  const athenaAccessToken = cookie.get('access_token')?.value
  const encounterId = cookie.get('athena_encounter_id')?.value
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      {process.env.APP_ENV === 'development' && <ReactScan />}
      <body>
        <QueryProvider>
          <ReduxProvider
            patientId={
              decrypt(
                process.env.APP_SECRET || 'default_secret',
                athenaPatientId || patientId || ''
              ) || null
            }
            encounterId={athenaAccessToken ? encounterId : undefined}
          >
            <SiteProvider>
              <PatientProvider
                patientId={athenaPatientId || patientId || ''}
                encounterId={athenaAccessToken ? encounterId : undefined}
              >
                {children}
              </PatientProvider>
            </SiteProvider>
          </ReduxProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
