import { getConfigSetting } from '@/libs/app-utils'
import { decrypt } from '@/libs/utils'
import { cookies } from 'next/headers'

const sfQuery = async (query: string) => {
  const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
  const userToken = await getUserToken()

  if (!userToken) {
    return Promise.reject('Unauthorized')
  }

  return fetch(`${sfBaseUrl}/services/data/v60.0/query?q=${query}`, {
    headers: {
      Authorization: `Bearer ${userToken}`,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
    },
    cache: 'no-cache',
  }).then((res) => res.json())
}

export const getAllDeterminants = ({ patientId }: { patientId: string }) => {
  const query = `SELECT Id, CreatedDate, Parent_Care_Barrier__c, CareBarrierType.Name, Name, Referral_Status__c, PatientId, Community_Based_Organization__c, Referred__c, Priority, Referral_Notes__c, Date_of_Referral__c, Last_Modified_By_SDOH_or_CareBarrier__c, Last_Modified_Date_SDOH_or_Carebarrier__c, Completed_Date__c, Need__c, Pending_Status_Reason__c, Due_Date__c, Reason_to_Create_SDOH__c, SDOH_Level__c FROM CareBarrier WHERE Referral_Status__c NOT IN ('Void') AND  (Patient.ID__c = '${patientId}' OR Patient.Athena_ID_Text__c = '${patientId}')`

  return sfQuery(query)
}

export const getAllDeterminantReferrals = ({
  parentCareBarrierId,
}: {
  parentCareBarrierId: string
}) => {
  const query = `select Id, OwnerId, IsDeleted, Name, CreatedDate, CreatedBy.Name, LastModifiedDate, LastModifiedBy.Name, Care_Barrier_Type__c, Date_of_Referral__c, Due_Date__c, Organization_Address_and_Contact_Info__c, Other_Community_Based_Organization_Refer__c, Other_Organization_Address_Info__c, Parent_care_Barrier__c, Patient__c, Referral_Notes__c, Referral_Outcome__c, SDOH_Level__c, Community_Based_Organization__c, Referral_Name_Large__c from Referrals__c where Parent_care_Barrier__c = '${parentCareBarrierId}' LIMIT 9999`

  return sfQuery(query)
}

const getUserToken = async () => {
  const env = process.env.SERVER_ENV || 'development'
  const token = (await cookies()).get(`sf_access_token:${env}`)?.value

  try {
    if (!token) {
      return null
    }

    const decryptedToken = decrypt(
      process.env.APP_SECRET || 'default_secret',
      token || ''
    )

    return decryptedToken
  } catch (err: any) {
    return null
  }
}

export const getAllDeterminantTypes = () => {
  const query = `SELECT Id, Care_Barrier_Configuration__c FROM CareBarrierType`

  return sfQuery(query)
}

export const createDeterminant = async (
  payload: CreateOrUpdateDeterminantPayload
) => {
  const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
  const url = `${sfBaseUrl}/services/data/v60.0/sobjects/CareBarrier`

  const userToken = await getUserToken()

  if (!userToken) {
    return Promise.reject('Unauthorized')
  }

  return fetch(url, {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify(payload),
  }).then((res) => res.json())
}

export const updateDeterminant = async (
  id: string,
  payload: Partial<CreateOrUpdateDeterminantPayload>
) => {
  const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
  const url = `${sfBaseUrl}/services/data/v60.0/sobjects/CareBarrier/` + id

  const userToken = await getUserToken()

  if (!userToken) {
    return Promise.reject('Unauthorized')
  }

  return fetch(url, {
    method: 'PATCH',

    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify(payload),
  })
}

export const createDeterminantReferral = async (
  payload: CreateOrUpdateReferralPayload
) => {
  const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
  const url = `${sfBaseUrl}/services/data/v60.0/sobjects/Referrals__c`

  const userToken = await getUserToken()

  if (!userToken) {
    return Promise.reject('Unauthorized')
  }

  return fetch(url, {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify(payload),
  }).then((res) => res.json())
}

export const updateDeterminantReferral = async (
  id: string,
  payload: CreateOrUpdateReferralPayload
) => {
  const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
  const url = `${sfBaseUrl}/services/data/v60.0/sobjects/Referrals__c/` + id

  const userToken = await getUserToken()

  if (!userToken) {
    return Promise.reject('Unauthorized')
  }

  return fetch(url, {
    method: 'PATCH',

    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify(payload),
  })
}

export interface CreateOrUpdateReferralPayload {
  Community_Based_Organization__c: string
  Organization_Address_and_Contact_Info__c: string
  Other_Organization_Address_Info__c: string
  Date_of_Referral__c: string
  Parent_care_Barrier__c: string
  Patient__c: string
  Referral_Outcome__c: string
  Referral_Notes__c: string
  Due_Date__c?: string
}

export interface CreateOrUpdateDeterminantPayload {
  CareBarrierTypeId: string
  Priority: string
  SDOH_Level__c?: string
  Reason_to_Create_SDOH__c: string
  PatientId: string
  Name?: string
  Referral_Status__c?: string
  Referral_Notes__c?: string
  Need__c?: string
  Date_of_Referral__c?: string
  Pending_Status_Reason__c?: string
}
