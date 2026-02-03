import { getConfigSetting } from '@/libs/app-utils'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: string) => {
  try {
    const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
    const token = await getConfigSetting('Salesforce:AccessToken')
    const query = `select id from CarePlan where ParticipantId = '${patientId}'`
    const res = await fetch(
      `${sfBaseUrl}/services/data/v59.0/query?q=${query}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Cache-Control': 'force-cache',
        },
        cache: 'force-cache',
        next: { revalidate: 60 * 60 },
      }
    )

    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)

    const data = await res.json()
    return data || []
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId') || ''
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const data = await getData(patientId)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`Patient Careplan: ${err}`)
    return NextResponse.json([], { status: 404 })
  }
}
