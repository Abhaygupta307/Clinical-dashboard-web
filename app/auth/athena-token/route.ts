import { getConfigSetting } from '@/libs/app-utils'
import { encrypt } from '@/libs/utils'
import axios from 'axios'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  let payload
  const cookie = await cookies()
  try {
    const athenaAuthConfig = await getConfigSetting(
      'Athena:AuthConfigs',
      'json'
    )
    const code = req.nextUrl.searchParams.get('code')
    const verifier = cookie.get('code_verifier')?.value
    payload = {
      code,
      client_id: '*****',
      code_verifier: verifier,
      scope: athenaAuthConfig.ATHENA_AUTH_SCOPE || '',
      grant_type: 'authorization_code',
      redirect_uri: athenaAuthConfig.ATHENA_AUTH_REDIRECT_URL,
      athena_url: cookie.get('athena_auth_url')?.value,
    }
    const res = await axios(athenaAuthConfig.ATHENA_ACCESS_TOKEN_URL || '', {
      method: 'post',
      data: {
        code,
        client_id: athenaAuthConfig.ATHENA_CLIENT_ID,
        scope: athenaAuthConfig.ATHENA_AUTH_SCOPE || '',
        code_verifier: verifier,
        grant_type: 'authorization_code',
        redirect_uri: athenaAuthConfig.ATHENA_AUTH_REDIRECT_URL,
      },
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    const data = res.data
    cookie.set('session_token', JSON.stringify(data), {
      httpOnly: true,
      sameSite: 'none',
      path: '/',
      secure: true,
      maxAge: 3600,
    })
    cookie.set('access_token', data.access_token, {
      httpOnly: true,
      sameSite: 'none',
      path: '/',
      secure: true,
      maxAge: 3600,
    })
    if (data.patient) {
      cookie.set(
        'patient_id',
        encrypt(
          process.env.APP_SECRET || 'default_secret',
          data.patient.split('E-')[1]
        ),
        {
          httpOnly: true,
          sameSite: 'none',
          path: '/',
          secure: true,
          maxAge: 3600,
        }
      )
    }
    cookie.set('refresh_token', data.refresh_token)
    cookie.set('id_token', data.id_token)
    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json({
      error: e?.response?.data || e,
      payload,
    })
  }
}
