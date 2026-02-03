import { NextRequest, NextResponse } from 'next/server'
import { getAllDeterminantTypes } from '../sf.utils'
import { SocialDeterminantTypesPicklist } from '@/types/data'

export async function GET(request: NextRequest) {
  try {
    const data = await getAllDeterminantTypes()
    return NextResponse.json(data?.records?.flatMap(transformer))
  } catch (err: any) {
    return NextResponse.json(null, { status: 404 })
  }
}

const transformer = (
  r: Record<string, any>
): SocialDeterminantTypesPicklist[] => {
  try {
    const parsed = JSON.parse(r.Care_Barrier_Configuration__c)
    return parsed.map((item: { SDOH: string; CBO: string }) => ({
      sdohId: r.Id,
      sdoh: item.SDOH,
      cbo: item.CBO,
    }))
  } catch {
    return []
  }
}
