import { NextRequest, NextResponse } from 'next/server'
import {
  CreateOrUpdateDeterminantPayload,
  createDeterminant,
  getAllDeterminants,
} from './sf.utils'
import { SocialDeterminant } from '@/types/data'
import { getConfigSetting } from '@/libs/app-utils'

const transform = (r: Record<string, any>): SocialDeterminant => ({
  id: r.Id,
  communityBasedOrganization: r.Community_Based_Organization__c,
  lastModifiedBy: r.Last_Modified_By_SDOH_or_CareBarrier__c,
  lastModifiedDate: r.Last_Modified_Date_SDOH_or_Carebarrier__c,
  createdDate: r.CreatedDate,
  patientId: r.PatientId,
  status: r.Referral_Status__c,
  gapName: r.Name,
  priority: r.Priority,
  sdohLevel: r.SDOH_Level__c,
  referralStatus: r.Referral_Status__c,
  completedDate: r.Completed_Date__c,
  referralNote: r.Referral_Notes__c,
  need: r.Need__c,
  dateOfReferral: r.Date_of_Referral__c,
  pendingStatusReason: r.Pending_Status_Reason__c,
  careBarrierType: r.CareBarrierType?.Name || '',
  dueDate: r.Due_Date__c,
  reasonToCreateSDOH: r.Reason_to_Create_SDOH__c,
})

export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId')

  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const data = await getAllDeterminants({ patientId })
    return NextResponse.json(data?.records?.map(transform))
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}

const createData = async (
  patientId: string,
  careBarrierTypeId: string,
  priority: string,
  reason: string,
  need?: string
) => {
  // MOCK ENDPOINT
  // const url =
  //   'https://monogramhealthcare--fullcopy.sandbox.my.salesforce.com/services/data/v58.0/sobjects/CareBarrier'

  let url = `${process.env.API_BASE_URL}/v2/patients/social-determinants`

  try {
    const token = await getConfigSetting('Salesforce:AccessToken')
    const body: Record<string, any> = {
      CareBarrierTypeId: careBarrierTypeId,
      Priority: priority,
      Reason_to_Create_SDOH__c: reason || '',
      PatientId: patientId,
    }

    if (need) {
      body['Need__c'] = need
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-SALESFORCE-TOKEN': `${token}`,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(JSON.stringify(body)),
    })

    const data = await res.json()

    if (!res.ok) {
      if (res.status === 400) {
        return Promise.reject({
          ...data,
          errorCode: data.errorCode || 'BAD_REQUEST',
        })
      }
      return Promise.reject(
        `Error creating Care Barrier: ${JSON.stringify(body)}`
      )
    }

    return data
  } catch {
    return Promise.reject('Error creating Care Barrier')
  }
}

export async function POST(request: NextRequest) {
  const payload = await request.json()

  try {
    const need = payload.need

    if (!payload.patientId) {
      return NextResponse.json(
        { error: 'Patient ID is required' },
        { status: 400 }
      )
    }

    const body: CreateOrUpdateDeterminantPayload = {
      CareBarrierTypeId: payload.careBarrierTypeId,
      Priority: payload.priority,
      Reason_to_Create_SDOH__c: payload.reason || '',
      PatientId: payload.patientId,
      SDOH_Level__c: payload.sdohLevel,
    }

    if (need) {
      body.Need__c = need
    }

    const data = await createDeterminant(body)

    return NextResponse.json(data)
  } catch (err: any) {
    if (err.errorCode) {
      return NextResponse.json(err, { status: 400 })
    }
    console.error(`POST social-determinant-health: ${JSON.stringify(err)}`)
    return NextResponse.json(null, { status: 404 })
  }
}
