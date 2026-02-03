'use client'
// import Header from '@/components/layouts/header'
import Error from '@/components/error'
import { cn, reorderArray } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
// Toaster removed - not needed with RadixUI
import { useSearchParams } from 'next/navigation'
import { useContext, useEffect, useState } from 'react'
import '../globals.scss'
import useFetch from '@/hooks/useFetch'
import { CareGoals } from '@/types/data'
import { getCookie } from 'cookies-next'

export default function DashboardLayout(props: {
  children: React.ReactNode
  patientDetail: React.ReactNode
  patientInformation: React.ReactNode
  admissionHistory: React.ReactNode
  taskOpen: React.ReactNode
  gaps: React.ReactNode
  nextScheduleVisit: React.ReactNode
  biometric: React.ReactNode
  patientConsent: React.ReactNode
  pathwaygoals: React.ReactNode
  // carePlan: React.ReactNode
  medication: React.ReactNode
  clinicalIntervention: React.ReactNode
  carePlanApproval: React.ReactNode
  socialDeterminant: React.ReactNode
  completedHealthEncounters: React.ReactNode
  visitGuide: React.ReactNode
  athenaOrders: React.ReactNode
  labsVitals: React.ReactNode
  clinicianSafety: React.ReactNode
  sideNavigation: React.ReactNode
  careGoals: React.ReactNode
  medicationList: React.ReactNode
  medicationTimeline: React.ReactNode
}) {
  const searchParams = useSearchParams()
  const {
    currentView,
    encounterId,
    patientFetchError,
    setSfPatientId,
    setCareGoals,
    setCareGoalRefresh,
    sfPatientId,
  } = useContext(PatientContext)
  const { data, error, refresh, isLoading } = useFetch<CareGoals[]>(
    `/api/care-goals`,
    'json',
    false
  )
  useEffect(() => {
    if (isNaN(Number(searchParams.get('patientId')))) {
      setSfPatientId(searchParams.get('patientId') || '')
    }
    refresh({ patientId: searchParams.get('patientId') })
    setCareGoalRefresh(() => () => {
      const currentPatientId = searchParams.get('patientId') || sfPatientId
      refresh({ patientId: currentPatientId })
    })
  }, [])
  useEffect(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return
    }
    try {
      const cookie = getCookie('careGoalsId') as string
      const ids = cookie ? JSON.parse(cookie) : []
      const reorderedData = ids.length > 0 ? reorderArray([...data], ids) : data
      setCareGoals(reorderedData)
    } catch (error) {
      setCareGoals(data)
    }
  }, [data, setCareGoals])
  if (!currentView) {
    return null
  }

  return (
    <>
      {patientFetchError ? (
        <div className="mt-[82px]">
          <Error error={patientFetchError} />
        </div>
      ) : (
        <>
          {props.patientDetail}
          <div className="w-full px-6 flex max-h-[calc(100vh-128px)] overflow-y-scroll scroll-smooth bg-site-background">
            {props.sideNavigation}
            <div className="flex pt-6 pb-4 gap-4 flex-1 flex-col overflow-x-auto scroll-smooth scroll-hide bg-site-background px-4">
              {currentView == 'dashboard' && (
                <>
                  {props.patientConsent}
                  {props.clinicianSafety}
                  {props.patientInformation}
                  {props.biometric}
                  {props.taskOpen}
                  {props.gaps}
                  {props.admissionHistory}
                  {props.nextScheduleVisit}
                </>
              )}

              {currentView == 'care-plan' && (
                <>
                  {props.patientInformation}
                  {props.biometric}
                  {props.clinicalIntervention}
                  {props.pathwaygoals}
                  {props.socialDeterminant}
                  {props.admissionHistory}
                  {props.medication}
                  {props.athenaOrders}
                  {props.completedHealthEncounters}
                  {props.nextScheduleVisit}
                </>
              )}
              {currentView == 'labs-vitals' && <>{props.labsVitals}</>}
              {currentView == 'visit-guide' && <>{props.visitGuide}</>}
              {currentView == 'care-goals' && <>{props.careGoals}</>}
              {currentView == 'medication' && <>{props.medicationList}</>}
              {currentView == 'medication-timeline' && (
                <>{props.medicationTimeline}</>
              )}
            </div>

            {currentView == 'care-plan' ? (
              <div className="flex flex-col">
                {props.children}
                {props.carePlanApproval}
              </div>
            ) : (
              props.children
            )}
            <Toaster />
          </div>
        </>
        // <>
        //   {currentView == 'dashboard' ? (
        //     <div>
        //       {/* <Header /> */}
        //       {/* <div className="mt-[58px]"> */}
        //       <div>
        //         {props.patientDetail}
        //         {props.children}
        //       </div>

        //       <div className="w-full flex max-w-[1488px] mx-auto items-center gap-4 px-6 pt-4">
        //         {props.patientConsent}
        //         {props.clinicianSafety}
        //       </div>

        //       {/* <div>{props.carePlan}</div> */}

        //       <div className="max-w-[1488px] flex gap-4 p-[24px] pt-4 mx-auto w-full">
        //         {/* left side content */}
        //         <div className="flex-1 max-w-[55%] flex gap-4 flex-col">
        //           {props.patientInformation}
        //           {props.taskOpen}
        //           {props.gaps}
        //           {props.admissionHistory}
        //         </div>
        //         {/* right side content */}
        //         <div className="flex-1 max-w-[45%] flex gap-4 flex-col">
        //           {/* put all right side content here */}
        //           {props.biometric}
        //           {props.nextScheduleVisit}
        //         </div>
        //       </div>
        //       <Toaster />
        //     </div>
        //   ) : currentView == 'care-plan' ? (
        //     <div className="flex flex-col max-h-screen !overflow-y-scroll scroll-smooth pb-6">
        //       {/* <Header /> */}
        //       {/* <div className="mt-[58px]"> */}
        //       <div>
        //         {props.patientDetail}
        //         {props.children}
        //       </div>

        //       <div className="px-6 w-full">
        //         <div className="max-w-[1440px] flex-1 flex gap-4 mx-auto w-full items-start">
        //           {/* left side content */}
        //           <div className="sticky flex-col top-6 flex-1 max-w-[25%] mt-6">
        //             <div className="flex gap-2 flex-col bg-white rounded-[8px] py-3 px-[10px]">
        //               <a
        //                 href="#patient-info"
        //                 className={cn([
        //                   'left-nav',
        //                   currentSection == 'patient-info' &&
        //                     'bg-surface-hover',
        //                 ])}
        //                 onClick={() => setCurrentSection('patient-info')}
        //               >
        //                 Patient information
        //               </a>
        //               <a
        //                 href="#biometric"
        //                 className={cn([
        //                   'left-nav',
        //                   currentSection == 'biometric' && 'bg-surface-hover',
        //                 ])}
        //                 onClick={() => setCurrentSection('biometric')}
        //               >
        //                 Biometrics
        //               </a>
        //               <a
        //                 href="#clinical-intervention"
        //                 className={cn([
        //                   'left-nav',
        //                   currentSection == 'clinical-intervention' &&
        //                     'bg-surface-hover',
        //                 ])}
        //                 onClick={() =>
        //                   setCurrentSection('clinical-intervention')
        //                 }
        //               >
        //                 Clinical interventions
        //               </a>
        //               <a
        //                 href="#pathway-goals"
        //                 className={cn([
        //                   'left-nav',
        //                   currentSection == 'pathway-goals' &&
        //                     'bg-surface-hover',
        //                 ])}
        //                 onClick={() => setCurrentSection('pathway-goals')}
        //               >
        //                 Goals
        //               </a>
        //               <a
        //                 href="#social-determinant"
        //                 className={cn([
        //                   'left-nav',
        //                   currentSection == 'social-determinant' &&
        //                     'bg-surface-hover',
        //                 ])}
        //                 onClick={() => setCurrentSection('social-determinant')}
        //               >
        //                 Social determinants
        //               </a>
        //               <a
        //                 href="#admission-history"
        //                 className={cn([
        //                   'left-nav',
        //                   currentSection == 'admission-history' &&
        //                     'bg-surface-hover',
        //                 ])}
        //                 onClick={() => setCurrentSection('admission-history')}
        //               >
        //                 Admission history
        //               </a>
        //               <a
        //                 href="#medication"
        //                 className={cn([
        //                   'left-nav',
        //                   currentSection == 'medication' && 'bg-surface-hover',
        //                 ])}
        //                 onClick={() => setCurrentSection('medication')}
        //               >
        //                 Medications
        //               </a>
        //               <a
        //                 href="#athenaOrders"
        //                 className={cn([
        //                   'left-nav',
        //                   currentSection == 'athenaOrders' &&
        //                     'bg-surface-hover',
        //                 ])}
        //                 onClick={() => setCurrentSection('athenaOrders')}
        //               >
        //                 Athena orders
        //               </a>
        //               <a
        //                 href="#complete-h-encounter"
        //                 className={cn([
        //                   'left-nav',
        //                   currentSection == 'complete-h-encounter' &&
        //                     'bg-surface-hover',
        //                 ])}
        //                 onClick={() =>
        //                   setCurrentSection('complete-h-encounter')
        //                 }
        //               >
        //                 Completed health encounters
        //               </a>
        //               <a
        //                 href="#next-visits"
        //                 className={cn([
        //                   'left-nav',
        //                   currentSection == 'next-visits' && 'bg-surface-hover',
        //                 ])}
        //                 onClick={() => setCurrentSection('next-visits')}
        //               >
        //                 Scheduled visits
        //               </a>
        //             </div>
        //             {props.carePlanApproval}
        //           </div>
        //           {/* right side content */}
        //           <div className="flex-1 max-w-[75%] flex flex-col">
        //             {/* put all right side content here */}
        //             <section id="patient-info" className="pt-6">
        //               {props.patientInformation}
        //             </section>
        //             <section id="biometric" className="pt-6">
        //               {props.biometric}
        //             </section>
        //             <section id="clinical-intervention" className="pt-6">
        //               {props.clinicalIntervention}
        //             </section>
        //             <section id="pathway-goals" className="pt-6">
        //               {props.pathwaygoals}
        //             </section>
        //             <section id="social-determinant" className="pt-6">
        //               {props.socialDeterminant}
        //             </section>
        //             <section id="admission-history" className="pt-6">
        //               {props.admissionHistory}
        //             </section>
        //             <section id="medication" className="pt-6">
        //               {props.medication}
        //             </section>
        //             <section id="athenaOrders" className="pt-6">
        //               {props.athenaOrders}
        //             </section>
        //             <section id="complete-h-encounter" className="pt-6">
        //               {props.completedHealthEncounters}
        //             </section>
        //             <section id="next-visits" className="pt-6">
        //               {props.nextScheduleVisit}
        //             </section>
        //           </div>
        //         </div>
        //       </div>
        //       <Toaster />
        //     </div>
        //   ) : currentView == 'visit-guide' ? (
        //     <div className="relative left-[calc((100vw-100%)/2)] !overflow-y-scroll flex flex-col max-h-screen pb-6">
        //       <div>
        //         {props.patientDetail}
        //         {props.children}
        //       </div>

        //       <div className="mx-6 mt-[2px]">{props.visitGuide}</div>
        //       <Toaster />
        //     </div>
        //   ) : currentView === 'labs-vitals' ? (
        //     <div className="flex flex-col max-h-screen !overflow-y-scroll scroll-smooth">
        //       <div>
        //         {props.patientDetail}
        //         {props.children}
        //       </div>
        //       <div className="mx-6 mt-[2px]">{props.labsVitals}</div>
        //       <Toaster />
        //     </div>
        //   ) : null}
        // </>
      )}
    </>
  )
}
