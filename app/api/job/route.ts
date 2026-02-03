import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (visitId: string) => {
  try {
    const appointment = await fetch(
      `${process.env.API_BASE_URL}/job/${visitId}`
    )

    const data = await appointment.json()
    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const visitId = request.nextUrl.searchParams.get('visitId')
  try {
    if (!visitId) {
      return Promise.reject('no encounter id included or visit id included')
    }

    const data = await getData(visitId)

    const cookie = await cookies()
    if (data.athenaEncounterId) {
      cookie.set('athena_encounter_id', data.athenaEncounterId, {
        httpOnly: true,
        sameSite: 'none',
        path: '/',
        secure: true,
        maxAge: 3600,
      })
    } else {
      cookie.delete('athena_encounter_id')
    }

    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
