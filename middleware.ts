import { getConfigSetting } from '@/libs/app-utils'
import { refreshToken } from '@/libs/auth-utils'
import { decrypt, encrypt } from '@/libs/utils'
import { NextRequest, NextResponse } from 'next/server'
export default async function middleware(req: NextRequest, res: NextResponse) {
  const forwardedHost =
    (req.headers.get('x-forwarded-proto') || 'https') +
    '://' +
    req.headers.get('x-forwarded-host')
  const env = process.env.SERVER_ENV || 'development'
  const path = req.nextUrl.pathname
  const forwardedParams = req.url.split('?')
  const param = req.nextUrl.searchParams
  const encounterId = req.cookies.get('athena_encounter_id')?.value
  const fromAthena = req.nextUrl.searchParams.get('fromathena')
  const token = req.cookies.get(`sf_access_token:${env}`)?.value
  const orgId = req.cookies.get(`sf_org_id:${env}`)?.value
  const profile = req.cookies.get(`sf_profile:${env}`)?.value
  const athenaPatientId = req.cookies.get('athena_patient_id')?.value
  const launch = req.cookies.get('launch')?.value
  const paramLaunch = req.nextUrl.searchParams.get('launch')
  const sfRefreshToken = req.cookies.get(`sf_refresh_token:${env}`)?.value
  const visitId = req.nextUrl.searchParams.get('sfvisit')
  const page = path.split('/')?.[2] || ''

  if (path === '/') {
    return NextResponse.redirect(
      forwardedHost +
        '/new' +
        (forwardedParams[1] ? `?${forwardedParams[1]}` : '')
    )
  }

  const schedulingPilotUser = profile
    ? JSON.parse(
        decrypt(process.env.APP_SECRET || 'default_secret', profile) || '{}'
      ).schedulingPilotUser || false
    : false

  if (path.includes('/api/callback')) {
    return NextResponse.next()
  }

  // if (path.includes('new/social-determinants')) {
  //   if (
  //     !schedulingPilotUser
  //     // process.env.NEXT_PUBLIC_SDOH_FEATURE === '0'
  //   ) {
  //     return NextResponse.redirect(
  //       forwardedHost +
  //         '/new' +
  //         (forwardedParams[1] ? `?${forwardedParams[1]}` : '')
  //     )
  //   }
  // }

  if (encounterId && fromAthena && (path == '/' || path == '/force')) {
    return NextResponse.redirect(
      forwardedHost +
        '/new/visit-guide' +
        (forwardedParams[1] ? `?${forwardedParams[1]}` : '')
    )
  }
  // if (!param.get('view') && path == '/force') {
  //   return NextResponse.redirect(
  //     forwardedHost +
  //       '/force' +
  //       (forwardedParams[1]
  //         ? `?${forwardedParams[1]}&view=dashboard`
  //         : '?view=dashboard') || ''
  //   )
  // }
  if (path == '/force') {
    const view = param.get('view') || 'dashboard'
    param.delete('view')
    return NextResponse.redirect(
      forwardedHost +
        '/new' +
        (forwardedParams[1]
          ? `?${forwardedParams[1]}&view=${view}`
          : `?view=${view}`)
    )
  }

  if (!!param.get('view') && path.includes('/new')) {
    const page = param.get('view') === 'dashboard' ? '' : param.get('view')
    param.delete('view')
    const url = new URL(forwardedHost + '/new/' + page)
    param.forEach((value, key) => {
      url.searchParams.set(key, value)
    })

    return NextResponse.redirect(url)
  }

  // if (param.get('view')) {
  //   const page = param.get('view')
  //   param.delete('view')
  //   const url = new URL(forwardedHost + '/new/' + page)
  //   param.forEach((value, key) => {
  //     url.searchParams.set(key, value)
  //   })

  //   return NextResponse.redirect(url)
  // } else {
  //   if (path == '/force') {
  //     const url = new URL(forwardedHost + '/new')
  //     param.forEach((value, key) => {
  //       url.searchParams.set(key, value)
  //     })
  //     return NextResponse.redirect(url)
  //   }
  // }

  if (paramLaunch) {
    return NextResponse.redirect(
      req.nextUrl.origin +
        '/auth/auth-athena' +
        (forwardedParams[1] ? `?${forwardedParams[1]}` : '')
    )
  }

  // AUTHENTICATION DISABLED - Allow access without tokens
  // This is for development/testing purposes only
  if (path.includes('/api/')) {
    return NextResponse.next()
  }

  if (token) {
    if (!orgId)
      return NextResponse.redirect(
        forwardedHost +
          '/force/auth' +
          (forwardedParams[1] ? `?${forwardedParams[1]}` : '') || ''
      )
    const sfAuthConfig = await getConfigSetting(
      'Salesforce:AuthConfigs',
      'json'
    )
    if (
      decrypt(process.env.APP_SECRET || 'default_secret', orgId || '') ==
      sfAuthConfig.SF_ORG_ID
    ) {
      const r = NextResponse.next()

      if (encounterId && !fromAthena && !visitId) {
        r.cookies.delete('athena_encounter_id')
      }

      if (req.nextUrl.searchParams.get('patientId') || athenaPatientId) {
        r.cookies.set(
          'patient_id',
          encrypt(
            process.env.APP_SECRET || 'default_secret',
            req.nextUrl.searchParams.get('patientId') || ''
          ) ||
            athenaPatientId ||
            '',
          {
            httpOnly: true,
            sameSite: 'none',
            path: '/',
            secure: true,
            maxAge: 3600,
          }
        )
      }
      return r
    }
  } else if (sfRefreshToken) {
    if (path.includes('/api/')) {
      const r = NextResponse.next()
      await refreshToken(forwardedHost, sfRefreshToken, r)
      return r
    }

    return NextResponse.redirect(
      forwardedHost +
        '/force/refresh' +
        (forwardedParams[1]
          ? `?${forwardedParams[1]}&view=${page}`
          : `?view=${page}`)
    )
  }

  // Allow access without authentication (development mode)
  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/force', '/new/:path*', '/new', '/api/:path*'],
}
