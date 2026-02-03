import { getConfigSetting } from '@/libs/app-utils'
import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const logTask = async (_payload: any, token: string) => {
  try {
    const { patientAttributeId, ...payload } = _payload
    const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')

    const lastCignaPatientResponse = payload.Cigna_Patient_Response__c
    let cignaTaskCount = payload.Cigna_Task_Count__c || 0

    const currentDateTime = new Date().toISOString()

    if (lastCignaPatientResponse !== 'Did not review with Patient') {
      const createTaskRes = await fetch(
        `${sfBaseUrl}/services/data/v62.0/sobjects/Task`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      )

      if (!createTaskRes.ok)
        return Promise.reject(`Failed to create cigna task confirmation}`)

      cignaTaskCount += 1
    }

    const updatePatientAttributeRes = await fetch(
      `${sfBaseUrl}/services/data/v62.0/sobjects/Patient_Attribute__c/${patientAttributeId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          Cigna_Patient_Response__c: lastCignaPatientResponse,
          Last_Task_Completed_Date__c: currentDateTime,
          Cigna_Task_Count__c: cignaTaskCount,
        }),
      }
    )

    if (!updatePatientAttributeRes.ok)
      return Promise.reject(`Failed to update Patient Attribute`)

    const updateAccountRes = await fetch(
      `${sfBaseUrl}/services/data/v62.0/sobjects/Account/${payload.WhatId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          Cigna_Message_Relayed__c: true,
          Last_Task_Completed_Date__c: currentDateTime,
        }),
      }
    )

    if (!updateAccountRes.ok) return Promise.reject(`Failed to update Account`)

    return { save: true }
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function POST(request: NextRequest) {
  const env = process.env.SERVER_ENV || 'development'
  const sfAccessToken = (await cookies()).get(`sf_access_token:${env}`)?.value
  const payload = await request.json()
  try {
    if (!sfAccessToken) {
      return Promise.reject('no access token included')
    }

    const decryptedToken = decrypt(
      process.env.APP_SECRET || 'default_secret',
      sfAccessToken || ''
    )

    if (!decryptedToken) {
      return Promise.reject('no access token included')
    }
    const data = await logTask(payload, decryptedToken)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(
      { save: false, message: err || 'Unknown Error' },
      { status: 500 }
    )
  }
}
