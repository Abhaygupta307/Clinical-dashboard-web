import { NextRequest, NextResponse } from 'next/server'

const getData = async (
  patientId: string,
  biometricFields: string[],
  recordType: string
) => {
  try {
    const payload = {
      biometricFields,
      recordType,
    }
    const url = `${process.env.API_BASE_URL}/biometrics?patientId=${patientId}`

    const res = await fetch(url, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const data = await res.json()
    if (!res.ok) {
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)
    }

    return data || []
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function POST(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId')
  const body = await request.json()
  const biometricFields = body?.data.biometricFields
  const recordType = body?.data.recordType
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const data = await getData(patientId, biometricFields, recordType)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`BioMetric Labs: ${err}`)
    return NextResponse.json([], { status: 404 })
  }
}
