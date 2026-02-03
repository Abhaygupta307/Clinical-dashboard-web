// @monogram/ui import removed
import { useImportHPI } from './context'
import { buildAnalytes } from './utils'
import { useMemo } from 'react'
import { format, parse } from 'date-fns'

const SelectedLabs = () => {
  const importHPI = useImportHPI()

  const analytes = useMemo(() => {
    return buildAnalytes(importHPI.selectedLabRecords)
  }, [importHPI.selectedLabRecords])

  if (!analytes || analytes.length === 0) {
    return null
  }

  return (
    <div className="py-4">
      <p className="text-dark-green font-semibold mb-4">Labs</p>
      <div className="space-y-4">
        {analytes.map((item) => (
          <div className="flex flex-wrap items-center" key={item.name}>
            <p className="text-dark-green">{item.name}</p>
            <div className="flex flex-wrap gap-2 items-center">
              {item.values?.map((v: any) => (
                <Chip variant="info" key={`${item.name}-${v.date}`}>
                  {v.date}: {v.value}
                </Chip>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const SelectedVitals = () => {
  const importHPI = useImportHPI()

  const analytes = useMemo(() => {
    return buildAnalytes(importHPI.selectedVitalRecords)
  }, [importHPI.selectedVitalRecords])

  if (!analytes || analytes.length === 0) {
    return null
  }

  return (
    <div className="py-4">
      <p className="text-dark-green font-semibold mb-4">Vitals</p>
      <div className="space-y-4">
        {analytes.map((item) => (
          <div className="flex flex-wrap items-center" key={item.name}>
            <p className="text-dark-green">{item.name}</p>
            <div className="flex flex-wrap gap-2 items-center">
              {item.values?.map((v: any) => (
                <Chip variant="info" key={`${item.name}-${v.date}`}>
                  {v.date}: {v.value}
                </Chip>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export const SelectedRecords = ({}) => {
  return (
    <div>
      <SelectedLabs />
      <SelectedVitals />
    </div>
  )
}

