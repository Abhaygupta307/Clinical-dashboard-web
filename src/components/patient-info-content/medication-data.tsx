'use client'
import useFetch from '@/hooks/useFetch'
import { useUrls } from '@/hooks/useUrls'
import { RootState } from '@/redux/store'
import { ICMRDocument } from '@/types/data'
// import { faArrowUpRightFromSquare } from '@fortawesome/pro-light-svg-icons'
// import { faRefresh } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed
import { useSelector } from 'react-redux'
// @monogram/ui import removed
import { cn } from '@/libs/utils'
function MedicationDataContent() {
  const id = useSelector((state: RootState) => state.patient.id)
  const { sfUrl } = useUrls()
  const {
    data: cmrData,
    isLoading: isLoadingCmr,
    error: errorCmr,
    refresh: refreshCmr,
  } = useFetch<ICMRDocument[]>(`/api/cmr-document?patientId=${id}`)

  const patientMedicationData = [
    {
      id: 'cmr-section-row',
      name: 'Medication CMR Document',
      data: null,
      link: '',
      variantType: '',
    },
  ]

  const renderCMR = () => {
    if (errorCmr) {
      return (
        <span className="text-dark-green font-normal flex gap-2 items-center">
          Something wrong{' '}
          <button onClick={() => refreshCmr()} className="cursor-pointer">
            <FontAwesomeIcon icon={faRefresh} />
          </button>
        </span>
      )
    }
    if (isLoadingCmr) {
      return (
        <div
          data-testid={'cmr-data-loading'}
          className="h-[20px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-[290px]"
        ></div>
      )
    }
    if (cmrData && cmrData.length > 0) {
      return (
        <ButtonLink
          target="_blank"
          href={sfUrl.cmrDocument(cmrData[0].id, id || '')}
          variant="link"
          className="h-auto"
        >
          <FontAwesomeIcon
            icon={faArrowUpRightFromSquare}
            className="w-3 h-3"
          />
          View CMR Document
        </ButtonLink>
      )
    } else {
      return (
        <span className="text-dark-green font-normal flex gap-2">
          Medication CMR document is not available
        </span>
      )
    }
  }

  return (
    <div data-testid={'patient-info-summary'} className="w-full p-4 ">
      <div className="border rounded-[4px] overflow-hidden">
        <Table
          className="text-base font-normal cursor-default min-w-[450px] w-full"
          data-testid={'patient-data'}
        >
          <TableBody>
            {patientMedicationData.map((item, index) => {
              return (
                <TableRow
                  key={index}
                  className={cn(
                    'divide-light-slate hover:bg-tranparent text-dark-green'
                  )}
                >
                  <TableCell className="p-[8px] text-neutral-dark w-[35%] bg-white border-0 bg-site-neutral font-semibold">
                    {item.name}
                  </TableCell>
                  <TableCell className="p-[8px] h-[36px] w-[35%]">
                    <div className="flex items-center gap-2">
                      {item.id && item.id == 'cmr-section-row' && renderCMR()}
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

export default MedicationDataContent

