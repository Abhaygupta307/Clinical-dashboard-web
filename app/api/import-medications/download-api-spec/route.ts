import { getConfigSetting } from '@/libs/app-utils'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: any) => {
  const redisUrl = await getConfigSetting('RedisFunctionApp:BaseUrl')
  const redisCode = await getConfigSetting('RedisFunctionApp:Code')
  const res = await fetch(
    `${redisUrl}/api/GetPatientUpserts?code=${redisCode}&id=${patientId}`
  )
  // const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/aegislash`)
  if (!res.ok) {
    return Promise.reject({
      errResponse: 'Error parsing response',
      errCode: 500,
    })
  }
  let data = await res.json()
  data.request = JSON.parse(data.request)
  data.response = JSON.parse(JSON.parse(data.response))
  return JSON.stringify(data, null, 2)
}

export async function GET(req: NextRequest) {
  const featureFlags = await getConfigSetting('P360:FeatureFlags', 'json')
  if (!featureFlags.ENABLE_DEBUG_MEDICATION)
    return NextResponse.json(
      { success: false, message: 'Debugging is disabled' },
      { status: 403 }
    )

  const patientId = req.nextUrl.searchParams.get('patientId')
  const responseFormat =
    req.nextUrl.searchParams.get('responseFormat') || 'file'
  try {
    const data = await getData(patientId)

    if (responseFormat === 'json') {
      return NextResponse.json(JSON.parse(data), {
        status: 200,
        statusText: 'ok',
      })
    }

    const response = new Response(data, {
      status: 200,
      statusText: 'ok',
    })
    response.headers.append('Content-Type', 'text/json')
    response.headers.append(
      'Content-Disposition',
      `attachment; filename=upsert-${patientId}-${Date.now()}.json`
    )

    return response
  } catch (err: any) {
    console.log(err)
    return NextResponse.json(
      typeof err.errResponse === 'object'
        ? err.errResponse
        : {
            success: false,
            message: err.errResponse,
            statusCode: err.errCode || 500,
          },
      { status: err.errCode }
    )
  }
}
