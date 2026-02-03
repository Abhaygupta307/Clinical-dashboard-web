'use client'
import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { summaryText, cn } from '@/libs/utils'
import { SummaryHistoryData } from '@/types/data'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faPenToSquare } from '@fortawesome/pro-light-svg-icons'
// import { faCalendar } from '@fortawesome/pro-regular-svg-icons'

const SummaryBox = ({
  summary, // setSummaryData,
} // latestIndex,
// isSaving,
// fhirId,
// setModalSummaryEdit,
: {
  summary: SummaryHistoryData
  // setSummaryData: (id: string, kid: string, cid: string) => Promise<void>
  // isSaving: boolean
  // latestIndex: number
  // fhirId: string
  // setModalSummaryEdit: (value: boolean) => void
}) => {
  const [summaryBoxText, setSummaryBoxText] = useState<string>(
    summary?.summary || ''
  )
  const [summaryBoxprevText, setSummaryBoxprevText] = useState<string>(
    summary?.summary || ''
  )
  const [isExpanded, setIsExpanded] = useState(false)
  // const [summaryEdit, setSummaryEdit] = useState(false)
  // const saveAndEditSummaryBox = () => {
  //   if (summaryEdit) {
  //     setSummaryData(fhirId, summary.id, summaryBoxText)
  //       .then((res) => {
  //         setSummaryBoxText(summaryBoxText)
  //         setSummaryBoxprevText(summaryBoxText)
  //         setSummaryEdit(false)
  //         setModalSummaryEdit(false)
  //         setIsExpanded((prev) => !prev)
  //       })
  //       .catch((err) => {})
  //   } else {
  //     setSummaryEdit(true)
  //     setIsExpanded(true)
  //     setModalSummaryEdit(true)
  //   }
  // }
  const wordLimit = 330
  useEffect(() => {
    if (!isExpanded) {
      let update = summaryBoxText
      setSummaryBoxText(update)
    } else {
      setSummaryBoxText(summaryBoxprevText || '')
    }
  }, [isExpanded])

  return (
    <div>
      {/* {!summaryEdit && ( */}
      <div className="flex mb-3 items-center text-neutral-secondary text-[11px] ">
        <FontAwesomeIcon icon={faPenToSquare} className="w-[12px] h-[12px]" />
        <div className="mx-1 text-neutral-secondary  text-[11px] mt-[1px]">
          {summary.description || 'Monogram Health'}
        </div>
        <div className="flex items-center pl-2 text-neutral-secondary">
          <FontAwesomeIcon icon={faCalendar} className="w-[10px] h-[11px]" />
          <span className="mx-1 text-[11px] mt-[1px] text-neutral-secondary">
            {format(new Date(summary.lastUpdated), 'MM/dd/yy')}
          </span>
        </div>
      </div>
      {/* )} */}

      <div className=" text-neutral-dark  text-[14px] font-normal leading-[22.5px]">
        {/* {!summaryEdit ? ( */}
        <div
          className={cn([
            'w-[100%] rounded-md  text-neutral-dark  text-[14px] font-normal leading-[22.5px]',
            isExpanded ? '' : 'line-clamp-3',
            'leading-7 outline-none resize-none',
          ])}
        >
          {summaryText(summaryBoxText || '')}
        </div>
        {/* ) : (
          <textarea
            key={`summary${summaryEdit}`}
            autoFocus
            value={summaryText(summaryBoxText || '')}
            onChange={(event) => setSummaryBoxText(event.target.value)}
            className={cn([
              'w-[100%] rounded-md text-dark-green text-base font-normal h-dvh min-h-[170px] leading-7 outline-none resize-none',
              summaryEdit && 'bg-site-background p-4',
            ])}
          ></textarea>
        )} */}

        {summaryBoxprevText &&
          summaryBoxprevText?.split('').length > wordLimit && (
            <span
              // className={cn([
              //   `${
              //     summaryEdit ? 'hidden' : 'block'
              //   } font-bold cursor-pointer text-dark-green mt-2`,
              // ])}
              className="font-bold cursor-pointer text-dark-green mt-2"
              onClick={() => setIsExpanded((prev) => !prev)}
            >
              {isExpanded ? 'See less' : 'See more'}
            </span>
          )}
        {/* {latestIndex == 0 && (
          <>
            <Button
              className={cn([
                'mt-[20px] max-w-max py-1 hover:none rounded-[8px] px-[12px] min-w-[1px] h-[32px]  min-h-[32px] pt-[6px]',
                summaryEdit ? 'button--secondary' : 'button--outline2',
              ])}
              onClick={() => saveAndEditSummaryBox()}
              disabled={isSaving}
            >
              {summaryEdit ? (isSaving ? 'Saving...' : 'Save') : 'Edit'}
            </Button>
            {summaryEdit && (
              <Button
                onClick={() => {
                  setSummaryBoxText(summaryBoxprevText)
                  setSummaryEdit(false)
                  setModalSummaryEdit(false)
                }}
                className="max-w-max
               button--outline2 opacity-100 ml-2 text-dark-grey hover:none transition-opacity duration-300 custom-animate rounded-[8px] px-[12px] min-w-[1px] h-[32px]  min-h-[32px] py-1 pt-[6px]"
              >
                Discard
              </Button>
            )}
          </>
        )} */}
      </div>
      <div></div>
    </div>
  )
}

export default SummaryBox

