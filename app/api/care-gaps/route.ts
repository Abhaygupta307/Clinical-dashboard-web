import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: string, status: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/${patientId}/care-gaps?status=${status}&patientId=${patientId}`
    )
    if (!res.ok) return Promise.reject(res.status)

    const data = await res.json()
    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId')
  const status = request.nextUrl.searchParams.get('status')
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    // const decryptedPatientId = decrypt(
    //   process.env.APP_SECRET || 'default_secret',
    //   patientId
    // )

    // if (!decryptedPatientId) {
    //   return Promise.reject(
    //     `patient id not valid ${patientId} or secret broken`
    //   )
    // }

    const data = await getData(patientId, status || 'Open')
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: isNaN(Number(err)) ? 500 : err })
  }
}
