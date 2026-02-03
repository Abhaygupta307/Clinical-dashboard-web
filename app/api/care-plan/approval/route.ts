import { getConfigSetting } from '@/libs/app-utils'
import { decrypt } from '@/libs/utils'
import axios from 'axios'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const approvalRequest = async (payload: any, options: any) => {
  try {
    const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
    const { comments } = payload.requests[0]
    const buildApprovalPayload = (res: { newWorkitemIds: string[] }) => {
      return {
        requests: [
          {
            actionType: 'Approve',
            contextId: res.newWorkitemIds[0],
            comments,
          },
        ],
      }
    }

    const chainRequest: any = async (payload: any) => {
      const res = await axios.post(
        `${sfBaseUrl}/services/data/v60.0/process/approvals`,
        payload,
        options
      )
      if (res.data[0]?.newWorkitemIds.length === 0) return res
      return await chainRequest(buildApprovalPayload(res.data[0]))
    }

    if (payload.fastApproval) {
      delete payload.fastApproval
      const res = await chainRequest(payload)
      return res.data
    }

    const res = await axios.post(
      `${sfBaseUrl}/services/data/v60.0/process/approvals`,
      payload,
      options
    )

    return res.data
  } catch (e: any) {
    if (e.response) {
      console.error(e.response.data)
      return Promise.reject(e.response.data)
    }
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function POST(request: NextRequest) {
  const env = process.env.SERVER_ENV || 'development'
  const cookie = await cookies()
  const patientId = cookie.get('patient_id')?.value
  const profile = cookie.get(`sf_profile:${env}`)?.value
  const token = cookie.get(`sf_access_token:${env}`)?.value
  const payload = await request.json()

  try {
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // const decryptedProfile = JSON.parse(
    //   decrypt(
    //     process.env.NEXT_PUBLIC_APP_SECRET || 'default_secret',
    //     profile.toString()
    //   ) || '{}'
    // )

    // if (decryptedProfile.roleId != process.env.POD_MD_ROLE_ID) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }
    const decryptedToken = decrypt(
      process.env.APP_SECRET || 'default_secret',
      token || ''
    )

    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const data = await approvalRequest(payload, {
      headers: {
        Authorization: `Bearer ${decryptedToken}`,
        'Content-Type': 'application/json',
      },
    })
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`PATIENT_INFO: ${JSON.stringify(err)}`)
    return NextResponse.json(err, { status: 404 })
  }
}
