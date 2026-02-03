import { NextRequest, NextResponse } from 'next/server'

const getData = async (payload: any) => {
  try {
    let url = `${process.env.API_BASE_URL}/v1/patients/preferred-provider`
    if (payload.download) {
      url += `?download=${payload.download}`
    }
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...payload }),
    })

    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${payload.patientId}`)

    if (payload.download) {
      // return csv
      return await res.blob()
    }

    const data = await res.json()

    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

const getSearch = async (payload: any) => {
  try {
    let url = `${process.env.API_BASE_URL}/v1/patients/preferred-provider-search`
    if (payload.download) {
      url += `?download=${payload.download}`
    }
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...payload }),
    })
    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${payload.patientId}`)

    if (payload.download) {
      // return csv
      return await res.blob()
    }

    const data = await res.json()

    return data.sort((a: any, b: any) => {
      return a.distance - b.distance
    })
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId')
  const client = decodeURIComponent(request.nextUrl.searchParams.get('client') ?? '')
  const specialty = request.nextUrl.searchParams.get('speciality')
  const search = request.nextUrl.searchParams.get('search')
  const download = request.nextUrl.searchParams.get('download')
  const payload: { [key: string]: string | null } = {
    patientId,
    client,
    specialty,
    search,
  }

  if (download) {
    payload['download'] = download
  }
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }
    const data = !search ? await getData(payload) : await getSearch(payload)

    if (download) {
      const headers = new Headers()
      headers.set('Content-Type', 'text/csv')

      return new NextResponse(data, { status: 200, headers })
    }
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_DETAIL: ${err}`)
    return NextResponse.json([], { status: 404 })
  }
}
