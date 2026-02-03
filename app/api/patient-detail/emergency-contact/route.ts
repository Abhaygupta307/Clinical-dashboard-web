import { NextRequest, NextResponse } from 'next/server'

const getEmergencyData = async (
  state: string | null,
  city: string | null,
  zip: string | null
) => {
  try {
    const options = {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json;charset=UTF-8',
      },
      body: JSON.stringify({
        city,
        state,
        zip,
      }),
    }
    console.log(options)
    const res = await fetch(`${process.env.API_BASE_URL}/emegencycontact`, {
      ...options,
      cache: 'force-cache',
      next: { revalidate: 3600 },
    })
    console.log(res)
    if (!res.ok) return null

    return await res.json()
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(req: NextRequest) {
  const state = req.nextUrl.searchParams.get('state')
  const city = req.nextUrl.searchParams.get('city')
  const zip = req.nextUrl.searchParams.get('zip')
  try {
    const data = await getEmergencyData(state, city, zip)
    console.log(data)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_DETAIL: ${err}`)
    return Promise.reject(err)
  }
}
