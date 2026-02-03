import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v1/patients/${patientId}/external-ids`,
      {
        cache: 'force-cache',
        next: { revalidate: 3600 },
      }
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
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const data = await getData(patientId)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
