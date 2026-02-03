import { getConfigSetting } from '@/libs/app-utils'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: string) => {
  try {
    const redisUrl = await getConfigSetting('RedisFunctionApp:BaseUrl')
    const redisCode = await getConfigSetting('RedisFunctionApp:Code')
    const res = await fetch(
      `${redisUrl}/api/getPatientMedications?patientId=${patientId}&code=${redisCode}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
        cache: 'no-cache',
      }
    )
    if (!res.ok) return Promise.reject(`Failed to get redis data`)

    const data = await res.json()

    return data
  } catch (e: unknown) {
    console.log(e)
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId')
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const data = await getData(patientId)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`REDIS_MEDICATION: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
