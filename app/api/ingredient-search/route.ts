import { getConfigSetting } from '@/libs/app-utils'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (term: string | null) => {
  try {
    const redisUrl = await getConfigSetting('RedisFunctionApp:BaseUrl')
    const redisCode = await getConfigSetting('RedisFunctionApp:Code')
    const res = await fetch(
      `${redisUrl}/api/GetIngredients?code=${redisCode}`,
      { cache: 'force-cache', next: { revalidate: 60 * 60 } }
    )
    // const query = `select Ingredient__c from Medication where Ingredient__c like '%25${term}%25' GROUP BY Ingredient__c limit 10`
    // const res = await fetch(
    //   `${sfBaseUrl}/services/data/v59.0/query?q=${query}`,
    //   {
    //     headers: {
    //       Authorization: `Bearer ${process.env.SF_ACCESS_TOKEN}`,
    //       'Content-Type': 'application/json',
    //     },
    //     cache: 'force-cache',
    //     next: { revalidate: 60 * 60 },
    //   }
    // )
    if (!res.ok) return Promise.reject(`Not Found`)

    const data = await res.json() //.records?.map((record: any) => record.Ingredient__c) || []
    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(req: NextRequest) {
  const term = req.nextUrl.searchParams.get('search')
  try {
    const data = await getData(term)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`ADMISSION_HISTORY: ${err}`)
    return NextResponse.json([], { status: 404 })
  }
}
