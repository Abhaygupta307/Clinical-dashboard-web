import axios from 'axios'
import { NextRequest, NextResponse } from 'next/server'
import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { HPIImportPayload } from '@/types/data'

const importHPIData = async (payload: HPIImportPayload) => {
  let athenaId = payload.assessmentrequests[0]?.athenaId
  const athenaIdCookie = (await cookies()).get('athena_patient_id')?.value

  if (athenaIdCookie) {
    const decryptedPatientId = decrypt(
      process.env.APP_SECRET || 'default_secret',
      athenaIdCookie
    )

    if (decryptedPatientId) {
      athenaId = decryptedPatientId
    }
  }

  if (!athenaId) {
    return Promise.reject(`athena id not present`)
  }

  if (!process.env.HPI_IMPORT_URL) {
    return Promise.reject('HPI_IMPORT_URL not configured')
  }

  try {
    const response = await axios.post(process.env.HPI_IMPORT_URL, payload, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json;charset=UTF-8',
      },
    })

    if (response.status !== 200) {
      return Promise.reject('Failed to import assessments')
    }

    return { import: 'successful' }
  } catch (e: unknown) {
    console.error(`Error: ${e}`)
    return Promise.reject(e)
  }
}

const postImportAssessmentsData = async (payload: any[]) => {
  let athenaId = payload[0]?.athenaId
  const athenaIdCookie = (await cookies()).get('athena_patient_id')?.value

  if (athenaIdCookie) {
    const decryptedPatientId = decrypt(
      process.env.APP_SECRET || 'default_secret',
      athenaIdCookie
    )

    if (decryptedPatientId) {
      athenaId = decryptedPatientId
    }
  }

  if (!athenaId) {
    return Promise.reject(`athena id not present`)
  }

  const updatedAssessments = payload.map((assessment) => ({
    ...assessment,
    athenaId,
  }))
  try {
    const response = await axios.post(
      `${process.env.API_BASE_URL}/v1/patients/importassessment`,
      updatedAssessments,
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json;charset=UTF-8',
        },
      }
    )

    if (response.status !== 200) {
      return Promise.reject('Failed to import assessments')
    }

    const data = response.data
    if (!data) {
      return Promise.reject('Internal server error')
    }

    return data
  } catch (e: unknown) {
    console.error(`Error: ${e}`)
    return Promise.reject(e)
  }
}

export async function POST(request: NextRequest) {
  const assessments = await request.json()

  try {
    const postData = await importHPIData(assessments)
    return NextResponse.json(postData)
  } catch (err: any) {
    console.error(`[IMPORT ASSESSMENT] : ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
