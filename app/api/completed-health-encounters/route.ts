import { getConfigSetting } from '@/libs/app-utils'
import { decrypt } from '@/libs/utils'
import { patientReducer } from '@/redux/reducers/patient'
import { CompletedHealthEncounters } from '@/types/data'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/${patientId}/completed-health-encounters`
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

const getDataFromSF = async (patientId: string) => {
  try {
    const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
    const token = await getConfigSetting('Salesforce:AccessToken')
    const query = `SELECT Id, Modality__c, Last_Assigned_Resource__r.RelatedRecord.title, SchedStartTime, Subject, Status, CreatedDate, WorkType.Name FROM ServiceAppointment WHERE Account.Id = '${patientId}' AND CreatedDate >=LAST_N_DAYS:365 AND Status = 'Completed' ORDER BY SchedStartTime DESC`
    const res = await fetch(
      `${sfBaseUrl}/services/data/v59.0/query?q=${query}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
        cache: 'no-cache',
      }
    )
    const data = (await res.json()) as SFResponse

    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)

    return transformData(data.records) || []
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = (await cookies()).get('patient_id')?.value
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }
    const decryptedPatientId = decrypt(
      process.env.APP_SECRET || 'default_secret',
      patientId
    )
    if (!decryptedPatientId) {
      return Promise.reject(
        `patient id not valid ${patientId} or secret broken`
      )
    }
    // const data = await getData(decryptedPatientId)
    const data = await getDataFromSF(decryptedPatientId)

    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}

type SFRecords = {
  Id: string
  Modality__c: string
  Last_Assigned_Resource__r: {
    RelatedRecord: {
      Title: string
    }
  }
  SchedStartTime: string
  SchedEndTime: string
  Subject: string
  Status: string
  CreatedDate: string
  WorkType: {
    Name: string
  }
}

type SFResponse = {
  totalSize: number
  done: true
  records: SFRecords[]
}

const transformData = (data: SFRecords[]): CompletedHealthEncounters[] => {
  return data.map((record) => ({
    date: record.SchedEndTime ? record.SchedEndTime : record.SchedStartTime,
    modality: record.Modality__c,
    professional: record.Last_Assigned_Resource__r?.RelatedRecord?.Title,
    reason: record.Subject,
  }))
}
