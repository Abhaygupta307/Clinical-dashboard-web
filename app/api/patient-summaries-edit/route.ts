import { NextRequest, NextResponse } from 'next/server'

const getSummaryData = async (summaryId: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v1/patients/{summaryId}/summaryhistory?summaryId=${summaryId}`
    )

    if (!res.ok) {
      if (res.status === 404) {
        return Promise.reject(
          new Error(`Not Found with Patient ID: ${summaryId}`)
        )
      }
      return Promise.reject(
        new Error(`Failed to fetch data with status: ${res.status}`)
      )
    }

    const data = await res.json()
    // console.log('Retrieved data:===>', data)

    return data
  } catch (e: unknown) {
    console.error('Error fetching summary data:', e)
    if (e instanceof TypeError) {
      return Promise.reject(e.message)
    } else {
      return Promise.reject('Unknown Error')
    }
  }
}

export async function GET(request: NextRequest) {
  const summaryId = request.nextUrl.searchParams.get('summaryId')
  try {
    if (!summaryId) {
      return Promise.reject('no summaryId id included')
    }

    const data = await getSummaryData(summaryId)
    return NextResponse.json(data)
  } catch (err: any) {
    return NextResponse.json([], { status: 404 })
  }
}
