import { NextRequest, NextResponse } from 'next/server'
import { updateDeterminant } from '../sf.utils'

export async function POST(request: NextRequest) {
  const payload = (await request.json()) as {
    id: string
    dateOfReferral: string
    name?: string
    need?: string
    pendingStatusReason?: string
    priority: string
    sdohLevel?: string
    referralNotes?: string
    referralStatus?: string
    reason?: string
  }

  try {
    const res = await updateDeterminant(payload.id, {
      Priority: payload.priority,
      SDOH_Level__c: payload.sdohLevel,
      Date_of_Referral__c: payload.dateOfReferral,
      Name: payload.name,
      Need__c: payload.need,
      Pending_Status_Reason__c: payload.pendingStatusReason,
      Referral_Notes__c: payload.referralNotes,
      Referral_Status__c: payload.referralStatus,
      Reason_to_Create_SDOH__c: payload.reason || '',
    })

    if (!res.ok) {
      return NextResponse.json(
        { success: false },
        {
          status: res.status,
        }
      )
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error(`[API ERROR]: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
