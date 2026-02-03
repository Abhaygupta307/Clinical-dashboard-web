import { NextResponse } from 'next/server'

const getData = async () => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/cbo-options`
    )

    if (!res.ok) return Promise.reject(`Not Found `)

    const data = await res.json()
    return data || []
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET() {
  try {
    const data = await getData()
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`CBO OPTIONS: ${err}`)
    return NextResponse.json([], { status: 404 })
  }
}
