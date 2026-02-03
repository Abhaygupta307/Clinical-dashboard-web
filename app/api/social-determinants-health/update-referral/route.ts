import { NextRequest, NextResponse } from 'next/server'
import { updateDeterminantReferral } from '../sf.utils'

export async function POST(request: NextRequest) {
  const payload = (await request.json()) as {
    id: string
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
    const res = await updateDeterminantReferral(payload.id, {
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

    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      return NextResponse.json(data, {
        status: res.status,
      })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error(`[API ERROR]: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
