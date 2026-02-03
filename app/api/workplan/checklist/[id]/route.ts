import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (stepId: string, token: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v1/patients/workplan-steps/complete`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Salesforce-Token': token,
        },
        body: JSON.stringify({ stepIds: [stepId] }),
      }
    )

    if (!res.ok) return Promise.reject(`Not Found with step ID: ${stepId}`)

    const data = await res.json()

    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const env = process.env.SERVER_ENV || 'development'
  const cookie = await cookies()
  const encounterId = cookie.get('athena_encounter_id')?.value
  const sfAccessToken = cookie.get(`sf_access_token:${env}`)?.value
  const stepId = (await params).id
  try {
    if (!encounterId) {
      return Promise.reject('no encounter id included')
    }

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

    const data = await getData(stepId, decryptedToken)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404, statusText: err.message })
  }
}
