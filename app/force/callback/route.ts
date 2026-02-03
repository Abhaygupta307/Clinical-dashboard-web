// import { encrypt } from '@/libs/utils'
import { getConfigSetting } from '@/libs/app-utils'
import { encrypt } from '@/libs/utils'
import axios from 'axios'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  let payload
  const forwardedHost =
    (req.headers.get('x-forwarded-proto') || 'https') +
    '://' +
    req.headers.get('x-forwarded-host')
  const env = process.env.SERVER_ENV || 'development'
  const cookie = await cookies()
  try {
    // const completeUrl = req.url
    // cookie.set('sf_callback_url', completeUrl, {
    //   httpOnly: true,
    //   sameSite: 'none',
    //   path: '/',
    //   secure: true,
    //   maxAge: 3600,
    // })
    const sfAuthConfig = await getConfigSetting(
      'Salesforce:AuthConfigs',
      'json'
    )

    const code = req.nextUrl.searchParams.get('code')
    const verifier = cookie.get('code_verifier')?.value
    payload = {
      code,
      client_id: sfAuthConfig.SF_CLIENT_ID,
      code_verifier: verifier,
      scope: sfAuthConfig.SF_AUTH_SCOPE || '',
      client_secret: sfAuthConfig.SF_CLIENT_SECRET,
      grant_type: 'authorization_code',
      redirect_uri: sfAuthConfig.P360_SF_AUTH_REDIRECT_URL,
      athena_url: cookie.get('athena_auth_url')?.value,
    }
    // cookie.set('sf_payload', JSON.stringify(payload), {
    //   httpOnly: true,
    //   sameSite: 'none',
    //   path: '/',
    //   secure: true,
    //   maxAge: 3600,
    // })
    const res = await axios(sfAuthConfig.SF_ACCESS_TOKEN_URL || '', {
      method: 'post',
      data: {
        code,
        client_id: sfAuthConfig.SF_CLIENT_ID,
        client_secret: sfAuthConfig.SF_CLIENT_SECRET,
        code_verifier: verifier,
        grant_type: 'authorization_code',
        redirect_uri:
          forwardedHost + (sfAuthConfig.P360_SF_AUTH_REDIRECT_URL || ''),
      },
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })

    const data = res.data

    // cookie.set(`sf_session_token:${env}`, JSON.stringify(data), {
    //   httpOnly: true,
    //   sameSite: 'none',
    //   path: '/',
    //   secure: true,
    //   maxAge: 3600,
    //   domain: forwardedHost.includes('monogramhealth')
    //     ? process.env.COOKIE_DOMAIN
    //     : undefined,
    // })
    cookie.set(
      `sf_access_token:${env}`,
      encrypt(process.env.APP_SECRET || 'default_secret', data.access_token),
      {
        httpOnly: true,
        sameSite: 'none',
        path: '/',
        secure: true,
        maxAge: 3600,
        domain: forwardedHost.includes('monogramhealth')
          ? process.env.COOKIE_DOMAIN
          : undefined,
      }
    )
    cookie.set(
      `sf_refresh_token:${env}`,
      encrypt(
        process.env.APP_SECRET || 'default_secret',
        data.refresh_token || ''
      ),
      {
        httpOnly: true,
        sameSite: 'none',
        path: '/',
        secure: true,
        domain: forwardedHost.includes('monogramhealth')
          ? process.env.COOKIE_DOMAIN
          : undefined,
      }
    )
    // cookie.set(`sf_id_token:${env}`, data.id_token)
    cookie.set(`sf_id_url:${env}`, data.id, {
      httpOnly: true,
      sameSite: 'none',
      path: '/',
      secure: true,
      maxAge: 3600,
      domain: forwardedHost.includes('monogramhealth')
        ? process.env.COOKIE_DOMAIN
        : undefined,
    })
    // return NextResponse.json({
    //   data,
    // })
    cookie.delete('code_verifier')
    return new Response('Authentication Success', {
      status: 200,
    })
  } catch (e: any) {
    return NextResponse.json({
      error: e?.response?.data || e,
      // payload,
    })
  }
}
