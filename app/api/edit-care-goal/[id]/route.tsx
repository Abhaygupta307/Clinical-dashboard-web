import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const update = async (goalsId: string, payload: any, token: string) => {
  try {
    const res = await fetch(
      // `https://monogramhealthcare--fullcopy.sandbox.my.salesforce.com/services/data/v59.0/sobjects/GoalAssignment/${goalsId}`,
      `${process.env.API_BASE_URL}/v2/patients/goals/${goalsId}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Salesforce-Token': token,
        },
        body: JSON.stringify(payload),
      }
    )

    if (payload.Status == 'Closed') {
      const res2 = await fetch(
        `${process.env.API_BASE_URL}/v2/patients/goals/${goalsId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Salesforce-Token': token,
          },
          body: JSON.stringify(payload),
        }
      )
      if (!res2.ok)
        return Promise.reject(
          `Not Found with step ID: ${JSON.stringify(payload)}`
        )
      const data2 = await res2.json()
      return data2
    }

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
    const data = await update(id, payload, decryptedToken)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
