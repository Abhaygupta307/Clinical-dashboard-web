'use client'
import { useSiteState } from '@/providers/site-provider'
import PatientDetailHeader from './patient-detail-header'
import PatientDetail from './patient-detail'
import { useEffect } from 'react'

// this component switches between two versions of the patient banner
// based on the ENABLE_COLLAPSIBLE_PATIENT_BANNER feature flag
// we can remove this component once the feature flag is removed
// and use PatientDetailHeader directly in the layout
export const PatientBanner = () => {
  const { featureFlags } = useSiteState()

  useEffect(() => {
    if (!featureFlags?.ENABLE_COLLAPSIBLE_PATIENT_BANNER) {
      const root = document.documentElement
      root.style.setProperty('--patient-banner-height', `127px`)
    }
  }, [featureFlags?.ENABLE_COLLAPSIBLE_PATIENT_BANNER])

  if (featureFlags?.ENABLE_COLLAPSIBLE_PATIENT_BANNER) {
    return <PatientDetailHeader />
  }

  return <PatientDetail />
}

