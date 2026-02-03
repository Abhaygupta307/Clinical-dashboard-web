import { decrypt, slugify } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (encounterId: string, token: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v1/patients/workplan-steps/${encounterId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Salesforce-Token': token,
        },
      }
    )
    if (!res.ok)
      return Promise.reject(`Not Found with encounter ID: ${encounterId}`)

    const data = await res.json()
    const appointment = await fetch(
      `${process.env.API_BASE_URL}/job/${data.serviceAppointmentId}`
    )

    const appointmentData = await appointment.json()
    data.appointment = appointmentData
    data.checklist = data.checklist.map((item: any) => {
      let itemName = item.name

      if (itemName === 'Complete Medication Reconciliation on Athena') {
        itemName = 'Complete Medication Reconciliation in P360'
      }

      return {
        ...item,
        name: itemName,
        slug: slugify(itemName),
      }
    })
    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

const update = async (
  payload: { id: string; status: string; unableToCompleteReason: string }[],
  token: string
) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/workplan-steps/update`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Salesforce-Token': token,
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

export async function GET(request: NextRequest) {
  const env = process.env.SERVER_ENV || 'development'
  const cookie = await cookies()
  const encounterId = cookie.get('athena_encounter_id')?.value
  const sfAccessToken = cookie.get(`sf_access_token:${env}`)?.value
  const visitId =
    request.nextUrl.searchParams.get('visitId') == 'null'
      ? null
      : request.nextUrl.searchParams.get('visitId')

  try {
    if (!encounterId && !visitId) {
      return Promise.reject('no encounter id included or visit id included')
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

    const data = await getData(
      (visitId as string) || (encounterId as string),
      decryptedToken
    )
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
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
