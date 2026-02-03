import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (id: string, token?: string) => {
  try {
    //todo : replace with actual data
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/getassessmentid/${id}?token=${token}`
    )
    const data = await res.text()

    if (!res.ok) return Promise.reject(`Not Found with Patient ID: ${id}`)

    return data || process.env.HARDCODED_QUESTION_SET_ID
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const cookie = await cookies()
  const encounterId = cookie.get('athena_encounter_id')?.value
  const accessToken = cookie.get('access_token')?.value
  const appointmentId = request.nextUrl.searchParams.get('appointmentId')
  try {
    if (!encounterId && !appointmentId) {
      return NextResponse.json('')
    }

    const data = await getData(
      (encounterId || appointmentId) as string,
      accessToken
    )
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
