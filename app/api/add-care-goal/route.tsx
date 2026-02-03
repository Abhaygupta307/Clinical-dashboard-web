import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const add = async (payload: any, token: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/create-goal`,
      // `${process.env.SF_BASE_URL}/services/data/v59.0/sobjects/GoalAssignment`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-SALESFORCE-TOKEN': token,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    )
    if (!res.ok)
      return Promise.reject(
        `Not Found with step ID: ${JSON.stringify(payload)}`
      )
    const data = await res.json()
    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const data = await add(payload, decryptedToken)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
