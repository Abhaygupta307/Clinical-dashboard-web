import { getConfigSetting } from '@/libs/app-utils'
import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { promisify } from 'util'

const getData = async (body: any) => {
  const redisUrl = await getConfigSetting('RedisFunctionApp:BaseUrl')
  const redisCode = await getConfigSetting('RedisFunctionApp:Code')
  const res = await fetch(`${redisUrl}/api/PushMedications?code=${redisCode}`, {
    method: 'POST',
    body: JSON.stringify(body),
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
    },
  })
  if (!res.ok) {
    const errCode = res.status
    try {
      const errResponse = await res.json()
      return Promise.reject({
        statusCode: errCode,
        errResponse: errResponse.message,
        success: false,
      })
    } catch (error) {
      return Promise.reject({
        errResponse: 'Error parsing response',
        statusCode: 500,
        success: false,
      })
    }
  }

  try {
    const data = await res.json()
    return { success: true, statusCode: 200 }
  } catch (error) {
    return Promise.reject({
      errResponse: 'Error parsing response',
      statusCode: 500,
      success: false,
    })
  }
}

export async function POST(req: NextRequest) {
  const token = await getConfigSetting('Salesforce:AccessToken')
  const env = process.env.SERVER_ENV || 'development'
  const patientId = req.nextUrl.searchParams.get('patientId') //handle athena id
  const profile = (await cookies()).get(`sf_profile:${env}`)?.value
  const body = await req.json()
  try {
    const decryptedProfile = JSON.parse(
      decrypt(
        process.env.APP_SECRET || 'default_secret',
        profile?.toString() || ''
      ) || '{}'
    )

    if (!decryptedProfile.id) {
      return Promise.reject(`profile not valid ${profile} or secret broken`)
    }

    if (!token) {
      return Promise.reject('no access token included')
    }

    const data = await getData({
      PatientId: patientId,
      ClinicianId: decryptedProfile.id,
      SFToken: token,
      ...body,
    })

    // try to fetch athena
    // check if athena data is changed
    //send to FE
    //otherwise, wait for 3 seconds and retry (max 3 retries)
    await promisify(setTimeout)(5000) // wait for 5 seconds to ensure athena rip & replace is done
    return NextResponse.json(data)
  } catch (err: any) {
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
