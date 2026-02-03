import { NextResponse } from 'next/server'
import { encrypt } from './utils'
import axios from 'axios'

export const refreshToken = async (
  baseUrl: string,
  refreshToken: string,
  nextResponse: NextResponse
) => {
  const env = process.env.SERVER_ENV || 'development'
  const data = await fetch(
    `${baseUrl}/force/refresh?response_type=json&refresh_token=${refreshToken}`
  ).then((res) => res.json())

  nextResponse.cookies.set(
    `sf_access_token:${env}`,
    encrypt(process.env.APP_SECRET || 'default_secret', data.access_token),
    {
      httpOnly: true,
      sameSite: 'none',
      path: '/',
      secure: true,
      maxAge: 3600,
      domain: baseUrl.includes('monogramhealth')
        ? process.env.COOKIE_DOMAIN
        : undefined,
    }
  )
  nextResponse.cookies.set(`sf_id_url:${env}`, data.id, {
    httpOnly: true,
    sameSite: 'none',
    path: '/',
    secure: true,
    maxAge: 3600,
    domain: baseUrl.includes('monogramhealth')
      ? process.env.COOKIE_DOMAIN
      : undefined,
  })

  await getUser(baseUrl, data.access_token, data.id, nextResponse).catch(
    (err) => {
      console.error('Error fetching user data:', err)
    }
  )

  return data
}

const getUser = async (
  baseUrl: string,
  sfToken: string,
  sfIdentityUrl: string,
  nextResponse: NextResponse
) => {
  const env = process.env.SERVER_ENV || 'development'
  try {
    if (!sfIdentityUrl || !sfToken)
      return Promise.reject('authentication failed!')

    const user = await axios.get(sfIdentityUrl, {
      params: { access_token: sfToken },
    })

    const userDetail = await axios.get(
      `${process.env.API_POPHEALTH_BASE_URL}/filter/userinfo`,
      {
        headers: {
          'X-SALESFORCE-USER-ID': user.data.user_id,
        },
      }
    )

    nextResponse.cookies.set(
      `sf_profile:${env}`,
      encrypt(
        process.env.APP_SECRET || 'default_secret',
        JSON.stringify({
          id: user.data.user_id,
          name: user.data.display_name,
          email: user.data.email,
          region: userDetail.data?.records?.[0]?.Reporting_Region__c || null,
          pod: userDetail.data?.records?.[0]?.Pod_Name__c || null,
          roleId: userDetail.data?.records?.[0]?.UserRoleId || null,
          title: userDetail.data?.records?.[0]?.Title || null,
          schedulingPilotUser:
            userDetail.data?.records?.[0]?.Scheduling_Pilot_User__c || false,
        })
      ),
      {
        httpOnly: true,
        sameSite: 'none',
        path: '/',
        secure: true,
        maxAge: 86400,
        domain: baseUrl.includes('monogramhealth')
          ? process.env.COOKIE_DOMAIN
          : undefined,
      }
    )
    const orgId = user.data.organization_id

    nextResponse.cookies.set(
      `sf_org_id:${env}`,
      encrypt(process.env.APP_SECRET || 'default_secret', orgId),
      {
        httpOnly: true,
        sameSite: 'none',
        path: '/',
        secure: true,
        maxAge: 86400,
        domain: baseUrl.includes('monogramhealth')
          ? process.env.COOKIE_DOMAIN
          : undefined,
      }
    )
  } catch (e) {
    console.error(e)
  }
}
