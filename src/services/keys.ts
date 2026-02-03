export const socialDeterminantQueryKeys = {
  list: (patientId: string) => ['social-determinants', patientId] as const,
  referralList: (patientId: string, parentCareBarrierId: string) =>
    [
      'social-determinants',
      patientId,
      'referrals',
      parentCareBarrierId,
    ] as const,
  typesPicklist: () => ['social-determinants-types-picklist'] as const,
}

export const biometricResultsQueryKeys = {
  list: (patientId: string, fields: string[], type: 'labs' | 'vitals') => [
    'biometric-results',
    patientId,
    fields,
  ],
}

export const workplanChecklistQueryKeys = {
  list: (sfVisitId: string | null) =>
    ['workplan-checklist', sfVisitId] as const,
}
