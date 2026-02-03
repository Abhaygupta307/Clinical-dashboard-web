import {
  generateCodeChallengeFromVerifier,
  generateCodeVerifier,
} from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const launch = req.nextUrl.searchParams.get('launch') || ''
  const iss = req.nextUrl.searchParams.get('iss') || ''
  const forwardedHost =
    (req.headers.get('x-forwarded-proto') || 'https') +
    '://' +
    req.headers.get('x-forwarded-host')
  const cookie = await cookies()
  try {
    const completeUrl = req.url

    cookie.set('launch', launch, {
      httpOnly: true,
      sameSite: 'none',
      path: '/',
      secure: true,
      maxAge: 3600,
    })

    cookie.set('athena_auth_url', completeUrl, {
      httpOnly: true,
      sameSite: 'none',
      path: '/',
      secure: true,
      maxAge: 3600,
    })

    const verifier = await generateCodeVerifier()

    const challenge = await generateCodeChallengeFromVerifier(verifier)
    cookie.set('athena_code_verifier', verifier, {
      httpOnly: true,
      sameSite: 'none',
      path: '/',
      secure: true,
      maxAge: 900,
    })
    cookie.set('state', 'state')
    const url = new URL(process.env.ATHENA_AUTHORIZE_URL || '')
    url.searchParams.append('client_id', process.env.ATHENA_CLIENT_ID || '')
    url.searchParams.append(
      'redirect_uri',
      forwardedHost + (process.env.AUTH_REDIRECT_URL || '')
    )

    if (launch) {
      url.searchParams.append('aud', process.env.ATHENA_AUD || '')
      url.searchParams.append('launch', launch)
      url.searchParams.append('nonce', 'athenaembeddednonce')
      url.searchParams.append('scope', process.env.AUTH_SCOPE || '')
    } else {
      url.searchParams.append(
        'scope',
        process.env.AUTH_SCOPE_WITHOUT_LAUNCH || ''
      )
    }
    url.searchParams.append('state', 'state')
    url.searchParams.append('code_challenge_method', 'S256')
    url.searchParams.append('response_type', 'code')
    url.searchParams.append('code_challenge', challenge)

    return NextResponse.redirect(url)
  } catch (e) {
    return NextResponse.json({ error: e })
  }
}
