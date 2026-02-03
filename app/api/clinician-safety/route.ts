import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: string, recordType: string) => {
  try {
    // 012Oy000003qX1NIAU safety level
    // 012Oy000003qX1OIAU safety note
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/${patientId}/clinician-safety?recordType=${recordType}`
    )
    const data = await res.json()

    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)

    return data.sort((a: any, b: any) => {
      const dateA = new Date(a.createdDate)
      const dateB = new Date(b.createdDate)
      return dateB.getTime() - dateA.getTime()
    })
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId')
  const recordType = request.nextUrl.searchParams.get('recordType')
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const data = await getData(patientId, recordType || 'level')
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
