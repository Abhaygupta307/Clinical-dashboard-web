'use client'
// import Header from '@/components/layouts/header'
import Error from '@/components/error'
import { PatientContext } from '@/providers/patient-provider'

import { useSearchParams } from 'next/navigation'
import { useContext, useEffect, useState } from 'react'
// import '../globals.scss'

export default function TestLayout({
  ...props
}: {
  // children: React.ReactNode
  // patientDetail: React.ReactNode
  // patientInformation: React.ReactNode
  // admissionHistory: React.ReactNode
  // taskOpen: React.ReactNode
  // gaps: React.ReactNode
  // nextScheduleVisit: React.ReactNode
  // biometric: React.ReactNode
  // patientConsent: React.ReactNode
  // pathwaygoals: React.ReactNode
  // // carePlan: React.ReactNode
  // medication: React.ReactNode
  // clinicalIntervention: React.ReactNode
  // carePlanApproval: React.ReactNode
  // socialDeterminant: React.ReactNode
  // completedHealthEncounters: React.ReactNode
  // visitGuide: React.ReactNode
  // athenaOrders: React.ReactNode
}) {
  return (
    <html>
      <body>test</body>
    </html>
  )
  // const searchParams = useSearchParams()
  // const { currentView, encounterId, patientFetchError } =
  //   useContext(PatientContext)
  // const [currentSection, setCurrentSection] = useState('patient-info')
  // useEffect(() => {
  //   if (currentView == 'visit-guide') {
  //     if (searchParams.get('sfvisit')) return
  //     if (!encounterId || !searchParams.get('fromathena')) {
  //       const url = new URL(window.location.href)
  //       url.searchParams.set('view', 'dashboard')
  //       window.location.href = url.toString()
  //     }
  //   }
  // }, [currentView, encounterId])
  // return (
  //   <html lang="en">
  //     {patientFetchError ? (
  //       <body className="mt-[82px]">
  //         <Error error={patientFetchError} />
  //       </body>
  //     ) : (
  //       <>
  //         <body>
  //           {/* <Header /> */}
  //           {/* <div className="mt-[58px]"> */}
  //           <div>
  //             {/* {props.patientDetail} */}
  //             {/* {props.children} */}
  //           </div>

  //           <div>{/* <div> {props.patientConsent}</div> */}</div>

  //           {/* <div>{props.carePlan}</div> */}

  //           <div className="max-w-[1488px] flex gap-4 p-[24px] mx-auto w-full">
  //             {/* left side content */}
  //             <div className="flex-1 max-w-[55%] flex gap-4 flex-col">
  //               {/* {props.patientInformation} */}
  //               {/* {props.taskOpen} */}
  //               {/* {props.gaps} */}
  //               {/* {props.admissionHistory} */}
  //             </div>
  //             {/* right side content */}
  //             <div className="flex-1 max-w-[45%] flex gap-4 flex-col">
  //               {/* put all right side content here */}
  //               {/* {props.biometric} */}
  //               {/* {props.nextScheduleVisit} */}
  //             </div>
  //           </div>
  //           <Toaster />
  //         </body>
  //       </>
  //     )}
  //   </html>
  // )
}
