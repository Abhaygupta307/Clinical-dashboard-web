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
  let url = '/api/cigna-task-confirmation'
  const requestPayload = {
    patientAttributeId: payload.patientAttributeId, // only for updating Patient Attribute record

    Subject: 'Cigna HealthSpring Communication V2',
    Description:
      payload.comment || 'Comments for Cigna HealthSpring Communication V2',
    OwnerId: payload.userId, // Salesforce User Record Id
    WhatId: payload.patientId, // Salesforce Account Record Id
    Priority: 'High', // Always Static or Hardcoded
    Status: 'Completed', // Always Static or Hardcoded
    RecordTypeId: '012Pe000000BWcTIAW', // Always Static or Hardcoded
    Type: 'Interactive', // Always Static or Hardcoded
    ActivityDate: '2025-10-15', // Always Static or Hardcoded
    Activity_Category__c: 'Relay Message Task', // Always Static or Hardcoded
    Cigna_Patient_Response__c: payload.cignaPatientResponse, // One of the picklist values
    Cigna_Task_Count__c: payload.cignaTaskCount || 0,
  }

  const response = await fetch(url, {
    method: 'POST',
    body: JSON.stringify(requestPayload),
    signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch Cigna task confirmation`)
  }

  const data = await response.json()

  if (!data) {
    throw new Error('Invalid response format for Cigna task confirmation')
  }

  await new Promise((resolve) => setTimeout(resolve, 3000))

  return data as MutationResponse
}

type MutationResponse = {
  id: string
  success: boolean
  error: Array<string>
}

export const useCreateCignaTaskConfirmationMutation = (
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
