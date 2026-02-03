import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const cookie = await cookies()
  const env = process.env.SERVER_ENV || 'development'
  const profile = cookie.get(`sf_profile:${env}`)?.value

  return NextResponse.json(
    JSON.parse(
      decrypt(process.env.APP_SECRET || 'default_secret', profile || '') || '{}'
    )
  )
}
