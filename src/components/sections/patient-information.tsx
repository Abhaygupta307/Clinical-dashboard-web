'use client'
import PatientCareTeam from '@/components/patient-info-content/care-team'
import PatientDataContent from '@/components/patient-info-content/patient-data'
import PatientDataSummary from '@/components/patient-info-content/patient-summary'
import MedicationDataContent from '@/components/patient-info-content/medication-data'
import React, { useState, useRef, lazy } from 'react'
import ComorbiditiesContent from '@/components/patient-info-content/comorbidities-data'

// const Tabs = lazy(() =>
//   import('@monogram/ui').then((module) => ({ default: module.Tabs }))
// )
// const TabsContent = lazy(() =>
//   import('@monogram/ui').then((module) => ({ default: module.TabsContent }))
// )
// const ResponsiveTablist = lazy(() =>
//   import('@monogram/ui').then((module) => ({
//     default: module.ResponsiveTablist,
//   }))
// )
// const CardContainer = lazy(() =>
//   import('@monogram/ui').then((module) => ({ default: module.CardContainer }))
// )
const tabs = [
  'Clinical Summary',
  'Patient',
  'Comorbidities',
  'Medications',
  'Care Team',
]

function PatientInformation() {
  const [selectedTab, setSelectedTab] = useState(tabs[0])
  const tabsRef = useRef<HTMLDivElement>(null)

  return (
    <>
      <div className="absolute -top-20" id="patient-info">
        <h1>Hello</h1>
      </div>
      {/* <CardContainer title="Patient Information" className="pt-[20px]">
        <div className="w-full border text-card-foreground shadow-sm rounded-[4px] ">
          <Tabs
            ref={tabsRef}
            value={selectedTab}
            onValueChange={setSelectedTab}
            className="overflow-hidden"
            suppressHydrationWarning
          >
            <ResponsiveTablist
              tabs={tabs}
              onSelectedTab={setSelectedTab}
              className="!h-[53px] !border-b-2 !border-solid"
            />
            <TabsContent value="Patient" className="m-0 overflow-x-auto">
              <PatientDataContent />
            </TabsContent>
            <TabsContent value="Medications" className="m-0">
              <MedicationDataContent />
            </TabsContent>
            <TabsContent value="Clinical Summary" className="m-0">
              <PatientDataSummary />
            </TabsContent>
            <TabsContent value="Comorbidities" className="m-0">
              <ComorbiditiesContent />
            </TabsContent>
            <TabsContent value="Care Team" className="m-0 overflow-x-auto">
              <PatientCareTeam />
            </TabsContent>
          </Tabs>
        </div>
        <div className="w-full mt-6">
        <a
        target="_blank"
        href={`https://monogramhealthcare.lightning.force.com/lightning/r/Account/${sfPatientId}/view`}
        className="button button--outline button--button"
        >
        Show more
        </a>
        </div>
      </CardContainer> */}
      
    </>
  )
}

export default PatientInformation

