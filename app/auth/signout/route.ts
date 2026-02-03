import { getConfigSetting } from '@/libs/app-utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  const cookie = await cookies()
  cookie.delete('session_token')
  cookie.delete('access_token')
  cookie.delete('refresh_token')
  cookie.delete('id_token')
  return NextResponse.redirect(req.nextUrl.origin)
}

export async function POST() {
  const athenaAuthConfig = await getConfigSetting('Athena:AuthConfigs', 'json')
  const idToken = (await cookies()).get('id_token')?.value

  const url = new URL(`${athenaAuthConfig.ATHENA_LOGOUT_URL}`)
  url.searchParams.append('id_token_hint', idToken || '')
  return NextResponse.redirect(url)
}
