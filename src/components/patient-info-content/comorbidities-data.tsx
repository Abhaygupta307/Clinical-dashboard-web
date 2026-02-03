import useFetch from '@/hooks/useFetch'
import { RootState } from '@/redux/store'
import { useSelector } from 'react-redux'
import ComponentError from '../error/component-error'
// @monogram/ui import removed
import { cn } from '@/libs/utils'
function ComorbiditiesContent() {
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const { data, isLoading, error, refresh } = useFetch<string[]>(
    `/api/comorbidities?patientId=${sfPatientId}`,
    'json'
  )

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

  return (
    <div className="w-full p-4 ">
      <div className="border border-border-secondary rounded-lg overflow-hidden">
        <Table className=" text-base font-normal cursor-default min-w-[450px] w-full">
          <TableBody>
            {data?.length === 0 ? (
              <TableRow className="h-10">
                <TableCell className="px-2 w-[214px] py-2 whitespace-nowrap text-md  text-neutral-dark bg-site-neutral font-[500]">
                  Medical Conditions
                </TableCell>
                <TableCell className="px-2 py-2 whitespace-nowrap  text-medium-warm-grey">
                  No Data
                </TableCell>
              </TableRow>
            ) : (
              <>
                <TableRow className="divide-light-slate hover:bg-tranparent text-dark-green">
                  <TableCell
                    rowSpan={data?.length}
                    className={cn(
                      'p-[8px] text-neutral-dark align-top w-[35%] bg-white font-[500] ',
                      'bg-site-neutral'
                    )}
                  >
                    Medical Conditions
                  </TableCell>
                  <TableCell className="p-[8px] h-[36px] w-[50%] ">
                    {data?.[0]}
                  </TableCell>
                </TableRow>
                {data?.slice(1)?.map((item, idx) => (
                  <TableRow
                    className="divide-light-slate hover:bg-tranparent text-dark-green "
                    key={idx}
                  >
                    <TableCell className="p-[8px] h-[36px] w-[50%]">
                      {item}
                    </TableCell>
                  </TableRow>
                ))}
              </>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export default ComorbiditiesContent

