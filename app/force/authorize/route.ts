import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import {
  generateCodeChallengeFromVerifier,
  generateCodeVerifier,
} from '@/libs/utils'
import { getConfigSetting } from '@/libs/app-utils'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const forwardedHost =
    (req.headers.get('x-forwarded-proto') || 'https') +
    '://' +
    req.headers.get('x-forwarded-host')
  const cookie = await cookies()
  try {
    const sfAuthConfig = await getConfigSetting(
      'Salesforce:AuthConfigs',
      'json'
    )
    const completeUrl = req.url
    const fromAthena = req.nextUrl.searchParams.get('fromathena')
    if (!fromAthena) {
      cookie.delete('athena_encounter_id')
      cookie.delete('access_token')
    }

    cookie.set('sf_auth_url', completeUrl, {
      httpOnly: true,
      sameSite: 'none',
      path: '/',
      secure: true,
      maxAge: 3600,
    })

    const verifier = await generateCodeVerifier()

    const challenge = await generateCodeChallengeFromVerifier(verifier)
    cookie.set('code_verifier', verifier, {
      httpOnly: true,
      sameSite: 'none',
      path: '/',
      secure: true,
      maxAge: 900,
    })
    cookie.set('state', 'state')
    const url = new URL(sfAuthConfig.SF_AUTHORIZE_URL || '')
    url.searchParams.append('scope', sfAuthConfig.SF_AUTH_SCOPE || '')
    url.searchParams.append('client_id', sfAuthConfig.SF_CLIENT_ID || '')
    url.searchParams.append(
      'redirect_uri',
      forwardedHost + (sfAuthConfig.P360_SF_AUTH_REDIRECT_URL || '')
    )
    url.searchParams.append('state', 'state')
    url.searchParams.append('nonce', 'sfembeddednonce')
    url.searchParams.append('code_challenge_method', 'S256')
    url.searchParams.append('response_type', 'code')
    url.searchParams.append('code_challenge', challenge)
    return NextResponse.redirect(url)
  } catch (e) {
    return NextResponse.json({ error: e })
  }
}
