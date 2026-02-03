import { addCareGoalsForm } from '@/components/sections/_section-components/goals-form-schema'
import { RootState } from '@/redux/store'
import { CareGoals } from '@/types/data'
import { yupResolver } from '@hookform/resolvers/yup'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'

export const useAddCareGoals = ({ careGoals }: { careGoals: CareGoals[] }) => {
  const carePlanId = useSelector((state: RootState) => state.patient.careplanId)
  const patientId = useSelector((state: RootState) => state.patient.id)
  const careGoalPicklist = useQuery<
    { id: string; name: string; type: string }[]
  >({
    queryKey: ['care-goal-picklist'],
    queryFn: async () => {
      const res = await fetch(`/api/add-care-goal/pick-list`)
      if (!res.ok) {
        throw new Error('Failed to fetch care goal picklist')
      }
      return res.json()
    },
  })

  const submitCareGoal = useMutation({
    mutationKey: ['submit-care-goal'],
    mutationFn: async ({
      data,
      onSuccess,
      onError,
    }: {
      data: any
      onSuccess: (data: any) => void
      onError: (message: string) => void
    }) => {
      const res = await fetch(`/api/add-care-goal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          Patient__c: patientId,
          ParentRecordId: carePlanId,
          GoalAssigneeId: patientId,
          // Status: 'Delayed',
          Intervention_Type__c: 'Goals',
        }),
      })

      if (!res.ok) {
        onError('Failed to add care goal')
        return
      }

      const result = await res.json()
      if (!result.success) {
        onError(result.message || 'Failed to add care goal')
        return
      }

      onSuccess(result.id)
      return result
    },
  })

  const careGoalForm = useForm<any>({
    mode: 'onChange',
    reValidateMode: 'onChange',
    resolver: yupResolver(addCareGoalsForm(careGoals)),
  })

  return { careGoalPicklist, patientId, careGoalForm, submitCareGoal }
}
