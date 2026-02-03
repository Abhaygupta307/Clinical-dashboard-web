import { getConfigSetting } from '@/libs/app-utils'
import { NextRequest, NextResponse } from 'next/server'
const getReadMissionRiskData = async (patientId: string) => {
  try {
    const redisUrl = await getConfigSetting('RedisFunctionApp:BaseUrl')
    const redisCode = await getConfigSetting('RedisFunctionApp:Code')
    const res = await fetch(
      `${redisUrl}/api/GetReadmissionRisk?code=${redisCode}&id=${patientId}`,
      {
        cache: 'force-cache',
        next: { revalidate: 3600 },
      }
    )

    if (!res.ok)
      return Promise.reject(
        `Not Found with ReadMission ID: ${patientId} ${res.status} ${res.url}`
      )

    const data = await res.json()
    return data
  } catch (e: unknown) {
    console.log(e)
    return {
      error: e,
      param: `id=${patientId}`,
    }
    // if (e instanceof TypeError) return Promise.reject(e.message)
    // else return Promise.reject('Unknown Error')
  }
}
export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId')
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }
    const postReadMissionRiskData = await getReadMissionRiskData(patientId)
    return NextResponse.json(postReadMissionRiskData)
  } catch (err: any) {
    console.error(`ReadAdmissionData: ${err}`)
    return NextResponse.json({ err, patientId }, { status: 404 })
  }
}
