'use client'

import useFetch from '@/hooks/useFetch'
import { useUrls } from '@/hooks/useUrls'
import { RootState } from '@/redux/store'
import { User } from '@/types/data'
// import { faArrowUpRightFromSquare } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import ComponentError from '../error/component-error'
// @monogram/ui import removed
import { cn } from '@/libs/utils'
interface PatientColumn {
  id?: string
  name: string
  data: any
  link: string
  variantType: string
}

function PatientDataContent() {
  const { sfUrl } = useUrls()
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const [patientInfoData, setPatientInfoData] = useState<PatientColumn[]>([])
  const {
    data: patientData,
    isLoading: isLoadingPatientData,
    error: errorPatientData,
    refresh: refreshPatientData,
  } = useFetch<User>('/api/patient-information')

  useEffect(() => {
    if (patientData) {
      const patientDataColumn = [
        {
          name: 'CKD Stage',
          data: patientData?.ckdStage,
          link: '',
          variantType: '',
        },
        {
          name: 'Enrollment Status',
          data: patientData?.enrollmentStatus,
          link: '',
          variantType: 'success',
        },
        {
          name: 'Primary Language',
          data: patientData?.primaryLanguage,
          link: '',
          variantType: '',
        },
        {
          name: 'Interpreter Needed',
          data: patientData?.isInterpreterNeeded ? 'Yes' : 'No',
          link: '',
          variantType: patientData?.isInterpreterNeeded ? 'danger' : 'info',
        },
        {
          name: 'Allergies',
          data: patientData?.hasAllergies ? 'Yes' : 'No',
          link: 'abc',
          variantType: patientData?.hasAllergies ? 'danger' : 'info',
        },
      ]
      setPatientInfoData(patientDataColumn)
    }
  }, [patientData])

  if (isLoadingPatientData) {
    return (
      <div
        data-testid={'patient-data-loading'}
        className="h-[200px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"
      ></div>
    )
  }
  if (errorPatientData) return <ComponentError onRefresh={refreshPatientData} />
  if (!patientData) return null
  return (
    <div data-testid={'patient-info-summary'} className="w-full p-4 ">
      <div className="border rounded-[4px] overflow-hidden">
        <Table
          className="text-base font-normal cursor-default min-w-[450px] w-full"
          data-testid={'patient-data'}
        >
          <TableBody>
            {patientInfoData.map((item, index) => {
              return (
                <TableRow
                  key={index}
                  className={cn(
                    'divide-light-slate hover:bg-tranparent text-dark-green'
                  )}
                >
                  <TableHead
                    className={cn(
                      'p-[8px] text-neutral-dark w-[35%] bg-white border-0',
                      'bg-site-neutral'
                    )}
                  >
                    {item.name}
                  </TableHead>
                  <TableCell className="p-[8px] h-[36px] w-[35%]">
                    <div className="flex items-center gap-2">
                      {item.data && item.variantType ? (
                        <Chip variant={item.variantType as 'default'}>
                          {item.data}
                        </Chip>
                      ) : item.data ? (
                        <span className={`p-[8px] py-[4px] rounded-[4px]`}>
                          {item.data}
                        </span>
                      ) : null}
                      {item.name === 'Allergies' && (
                        <ButtonLink
                          target="_blank"
                          href={sfUrl.allergies(sfPatientId!)}
                          variant="link"
                          className="h-auto"
                        >
                          <FontAwesomeIcon
                            icon={faArrowUpRightFromSquare}
                            className="w-3 h-3"
                          />
                          View Assessment
                        </ButtonLink>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export default PatientDataContent

