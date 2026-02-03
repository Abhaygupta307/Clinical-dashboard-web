import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

/*
 * ROLE
 * RN -> Clinician Selected - RN
 * NP/MD -> Clinician Selected - NP/MD
 * */
const update = async (
  payload: {
    role: string
    appointmentId: string
  },
  token: string
) => {
  const res = await fetch(
    `${process.env.API_BASE_URL}/v2/patients/appointment/update-clinician`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Salesforce-Token': token,
      },
      body: JSON.stringify(payload),
    }
  )

  const data = await res.json()

  if (!res.ok) {
    return Promise.reject(data)
  }

  return data
}

export async function POST(request: NextRequest) {
  const env = process.env.SERVER_ENV || 'development'
  const sfAccessToken = (await cookies()).get(`sf_access_token:${env}`)?.value
  const payload = await request.json()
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
    const data = await update(payload, decryptedToken)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
