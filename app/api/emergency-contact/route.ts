import { NextRequest, NextResponse } from 'next/server'

const getData = async (state: string, city: string, zip: string) => {
  try {
    const options = {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json;charset=UTF-8',
      },
      body: JSON.stringify({
        city: city,
        state: state,
        zip: zip,
      }),
    }
    const res = await fetch(
      `${process.env.API_BASE_URL}/emegencycontact`,
      options
    )
    const data = await res.json()

    if (!res.ok || !data) {
      return Promise.reject(`Not found with State: ${state} or City: ${city}`)
    }
    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const city = request.nextUrl.searchParams.get('city')
  const state = request.nextUrl.searchParams.get('state')
  const zip = request.nextUrl.searchParams.get('zip') ?? ''
  try {
    if (!city || !state) {
      return Promise.reject('no location data included')
    }
    const data = await getData(state, city, zip)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_911 : ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
