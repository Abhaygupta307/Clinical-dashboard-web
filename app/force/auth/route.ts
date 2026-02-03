import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import { decrypt, encrypt } from '@/libs/utils'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const forwardedParams = req.url.split('?')
  const forwardedHost =
    (req.headers.get('x-forwarded-proto') || 'https') +
    '://' +
    req.headers.get('x-forwarded-host')
  const env = process.env.SERVER_ENV || 'development'
  const cookie = await cookies()
  try {
    const sfToken = cookie.get(`sf_access_token:${env}`)?.value
    const sfIdentityUrl = cookie.get(`sf_id_url:${env}`)?.value
    if (!sfIdentityUrl || !sfToken)
      return Promise.reject('authentication failed!')

    const decryptedToken = decrypt(
      process.env.APP_SECRET || 'default_secret',
      sfToken || ''
    )

    if (!decryptedToken) {
      return Promise.reject('no access token included')
    }

    const user = await axios.get(sfIdentityUrl, {
      params: { access_token: decryptedToken },
    })

    const userDetail = await axios.get(
      `${process.env.API_POPHEALTH_BASE_URL}/filter/userinfo`,
      {
        headers: {
          'X-SALESFORCE-USER-ID': user.data.user_id,
        },
      }
    )

    cookie.set(
      `sf_profile:${env}`,
      encrypt(
        process.env.APP_SECRET || 'default_secret',
        JSON.stringify({
          id: user.data.user_id,
          name: user.data.display_name,
          email: user.data.email,
          region: userDetail.data?.records?.[0]?.Reporting_Region__c || null,
          pod: userDetail.data?.records?.[0]?.Pod_Name__c || null,
          roleId: userDetail.data?.records?.[0]?.UserRoleId || null,
          title: userDetail.data?.records?.[0]?.Title || null,
          schedulingPilotUser:
            userDetail.data?.records?.[0]?.Scheduling_Pilot_User__c || false,
        })
      ),
      {
        httpOnly: true,
        sameSite: 'none',
        path: '/',
        secure: true,
        // maxAge: 86400,
        domain: forwardedHost.includes('monogramhealth')
          ? process.env.COOKIE_DOMAIN
          : undefined,
      }
    )
    const orgId = user.data.organization_id

    cookie.set(
      `sf_org_id:${env}`,
      encrypt(process.env.APP_SECRET || 'default_secret', orgId),
      {
        httpOnly: true,
        sameSite: 'none',
        path: '/',
        secure: true,
        // maxAge: 86400,
        domain: forwardedHost.includes('monogramhealth')
          ? process.env.COOKIE_DOMAIN
          : undefined,
      }
    )

    const redirectUrl = new URL(forwardedHost + '/force' || '')
    redirectUrl.searchParams.set(
      'patientId',
      req.nextUrl.searchParams.get('patientId') || ''
    )

    if (req.nextUrl.searchParams.get('fromathena')) {
      redirectUrl.searchParams.set(
        'fromathena',
        req.nextUrl.searchParams.get('fromathena')?.toString() || ''
      )
    }

    if (req.nextUrl.searchParams.get('sfvisit')) {
      redirectUrl.searchParams.set(
        'sfvisit',
        req.nextUrl.searchParams.get('sfvisit')?.toString() || ''
      )
    }

    if (req.nextUrl.searchParams.get('view')) {
      redirectUrl.searchParams.set(
        'view',
        req.nextUrl.searchParams.get('view')?.toString() || ''
      )
    }
    return NextResponse.redirect(redirectUrl)
  } catch (e) {
    console.error(e)
    cookie.delete(`sf_access_token:${env}`)
    return NextResponse.redirect(
      forwardedHost +
        '/auth' +
        (forwardedParams[1] ? `?${forwardedParams[1]}&provider=sf` : '')
    )
  }
}
