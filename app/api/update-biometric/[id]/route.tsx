import { decrypt } from '@/libs/utils'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const update = async (biometricId: string, payload: string, token: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/biometrics/${biometricId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Salesforce-Token': token,
        },
        body: payload,
      }
    )

    if (!res.ok) return Promise.reject(`Not Found with step ID: ${biometricId}`)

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

  const rawPayload = await request.json()
  const id = (await params).id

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

    const cleanedPayload = Object.fromEntries(
      Object.entries(rawPayload.body || rawPayload).filter(
        ([_, value]) => value !== undefined
      )
    )

    const booleanFixedPayload = Object.fromEntries(
      Object.entries(cleanedPayload).map(([key, value]) => {
        if (value === 'True') return [key, true]
        if (value === 'False') return [key, false]
        if (value === 'true') return [key, true]
        if (value === 'false') return [key, false]

        return [key, value]
      })
    )

    const payload = JSON.stringify(JSON.stringify(booleanFixedPayload))

    const data = await update(id, payload, decryptedToken)

    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
