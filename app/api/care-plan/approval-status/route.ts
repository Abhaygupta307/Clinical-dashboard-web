import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: string, athenaId: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/${patientId}/careplan/approval-status`
    )
    const data = await res.json()

    // const patientInfo = await fetch(
    //   `${process.env.API_BASE_URL}/v2/patients/${athenaId}/information`
    // )
    // const patientInfoData = await patientInfo.json()

    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)

    return { ...data }
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId')
  const athenaId = (await cookies()).get('patient_id')?.value
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const decryptedAthenaId = decrypt(
      process.env.APP_SECRET || 'default_secret',
      athenaId || ''
    )

    if (!decryptedAthenaId) {
      return Promise.reject(`patient id not valid ${athenaId} or secret broken`)
    }

    const data = await getData(patientId, decryptedAthenaId)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
