'use client'
import useFetch from '@/hooks/useFetch'
import { PatientContext } from '@/providers/patient-provider'
import { useContext, useEffect, useState } from 'react'
import ComponentError from '../error/component-error'
import { summaryText } from '@/libs/utils'
import { format } from 'date-fns'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { faEllipsis } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCalendar, faPenToSquare } from '@fortawesome/pro-regular-svg-icons'
import SummaryBox from './summary-edit-box'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'

function PatientDataSummary() {
  const { setPatientSummary, patientDetail } =
    useContext(PatientContext)
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const [mutatedSummaries, setMutatedSummaries] = useState<Summary[] | null>(
    null
  )
  const [open, setOpen] = useState<boolean>(false)
  // const { toast } = useToast()
  // const [isEdit, setIsEdit] = useState<boolean>(false)
  // const [summaryEditId, setSummaryEditId] = useState<string>('')
  // const [text, setText] = useState<string>('')
  // const [preText, setPreText] = useState<string>('')
  // const [isSaving, setIsSaving] = useState<boolean>(false)
  // const [ismodalSummaryEdit, setModalSummaryEdit] = useState<boolean>(false)
  const {
    data: summaries,
    refresh,
    isLoading,
    error,
  } = useFetch<Summary[]>(
    `/api/patient-summaries?patientId=${sfPatientId}`,
    'json',
    false
  )

  const summaryId2 = summaries ? summaries[0].summaryId : ''
  const {
    data: summariesData,
    refresh: refreshSummery,
    isLoading: isLoadingSummery,
    error: errorSummery,
  } = useFetch<SummaryHistoryData[]>(
    `/api/patient-summaries-edit?summaryId=${summaryId2}`,
    'json',
    false
  )

  useEffect(() => {
    if (summaryId2) {
      refreshSummery()
    }
  }, [summaryId2])

  // const setSummaryData = async (
  //   patientId: string,
  //   summaryId: string,
  //   summary: string
  // ) => {
  //   // setIsLoading(true)
  //   setIsSaving(true)
  //   try {
  //     const res = await fetch(`/api/patient-summaries`, {
  //       method: 'PUT',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify({
  //         patientId: patientId,
  //         summaryId: summaryId,
  //         summary: summary,
  //       }),
  //     })
  //     const postSummaryData = await res.json()
  //     if (res.ok) {
  //       toast({
  //         description: 'Your changes saved successfully.',
  //         variant: 'success',
  //         className: 'flex justify-start items-start p-4 space-x-2',
  //         duration: 3000,
  //       })
  //       setSummaryEditId('')
  //       setPreText(summary)
  //       setText(summary)
  //       refreshSummery()
  //       setMutatedSummaries((old) => {
  //         if (!old) return null
  //         const newSummaries = old.map((s) => {
  //           if (s.summaryId === summaryId) {
  //             return { ...s, summary: summary }
  //           }
  //           return s
  //         })
  //         return newSummaries
  //       })
  //     }
  //     if (!res.ok) {
  //       toast({
  //         description: 'Something went wrong. Changes are not saved.',
  //         variant: 'destructive',
  //         className: 'flex justify-start items-start p-4 space-x-2',
  //         duration: 3000,
  //       })
  //       return Promise.reject(postSummaryData)
  //     }
  //     setIsSaving(false)

  //     return postSummaryData
  //   } catch (e: unknown) {
  //     setIsSaving(false)
  //     setText(preText)
  //     if (e instanceof TypeError) return Promise.reject(e.message)
  //     else return Promise.reject('Unknown Error')
  //   }
  // }

  useEffect(() => {
    if (sfPatientId) {
      refresh()
    }
  }, [sfPatientId])

  useEffect(() => {
    if (summaries) {
      // setText(summaries[0].summary || '')
      // setPreText(summaries[0].summary || '')
      setMutatedSummaries(summaries)
      setPatientSummary(summaries[0].summary || '')
    }
  }, [summaries])

  // useEffect(() => {
  //   if (!summaryEditId) setIsEdit(false)
  // }, [summaryEditId])

  if (isLoading) {
    return (
      <div
        data-testid={'patient-data-loading'}
        className="h-[200px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"
      ></div>
    )
  }

  if (error && error.error.code == 500)
    return <ComponentError onRefresh={refresh} />

  const mainSummaryBox = (summary: Summary) => {
    return (
      <>
        {/* {!isEdit && ( */}
        <div className="flex mb-3 items-center  text-neutral-secondary text-[11px]">
          <FontAwesomeIcon icon={faPenToSquare} className="w-[12px] h-[12px]" />
          <div className="mx-1 text-neutral-secondary  text-[11px] mt-[1px]">
            {summary.editor || 'Monogram Health'}
          </div>
          <div className="flex items-center pl-2 text-neutral-secondary">
            <FontAwesomeIcon icon={faCalendar} className="w-[10px] h-[11px]" />
            <span className="mx-1 mt-[1px] text-[11px] text-neutral-secondary">
              {format(new Date(summary.date), 'MM/dd/yy')}
            </span>
          </div>
        </div>
        {/* )} */}

        {/* {!isEdit ? (
          <div
            className={cn([
              'w-[100%] text-dark-green rounded-md text-base font-normal  leading-7 scroll-textarea outline-none resize-none',
            ])}
            style={{ whiteSpace: 'pre-line' }}
          >
            {summaryText(text || '')}
          </div>
        ) : ( */}
        {/* <textarea
            readOnly={!isEdit || isSaving}
            key={`summary${isEdit}`}
            value={summaryText(text || '')}
            onChange={(event) => setText(event.target.value)}
            autoFocus
            className={cn([
              'w-[100%] text-dark-green rounded-md text-base font-normal min-h-[170px]  leading-7 scroll-textarea outline-none resize-none',
              (isEdit || isSaving) && 'bg-site-background p-4',
            ])}
          > */}
        <div className="w-[100%] rounded-md text-neutral-dark  text-[14px] font-normal leading-[22.5px] min-h-[120px]  scroll-textarea outline-none resize-none">
          {summaryText(summary.summary || '')}
        </div>

        {/* </textarea> */}
        {/* // )} */}
      </>
    )
  }

  const viewAll = () => {
    return (
      <DrawerTrigger asChild>
        <span className="text-[14px] pt-[3px]"> View all summaries</span>
      </DrawerTrigger>
    )
  }
  return (
    <div
      data-testid={'patient-data-summary'}
      className="text-base font-thin w-full p-[24px] text-dark-green"
    >
      {mutatedSummaries && mutatedSummaries.length > 0 ? (
        <div className="w-full h-full pb-2 rounded">
          {mainSummaryBox(mutatedSummaries[0])}{' '}
        </div>
      ) : (
        <span className="text-meduim-warm-grey">
          {patientDetail?.enrollmentStatus === 'Enrolled'
            ? 'No clinical summary available for this enrolled patient.'
            : 'No summary found. Patients not in an enrolled status may not have a generated clinical summary.'}
        </span>
      )}
      {summaries && summaries.length > 0 && (
        <div className="flex items-center gap-2">
          <Drawer
            direction="right"
            modal
            open={open}
            onOpenChange={(isOpen) => {
              // if (ismodalSummaryEdit || isSaving) {
              //   return
              // }
              setOpen(isOpen)
            }}
          >
            {/* <Button
              className={cn([
                'max-w-max py-1 hover:none rounded-[8px] px-[12px] min-w-[1px] h-[32px]  min-h-[32px] pt-[6px]',
                isEdit ? 'button--secondary' : 'button--outline2',
              ])}
              disabled={isSaving}
              onClick={() => {
                if (!isEdit) setIsEdit(!isEdit)
                if (summaryEditId) {
                  setSummaryData(summaries[0].fhirId, summaryEditId, text)
                } else {
                  setSummaryEditId(summaries[0].summaryId)
                }
              }}
            >
              {isEdit ? (isSaving ? 'Saving...' : 'Save') : 'Edit'}
            </Button> */}
            {/* {isEdit ? (
              <Button
                onClick={() => {
                  setIsEdit(!isEdit)
                  setText(preText)
                  setSummaryEditId('')
                }}
                className="max-w-max
                           button--outline2 opacity-100 text-dark-grey hover:none transition-opacity duration-300 custom-animate rounded-[8px] px-[12px] min-w-[1px] h-[32px]  min-h-[32px] py-1 pt-[6px]"
               >
                Discard
              </Button>
            ) : ( */}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={'outline'}
                  leftIcon={faEllipsis}
                  className="self-center rounded-[8px] p-[7px] w-[32px] max-w-[32px] min-h-max"
                ></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem className="text-dark-green  rounded-[8px] px-[12px]">
                  <span>{viewAll()}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {/* )} */}
            <DrawerContent className="w-[700px]  h-full right-0 left-auto rounded-none ">
              <div className="px-5 pt-4 overflow-auto h-full w-full">
                <DrawerHeader className="p-0 bg-white ">
                  <DrawerTitle className="pb-4">
                    <div className="flex justify-between item-center">
                      <span>Clinical Summaries</span>{' '}
                      <span>
                        {' '}
                        {/* <FontAwesomeIcon
                          icon={faClose}
                          className="w-[14px] h-[14px] cursor-pointer"
                          onClick={() => {
                            // if (ismodalSummaryEdit) {
                            //   window.alert(
                            //     'You have some unsaved changes. Please save or discard before closing.'
                            //   )
                            // } else {
                            setOpen(false)
                            // }
                          }}
                        /> */}
                      </span>
                    </div>
                  </DrawerTitle>
                </DrawerHeader>
                <div className="overflow-auto max-h-[90vh] scroll-textarea">
                  {isLoadingSummery ? (
                    <div>
                      <div
                        data-testid={'patient-data-loading'}
                        className="animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full h-[205px] mb-4 rounded-md"
                      ></div>
                      <div
                        data-testid={'patient-data-loading'}
                        className="animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full h-[205px] mb-4 rounded-md"
                      ></div>
                      <div
                        data-testid={'patient-data-loading'}
                        className="animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full h-[205px] mb-4 rounded-md"
                      ></div>
                    </div>
                  ) : (
                    summariesData?.map((summary, id) => {
                      return (
                        <div
                          key={id}
                          className="w-full mb-4 border border-solid border-light-slate p-[24px] rounded"
                        >
                          <SummaryBox
                            summary={summary}
                            // isSaving={isSaving}
                            // setSummaryData={setSummaryData}
                            // latestIndex={id}
                            // fhirId={summaries[0].fhirId}
                            // setModalSummaryEdit={setModalSummaryEdit}
                          />
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      )}
    </div>
  )
}

export default PatientDataSummary

