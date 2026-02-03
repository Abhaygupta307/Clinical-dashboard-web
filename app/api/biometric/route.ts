import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/${patientId}/overview`
    )
    if (!res.ok) return Promise.reject(`Failed to fetch: ${patientId}`)

    const data = await res.json()

    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = (await cookies()).get('patient_id')?.value
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const decryptedPatientId = decrypt(
      process.env.APP_SECRET || 'default_secret',
      patientId
    )

    if (!decryptedPatientId) {
      return Promise.reject(`patient id not valid or secret key broken`)
    }

    const data = await getData(decryptedPatientId)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`BIOMETRIC: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
