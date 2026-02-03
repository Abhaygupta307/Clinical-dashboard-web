import { getConfigSetting } from '@/libs/app-utils'
import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (body: any, token: string) => {
  try {
    const redisUrl = await getConfigSetting('RedisFunctionApp:BaseUrl')
    const redisCode = await getConfigSetting('RedisFunctionApp:Code')
    const res = await fetch(
      `${redisUrl}/api/setPatientMedication?code=${redisCode}`,
      {
        method: 'POST',
        body: JSON.stringify(body),
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
      }
    )

    if (!res.ok) return Promise.reject(`Failed to upsert data`)

    const data = await res.json()

    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function POST(req: NextRequest) {
  const env = process.env.SERVER_ENV || 'development'
  const sfAccessToken = (await cookies()).get(`sf_access_token:${env}`)?.value
  const body = await req.json()
  try {
    if (!sfAccessToken) {
      return Promise.reject('no access token included')
    }

    const decryptedToken = decrypt(
      process.env.APP_SECRET || 'default_secret',
      sfAccessToken || ''
    )

    if (!decryptedToken) {
      return Promise.reject('no access token included')
    }
    const data = await getData(body, decryptedToken)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`ADMISSION_HISTORY: ${err}`)
    return NextResponse.json([], { status: 404 })
  }
}
