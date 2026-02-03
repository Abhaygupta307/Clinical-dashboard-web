import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const getData = async (patientId: string, invalidate: string) => {
  try {
    // const res = await fetch(
    //   `${process.env.API_BASE_URL}/v2/patients/${patientId}/information?forceInvalidate=${invalidate}`
    //   // { cache: 'force-cache', next: { revalidate: 3600 } }
    // )

    // if (!res.ok)
    //   return Promise.reject(`Not Found with Patient ID: ${patientId}`)

    const data = {
      patientId: '001Oy00001KSQy2IAH',
      athenaId: '',
      patientName: 'Katherine Hernandez',
      dateOfBirth: null,
      recordNumber: null,
      currentProgram: null,
      customerOrigin: 'United States',
      customer: '',
      ckdStage: null,
      phoneNumber: '',
      enrollmentStatus: 'Enrolled',
      primaryLanguage: 'English',
      isInterpreterNeeded: null,
      hasAllergies: null,
      streetAddress: '3852 Pine Ave',
      city: 'Pune',
      state: 'MH',
      postalCode: '',
      county: '',
      riskScore: null,
      carePlanStatus: 'No/New Plan',
      podName: null,
      primaryInsurance: '',
      memberPlan: '',
      athenaDepartment: '14',
      reportingRegion: '',
      consent: null,
      consentStatus: 'Invalid',
      recentAdmissionDate: null,
      egfr: null,
      a1C: null,
      openCareGapCount: 0,
      cadenceType: '',
      petInformation: '',
      comorbidities: [],
      careplanId: '1spOy0000004dyrIAA',
      clientId: null,
      lastTaskCompletedDate: null,
      cignaMessageRelayed: false,
      palliativePathway: '',
      cignaTaskCount: 0,
      cignaPatientResponse: '',
      patientAttributeId: 'aAPOy000000EUz7OAG',
      homeAddressStreet: '',
      homeAddressCity: '',
      homeAddressStateCode: '',
      homeAddressCountryCode: 'US',
      homeAddressPostalCode: '',
      homeAddress4DigitPostalCode: '',
      marketOverlap: '',
      isCCMMember: false,
      currentHealthPlan: '',
    }

    // if (!data?.athenaId && !data?.patientId) {
    //   return Promise.reject(`Invalid Patient Data: ${JSON.stringify(data)}`)
    // }

    return data
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error local')
  }
}

export async function GET(req: NextRequest) {
  const patientId = '001Oy00001KSQy2IAH'
  const invalidate = req.nextUrl.searchParams.get('invalidate')
  console.log(`[DEBUG] ${patientId} ${invalidate}`)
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

    const data = await getData(decryptedPatientId, invalidate || '0')
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_DETAIL: ${err}`)
    return Promise.reject(err)
  }
}
