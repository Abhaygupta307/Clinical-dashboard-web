import { UseMutationOptions, useMutation } from '@tanstack/react-query'

export type CreateCignaTaskConfirmationVariables = {
  comment?: string
  userId: string
  patientId: string
  patientAttributeId: string
  cignaPatientResponse: string
  cignaTaskCount?: number
}

export async function createCignaTaskConfirmation(
  payload: CreateCignaTaskConfirmationVariables,
  signal?: AbortSignal
) {
  let url = '/api/cigna-task-confirmation/v3' //this will lead to missunderstanding.. this v3 means third flow change, since it will call the same api as v4
  const requestPayloadV3 = {
    cignaTaskVersion: 'v3',
    patientAttributeId: payload.patientAttributeId, // only for updating Patient Attribute record
    Subject: 'Cigna HealthSpring Communication V3',
    Description: 'Comments for Cigna HealthSpring Communication V3',
    OwnerId: payload.userId, // Salesforce User Record Id
    WhatId: payload.patientId, // Salesforce Account Record Id
    Priority: 'High', // Always Static or Hardcoded
    Status: 'Completed', // Always Static or Hardcoded
    RecordTypeId: '012Pe000000BWcTIAW', // Always Static or Hardcoded
    Type: 'Interactive', // Always Static or Hardcoded
    ActivityDate: '2025-12-07', // Always Static or Hardcoded
    Activity_Category__c: 'Relay Message Task', // Always Static or Hardcoded
    Cigna_Patient_Response__c: payload.cignaPatientResponse, // One of the picklist values
  }

  const response = await fetch(url, {
    method: 'POST',
    body: JSON.stringify(requestPayloadV3),
    signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch Cigna task confirmation`)
  }

  const data = await response.json()

  if (!data) {
    throw new Error('Invalid response format for Cigna task confirmation')
  }

  // check if need v4 creation
  if (
    ['Interest in Changing', 'Unsure'].includes(payload.cignaPatientResponse)
  ) {
    const requestPayloadV4 = {
      ...requestPayloadV3,
      cignaTaskVersion: 'v4',
      Subject: 'Cigna HealthSpring Communication V4',
      Description: 'Comments for Cigna HealthSpring Communication V4',
      Cigna_Task_Count__c: payload.cignaTaskCount || 0,
    }

    const response = await fetch(url, {
      method: 'POST',
      body: JSON.stringify(requestPayloadV4),
      signal,
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch Cigna task confirmation`)
    }

    const data = await response.json()

    if (!data) {
      throw new Error('Invalid response format for Cigna task confirmation')
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 3000))

  return data as MutationResponse
}

type MutationResponse = {
  id: string
  success: boolean
  error: Array<string>
}

export const useCreateCignaTaskConfirmationV3Mutation = (
  options: UseMutationOptions<
    MutationResponse,
    null,
    CreateCignaTaskConfirmationVariables
  > = {}
) => {
  return useMutation<
    MutationResponse,
    null,
    CreateCignaTaskConfirmationVariables
  >({
    mutationFn: (payload: CreateCignaTaskConfirmationVariables) =>
      createCignaTaskConfirmation(payload),
    ...options,
  })
}
