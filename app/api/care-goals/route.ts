import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0
const getData = async (patientId: string) => {
  try {
    const res = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/${patientId}/care-goals`,
      { next: { revalidate: 0 }, cache: 'no-store' }
    )

    if (!res.ok)
      return Promise.reject(`Not Found with Patient ID: ${patientId}`)

    const data = await res.json()
    const ids = data.map((item: any) => item.id)
    const resStepofGoals = await fetch(
      `${process.env.API_BASE_URL}/v2/patients/care-goals/steps`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalIds: ids }),
      }
    )
    const stepOfGoals = await resStepofGoals.json()
    const goals = data.map((goal: any) => ({
      ...goal,
      stepsForCompletion: stepOfGoals.filter(
        (step: any) => step.goalId === goal.id
      ),
    }))

    return goals.sort((a: any, b: any) => {
      // move status Closed to the end
      if (a.status === 'Closed' && b.status !== 'Closed') return 1
      if (a.status !== 'Closed' && b.status === 'Closed') return -1
    })
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('patientId')

  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }
    const data = await getData(patientId)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${err}`)
    return NextResponse.json([], { status: 200 })
  }
}
