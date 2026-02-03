import { NextRequest, NextResponse } from 'next/server'
import { getAllDeterminantReferrals } from '../sf.utils'
import { SocialDeterminantReferral } from '@/types/data'

export async function GET(request: NextRequest) {
  const parentCareBarrierId =
    request.nextUrl.searchParams.get('parentCareBarrierId') || ''

  try {
    if (!parentCareBarrierId) {
      return Promise.reject('Parent care barrier not found')
    }

    const data = await getAllDeterminantReferrals({ parentCareBarrierId })
    return NextResponse.json(data.records.map(transformer))
  } catch (err: any) {
    return NextResponse.json(null, { status: 404 })
  }
}

const transformer = (r: Record<string, any>): SocialDeterminantReferral => {
  return {
    id: r.Id,
    name: r.Name,
    nameLarge: r.Referral_Name_Large__c,
    parentCareBarrierId: r.Parent_care_Barrier__c,
    patientId: r.Patient__c,
    otherOrganizationAddressInfo: r.Other_Organization_Address_Info__c,
    organizationAddressAndContactInfo:
      r.Organization_Address_and_Contact_Info__c,
    createdDate: r.CreatedDate,
    createdBy: r.CreatedBy.Name,
    lastModifiedDate: r.LastModifiedDate,
    lastModifiedBy: r.LastModifiedBy.Name,
    dateOfReferral: r.Date_of_Referral__c,
    dueDate: r.Due_Date__c,
    referralNotes: r.Referral_Notes__c,
    referralOutcome: r.Referral_Outcome__c,
    careBarrierType: r.Care_Barrier_Type__c,
    communityBasedOrganization: r.Community_Based_Organization__c,
    sdohLevel: r.SDOH_Level__c,
  }
}
