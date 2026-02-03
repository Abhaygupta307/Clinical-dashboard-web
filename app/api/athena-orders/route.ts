import { NextRequest, NextResponse } from 'next/server'
const getData = async (patientId: string, status: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v1/patients/${patientId}/athena-orders?status=${status}&patientId=${patientId}`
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
    const data = await getData(patientId, status || '')
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`Athena_orders: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
