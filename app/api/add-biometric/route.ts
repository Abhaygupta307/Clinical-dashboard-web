import { getConfigSetting } from '@/libs/app-utils'
import { decrypt } from '@/libs/utils'
// import axios, { AxiosResponse } from 'axios'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const approvalRequest = async (payload: any, options: any) => {
  try {
    const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
    const response = await fetch(
      `${sfBaseUrl}/services/data/v59.0/sobjects/Biometrics__c`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: options.headers,
      }
    )

    return await response.json()
  } catch (e: any) {
    if (e.response) {
      console.error(e.response.data)
      return Promise.reject(e.response.data)
    }
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function POST(request: NextRequest) {
  const env = process.env.SERVER_ENV || 'development'
  const token = (await cookies()).get(`sf_access_token:${env}`)?.value
  const payload = await request.json()

  try {
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decryptedToken = decrypt(
      process.env.APP_SECRET || 'default_secret',
      token || ''
    )

    const data = await approvalRequest(payload, {
      headers: {
        Authorization: `Bearer ${decryptedToken}`,
        'Content-Type': 'application/json',
      },
    })
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${JSON.stringify(err)}`)
    return NextResponse.json(err, { status: 404 })
  }
}
