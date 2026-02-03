import useFetch from '@/hooks/useFetch'
import { getLatestFiveEntries, parseTrendData } from '@/libs/utils'
import {
  BiometricLabsData,
  BiometricVitals,
  ITrendData,
  VitalsBiometricData,
} from '@/types/data'
// import {
//   Card,
//   CardContent,
//   GeneralDataTable,
//   HintComponent,
// } from '@monogram/ui'
import { Card , CardContent } from '../ui/card'
// import { HoverCard } from '../ui/hover-card'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import ComponentError from '../error/component-error'
import {
  bpColumns,
  egfrColumns,
  generalColumn,
  weightColumns,
} from './trend-column'
import {
  BPTrendGraph,
  EgfrTrendGraph,
  GeneralTrendGraph,
  WeightTrendGraph,
} from './trend-graph'
import { HoverCard } from '../ui/hover-card'

export interface IBiometricTrend {
  clinicalSelection: BiometricVitals
}

function BiometricTrend({
  clinicalSelection,
}: {
  clinicalSelection: any
  labsData: BiometricLabsData[]
  vitalsData: VitalsBiometricData[]
}) {
  const trendContainerRef = useRef<HTMLDivElement>(null)
  const [trendWidth, setTrendWidth] = useState(542)
  const { data, isLoading, error, refresh } = useFetch<ITrendData[]>(
    `/api/biometric-trends?clinicalSelection=${clinicalSelection}`,
    'json',
    false
  )
  const filteredData: ITrendData[] = getLatestFiveEntries(data ?? [])
  const modifiedData = filteredData.map((obj, index) => {
    if (index < filteredData.length - 1) {
      const currentValue = parseFloat(obj.value)
      const nextValue = parseFloat(filteredData[index + 1].value)
      const diff = currentValue - nextValue
      return { ...obj, weightDifference: diff }
    } else {
      return { ...obj, weightDifference: null }
    }
  })

  const weightDataList =
    modifiedData.length > 5 ? modifiedData.slice(1, 6) : modifiedData

  const onResize = () => {
    if (trendContainerRef.current)
      setTrendWidth(trendContainerRef.current?.offsetWidth)
  }

  useLayoutEffect(() => {
    window.addEventListener('resize', onResize)
    onResize()
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    refresh()
  }, [clinicalSelection])

  const renderGraph = () => {
    if (clinicalSelection == 'BP__c') {
      return (
        <BPTrendGraph width={trendWidth} data={parseTrendData(filteredData)} />
      )
    } else if (clinicalSelection == 'eGFR__c') {
      return (
        <EgfrTrendGraph
          width={trendWidth}
          data={parseTrendData(filteredData)}
        />
      )
    } else if (clinicalSelection == 'Weight__c') {
      return (
        <WeightTrendGraph
          width={trendWidth}
          data={parseTrendData(weightDataList)}
        />
      )
    } else {
      return (
        <GeneralTrendGraph
          width={trendWidth}
          data={parseTrendData(filteredData)}
          clinicalSelection={clinicalSelection}
        />
      )
    }
  }

  const getColumn = () => {
    if (clinicalSelection == 'BP__c') {
      return bpColumns
    } else if (clinicalSelection == 'eGFR__c') {
      return egfrColumns
    } else if (clinicalSelection == 'Weight__c') {
      return weightColumns
    } else {
      return generalColumn(clinicalSelection)
    }
  }

  if (isLoading)
    return (
      <div className="flex flex-col gap-4 text-dark-green">
        <div className="h-[300px] rounded-sm animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
        <div className="h-[300px] rounded-sm animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
      </div>
    )

  if (error) return <ComponentError onRefresh={refresh} />

  return (
    <div className="flex flex-col gap-4 text-dark-green">
      <Card>
        <CardContent
          ref={trendContainerRef}
          className="p-0 m-0 pb-0 pt-5 pr-2 relative"
        >
          {renderGraph()}
        </CardContent>
      </Card>

      <GeneralDataTable
        columns={getColumn()}
        isLoadingData={isLoading}
        loadingType="skeleton"
        data={clinicalSelection === 'Weight__c' ? weightDataList : filteredData}
        manualSorting={false}
        defaultSort={[{ id: 'date', desc: true }]}
        className="max-h-[500px] hideScrollbar"
      />

      <HoverCard
        title="Records that don’t have colour codings are manually added data"
        className="gap-1"
      />
    </div>
  )
}

export default BiometricTrend

