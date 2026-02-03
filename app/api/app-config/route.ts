import { getConfigSetting } from '@/libs/app-utils'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get('key')
  const type = req.nextUrl.searchParams.get('type') || 'string'

  if (!key) {
    return NextResponse.json(
      { error: 'Missing key parameter' },
      { status: 400 }
    )
  }

  const setting = await getConfigSetting(key, type as 'string' | 'json')

  return NextResponse.json(setting)
}
