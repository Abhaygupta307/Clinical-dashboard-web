import { NextRequest, NextResponse } from 'next/server'
import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'

const postSummaryData = async (
  patientId: string,
  summaryId: string,
  summary: string
) => {
  try {
    const profile = (await cookies()).get('sf_profile')!.value
    const decryptedProfile = JSON.parse(
      decrypt(process.env.APP_SECRET || 'default_secret', profile.toString()) ||
        '{}'
    )
    const options = {
      method: 'PUT',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json;charset=UTF-8',
      },
      body: JSON.stringify({
        patientId: patientId,
        summaryId: summaryId,
        summary: summary,
        description: decryptedProfile.name,
      }),
    }
    const res = await fetch(
      `${process.env.API_POPHEALTH_BASE_URL}/patients/clinicalsummary`,
      options
    )
    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)
    const data = await res.json()

    if (!res.ok || !data) {
      return Promise.reject(`internal server error hjjjj`)
    }
    return data
  } catch (e: unknown) {
    console.log(e)
  }
}
const getSummaryData = async (patientId: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v1/patients/${patientId}/summaries`
    )

    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)

    const data = await res.json()
    return data.data
  } catch (e: unknown) {
    console.log(e)
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}
export async function PUT(request: NextRequest) {
  const data = await request.json()
  const postData = await postSummaryData(
    data.patientId,
    data.summaryId,
    data.summary
  )
  return NextResponse.json({ postData })
}
export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId')
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const data = await getSummaryData(patientId)
    return NextResponse.json(data)
  } catch (err: any) {
    return NextResponse.json([], { status: 404 })
  }
}
