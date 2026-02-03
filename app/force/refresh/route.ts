// import { encrypt } from '@/libs/utils'
import { getConfigSetting } from '@/libs/app-utils'
import { decrypt, encrypt } from '@/libs/utils'
import axios from 'axios'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  const cookie = await cookies()
  const refreshToken = req.nextUrl.searchParams.get('refresh_token')
  const responseType = req.nextUrl.searchParams.get('response_type')
  const env = process.env.SERVER_ENV || 'development'
  const forwardedHost =
    (req.headers.get('x-forwarded-proto') || 'https') +
    '://' +
    req.headers.get('x-forwarded-host')
  const forwardedParams = req.url.split('?')
  let payload: any = {}
  try {
    const sfAuthConfig = await getConfigSetting(
      'Salesforce:AuthConfigs',
      'json'
    )
    payload = {
      client_id: sfAuthConfig.SF_CLIENT_ID,
      client_secret: sfAuthConfig.SF_CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: decrypt(
        process.env.APP_SECRET || 'default_secret',
        refreshToken || cookie.get(`sf_refresh_token:${env}`)?.value || ''
      ),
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
      data: payload,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })

    const data = res.data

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

    if (responseType == 'json') {
      return NextResponse.json({ success: true, ...data })
    }

    return NextResponse.redirect(
      forwardedHost +
        '/force/auth' +
        (forwardedParams[1] ? `?${forwardedParams[1]}` : ``)
    )
  } catch (e: any) {
    if (responseType == 'json') {
      return NextResponse.json({
        success: false,
        error: e?.response?.data || e,
        // payload,
      })
    }

    return NextResponse.redirect(
      forwardedHost +
        '/auth' +
        (forwardedParams[1]
          ? `?${forwardedParams[1]}&provider=sf`
          : '?provider=sf')
    )
  }
}
