import { getConfigSetting } from '@/libs/app-utils'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (body: any, token: string) => {
  try {
    const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
    const res = await fetch(
      `${sfBaseUrl}/services/apexrest/UpsertMedRequestStatementDetails`,
      {
        method: 'POST',
        body: JSON.stringify(body),
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
      }
    )
    if (!res.ok) return Promise.reject(`Failed to upsert data`)

    const data = await res.json()

    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function POST(req: NextRequest) {
  const token = await getConfigSetting('Salesforce:AccessToken')
  const body = await req.json()
  try {
    if (!token) {
      return Promise.reject('no access token included')
    }
    const data = await getData(body, token)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`ADMISSION_HISTORY: ${err}`)
    return NextResponse.json([], { status: 404 })
  }
}
