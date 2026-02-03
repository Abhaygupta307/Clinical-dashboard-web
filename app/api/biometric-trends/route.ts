import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const getTrends = async (patientId: string, clinicalSelection: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/${patientId}/trends?clinicalSelection=${clinicalSelection}`
    )

    const data = await res.json()
    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)

    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = (await cookies()).get('patient_id')?.value
  const clinicalSelection =
    request.nextUrl.searchParams.get('clinicalSelection') || 'bp'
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
    const data = await getTrends(decryptedPatientId, clinicalSelection)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_SUMMARY: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
