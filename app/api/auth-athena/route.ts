import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const forwardedHost =
    (req.headers.get('x-forwarded-proto') || 'https') +
    '://' +
    req.headers.get('x-forwarded-host')
  const forwardedParams = req.url.split('?')
  const cookie = await cookies()
  try {
    const athenaToken = cookie.get('access_token')?.value
    const patientId = cookie.get('patientId')?.value
    if (!patientId || !athenaToken) throw new Error('Patient ID not found')
    const redirectUrl = new URL(forwardedHost + '/' || '')

    return NextResponse.redirect(redirectUrl)
  } catch (e) {
    cookie.delete('access_token')
    return NextResponse.redirect(
      forwardedHost +
        '/auth' +
        (forwardedParams[1] ? `?${forwardedParams[1]}` : '')
    )
  }
}
