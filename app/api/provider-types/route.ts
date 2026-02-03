import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: string) => {
  try {
    // return await new Promise((resolve) => {
    //   setTimeout(() => {
    //     resolve([
    //       { id: '', name: 'All' },
    //       { id: 'nephrologist', name: 'Nephrologist' },
    //       { id: 'cardiologist', name: 'Cardiologist' },
    //       { id: 'dermatologist', name: 'Dermatologist' },
    //     ])
    //   }, 3000)
    // })
    const res = await fetch(
      `${process.env.API_BASE_URL}/v1/patients/provider-types`
    )

    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)

    const data = await res.json()
    const options: { id: string; name: string }[] = []
    data.forEach((d: any) => {
      options.push({ id: d, name: d })
    })

    return options
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = (await cookies()).get('patient_id')?.value
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const decryptedPatientId = decrypt(
      process.env.APP_SECRET || 'default_secret',
      patientId
    )

    if (!decryptedPatientId) {
      return Promise.reject(
        `patient id not valid ${patientId} or secret broken`
      )
    }

    const data = await getData(decryptedPatientId)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_DETAIL: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
