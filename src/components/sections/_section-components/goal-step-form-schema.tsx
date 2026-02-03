import * as yup from 'yup'
export const goalStepsForm = () => {
  return yup.object().shape({
    Start_Date__c: yup.string().nullable().optional(),
    Completion_Date__c: yup
      .string()
      .nullable()
      .optional()
      .test(
        'date-order',
        'Completion date cannot be before start date',
        function (completionDate) {
          const startDate = this.parent.Start_Date__c
          if (!startDate || !completionDate) return true
          return new Date(completionDate) >= new Date(startDate)
        }
      ),
    Status__c: yup
      .array()
      .of(
        yup.object().shape({
          name: yup.string().required('Status is required'),
        })
      )
      .required('Status is required'),
  })
}

export const progressNoteForm = () => {
  return yup.object().shape({
    Progress_toward_goal__c: yup
      .string()
      .required('Please add progress note')
      .test('has-user-text', 'Please add progress note', function (value) {
        if (!value || value.trim() === '') return false

        const trimmedValue = value.trim()

        const prefixRegex =
          /^(.+? - \d{2}\/\d{2}\/\d{2} - \d{2}:\d{2} (AM|PM)) ?: ?/

        const match = trimmedValue.match(prefixRegex)

        if (!match) {
          return trimmedValue.length > 0
        }

        const prefix = match[0]
        const afterPrefix = trimmedValue.slice(prefix.length).trim()

        return afterPrefix.length > 0
      }),
  })
}

