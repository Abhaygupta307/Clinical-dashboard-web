import { NextRequest, NextResponse } from 'next/server'
import { createDeterminantReferral } from '../sf.utils'

export async function POST(request: NextRequest) {
  const payload = (await request.json()) as {
    name: string
    cbo: string
    organizationAddressAndContactInfo: string
    otherOrganizationAddressInfo: string
    dateOfReferral: string
    parentCareBarrierId: string
    patientId: string
    referralOutcome: string
    referralNotes: string
    dueDate?: string
  }

  try {
    const res = await createDeterminantReferral({
      // Name already handled by SF
      // Name: payload.name,
      Community_Based_Organization__c: payload.cbo,
      Organization_Address_and_Contact_Info__c:
        payload.organizationAddressAndContactInfo,
      Other_Organization_Address_Info__c: payload.otherOrganizationAddressInfo,
      Date_of_Referral__c: payload.dateOfReferral,
      Parent_care_Barrier__c: payload.parentCareBarrierId,
      Patient__c: payload.patientId,
      Referral_Outcome__c: payload.referralOutcome,
      Referral_Notes__c: payload.referralNotes,
      Due_Date__c: payload.dueDate,
    })

    if (!res.success) {
      return NextResponse.json(res, {
        status: res.status,
      })
    }

    return NextResponse.json(res)
  } catch (err: any) {
    console.error(`[API ERROR]: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
