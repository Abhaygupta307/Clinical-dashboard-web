import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const getData = async (patientId: string) => {
  const url = `${process.env.API_BASE_URL}/v2/patients/${patientId}/nextvisits`
  try {
    const res = await fetch(url)
    const data = await res.json()
    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)

    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

// const getNewData = async (patientId: string) => {
//   try {
//     const res = await fetch(
//       `${process.env.API_BASE_URL}/v2/patients/${patientId}/nextvisits`
//     )
//     const data = await res.json()

//     if (!res.ok)
//       return Promise.reject(`Not Found with Patient ID: ${patientId}`)

//     return data
//   } catch (e: unknown) {
//     if (e instanceof TypeError) return Promise.reject(e.message)
//     else return Promise.reject('Unknown Error')
//   }
// }
export async function GET() {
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
    console.error(`NEXT_VISIT: ${err}`)
    return NextResponse.json(err?.message, { status: 404 })
  }
}
