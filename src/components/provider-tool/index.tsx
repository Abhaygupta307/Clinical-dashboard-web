'use client'

import useFetch from '@/hooks/useFetch'
import { cn, toPascalCase } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
// import {
//   faCircleExclamation,
//   faDownload,
//   faEllipsis,
//   faFax,
//   // faFilter,
//   faPhoneVolume,
// } from '@fortawesome/pro-regular-svg-icons'
// import { faLocationArrow } from '@fortawesome/pro-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
// CardBanner and Spinner removed
import { useVirtualizer } from '@tanstack/react-virtual'
import { lazy, useContext, useEffect, useRef, useState } from 'react'
import { RootState } from '@/redux/store'
import { useSelector } from 'react-redux'
import CardBanner from '../ui/card-banner'
// const RATING_FILTER_OPTIONS = [
//   { id: '', name: 'All' },
//   { id: '4', name: '4 stars or above' },
//   { id: '3', name: '3 stars or above' },
// ]

const DrawerContent = lazy(() =>
  import('@/components/ui/drawer').then((module) => ({ default: module.DrawerContent }))
)
const DrawerHeader = lazy(() =>
  import('@/components/ui/drawer').then((module) => ({ default: module.DrawerHeader }))
)
const DrawerTitle = lazy(() =>
  import('@/components/ui/drawer').then((module) => ({ default: module.DrawerTitle }))
)
// FilterPillAsync removed - not in RadixUI

export const ProviderTool = () => {
  const [clientMapping, setClientMapping] = useState<string>('')
  const [ratingFilter, setRatingFilter] = useState<any>()
  const [search, setSearch] = useState<string>('')
  const searchRef = useRef<any>(null)
  const [searchClick, setSearchClick] = useState(false)
  const [selectedProviderType, setSelectedProviderType] = useState<any>()
  const [selectedClientType, setSelectedClientType] = useState<any>()
  const [isDownloadLoading, setIsDownloadLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(true)

  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const patientDetail = useSelector((state: RootState) => state.patient.data)

  const { isLoading, data, error, refresh } = useFetch<any[]>(
    `/api/preferred-providers`,
    'json',
    false
  )

  useEffect(() => {
    if (patientDetail) {
      getMapping()
    }
  }, [patientDetail])

  useEffect(() => {
    if (
      search ||
      (sfPatientId &&
        selectedClientType?.length &&
        selectedProviderType?.length)
    ) {
      refresh({
        patientId: sfPatientId,
        client: encodeURI(selectedClientType?.[0]?.id || ''),
        speciality: selectedProviderType?.[0]?.id || '',
        search,
      })
    }
  }, [selectedProviderType, selectedClientType, sfPatientId, searchClick])

  const clickSearch = () => {
    setSearchClick(!searchClick)
  }

  const getMapping = async () => {
    const res = await fetch(
      `/api/preferred-provider-mapping?customerName=${encodeURIComponent(
        patientDetail?.customer ?? ''
      )}`
    )
    if (res.ok) {
      var mapdata = await res.text()
      mapdata = mapdata.replaceAll('"', '').replaceAll('\\', '')
      setClientMapping(mapdata)
      setSelectedClientType([{ id: mapdata, name: mapdata }])
    }
  }

  const downloadCsv = () => {
    if (
      !sfPatientId ||
      !selectedClientType?.length ||
      !selectedProviderType?.length
    ) {
      return
    }
    setIsDownloadLoading(true)
    const url = new URL(`/api/preferred-providers`, window.location.origin)
    const params: { [name: string]: string } = {
      patientId: sfPatientId,
      client: encodeURI(selectedClientType?.[0]?.id || ''),
      speciality: selectedProviderType?.[0]?.id || '',
      search,
      download: `preferred-providers.csv`,
    }

    Object.keys(params).forEach((key) =>
      url.searchParams.append(key, params[key])
    )

    const res = fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'text/csv',
      },
    })

    res
      .then((response) => {
        response.blob().then((blob) => {
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `preferred-providers-${new Date().toISOString()}.csv`
          a.click()
        })
      })
      .finally(() => {
        setIsDownloadLoading(false)
      })
  }

  const filteredData =
    data?.filter((d) => {
      if (!selectedProviderType?.length) {
        return true
      }
      return d.specialty === selectedProviderType?.[0]?.id
    }) || []

  const skeletonLoader = (length: number) => {
    return (
      <>
        {new Array(length).fill(0).map((_, index) => (
          <li
            key={index}
            className="flex justify-between first:border-t-0 last:border-b items-start py-4 px-4"
          >
            <div className="flex gap-2 justify-start">
              <div className="flex flex-col gap-1 justify-start">
                <div className="w-48 h-4 animate-pulse bg-light-warm-grey dark:bg-gray-700"></div>
                <div className="w-40 h-4 animate-pulse bg-light-warm-grey dark:bg-gray-700"></div>

                <div className="w-36 h-4 animate-pulse bg-light-warm-grey dark:bg-gray-700"></div>
                <div className="w-96 mt-4 h-4 animate-pulse bg-light-warm-grey dark:bg-gray-700"></div>
              </div>
            </div>
            <div className="w-[78px] h-[64px] animate-pulse bg-light-warm-grey dark:bg-gray-700 rounded-[4px]"></div>
          </li>
        ))}
      </>
    )
  }
  return (
    <>
      <DrawerContent className="max-h-full overflow-hidden">
        <DrawerHeader>
          <DrawerTitle>Monogram Provider Tool</DrawerTitle>
        </DrawerHeader>
        <div className="flex flex-col gap-[8px] h-[calc(100vh-41px)]">
          <div className="flex flex-col gap-4 p-4 pb-0">
            <div className="flex flex-col w-full border-b border-border-secondary">
              <div className="flex gap-1 items-center w-full py-2">
                {/* <FilterPillAsync
                  placeholder="Select provider type"
                  apiUrl="/api/provider-types"
                  pillType="filter"
                  labelClassName="truncate"
                  pillClassName="max-w-[350px] min-w-[300px]"
                  label={
                    !selectedProviderType?.[0]?.id
                      ? 'Select provider type'
                      : `Filter by ${selectedProviderType?.[0]?.id}`
                  }
                  containerClassName="w-fit"
                  onChange={(item) => {
                    item[0].id === ''
                      ? setSelectedProviderType([])
                      : setSelectedProviderType(item)
                  }}
                  value={selectedProviderType}
                  showLabelWithValues
                  pillVariant="secondary"
                /> */}

                {/* <FilterPillAsync
                  placeholder="Select client type"
                  apiUrl="/api/client-types"
                  pillType="filter"
                  pillClassName="max-w-[200px]"
                  labelClassName="truncate"
                  label={
                    !selectedClientType?.[0]?.id
                      ? 'Select client type'
                      : `Filter by ${selectedClientType?.[0]?.id}`
                  }
                  containerClassName="w-fit"
                  onChange={(item) => {
                    item[0].id === ''
                      ? setSelectedClientType([])
                      : setSelectedClientType(item)
                  }}
                  value={selectedClientType}
                  defaultSelected={[{ id: clientMapping, name: clientMapping }]}
                  showLabelWithValues
                  pillVariant="secondary"
                /> */}
                {/* <FilterPill
                  placeholder="Rating all"
                  options={RATING_FILTER_OPTIONS}
                  onChange={(item) => {
                    item[0].id === ''
                    ? setRatingFilter([])
                    : setRatingFilter(item)
                    }}
                    overrideLabel
                    containerClassName="min-w-fit"
                    pillVariant="secondary"
                    pillType="filter"
                    useAllAsPlaceholder={false}
                    value={ratingFilter}
                    label={`${ratingFilter?.[0]?.id || 'Rating all'}`}
                    /> */}
                <span className="flex gap-1 text-xs font-normal text-neutral-secondary items-center">
                  {/* <FontAwesomeIcon
                    icon={faCircleExclamation}
                    className="w-3 h-3 text-neutral-secondary"
                  /> */}
                  Sorted by distance from patient
                </span>
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant={'outline'}
                      className="p-2 text-neutral-secondary"
                      disabled={isDownloadLoading}
                    >
                      {/* {isDownloadLoading ? (
                        <Spinner className="w-4 h-4" />
                      ) : (
                        <FontAwesomeIcon
                          icon={faEllipsis}
                          className="w-4 h-4"
                        />
                      )} */}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="bg-white min-w-[300px] shadow-md rounded-[4px]"
                  >
                    <DropdownMenuItem
                      className="leading-5 text-md p-[6px] cursor-pointer rounded-sm text-dark-green"
                      onSelect={() => downloadCsv()}
                      disabled={
                        !sfPatientId ||
                        !selectedClientType?.length ||
                        !selectedProviderType?.length
                      }
                    >
                      {/* <FontAwesomeIcon icon={faDownload} className="w-3 h-3" /> */}
                      Download provider list
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div
                className={cn([
                  'grid grid-rows-[0fr] opacity-0 transition-all duration-300',
                  showFilters ? 'grid-rows-[1fr] opacity-100 py-2' : 'py-0',
                ])}
              >
                <div
                  className={cn([
                    'overflow-hidden flex gap-2',
                    showFilters ? 'overflow-visible' : '',
                  ])}
                ></div>
              </div>
              {showFilters &&
              (search ||
                selectedProviderType?.length ||
                ratingFilter?.length) ? (
                <div className="py-2">
                  <Button
                    variant={'default'}
                    onClick={() => {
                      setRatingFilter([])
                      setSelectedProviderType([])
                      setSelectedClientType([])
                      searchRef.current?.reset()
                      setSearch('')
                    }}
                    className="min-w-max max-h-max py-0 font-medium text-neutral-secondary"
                    size={'sm'}
                  >
                    Clear all
                  </Button>
                </div>
              ) : null}
            </div>
            <CardBanner
              variant="info"
              dismissable
              title="Disclaimer"
              description="Our provider network is still being developed. Some specialists may not yet be included in our system."
            />
          </div>
          {/* sdf */}
          {isLoading ? (
            skeletonLoader(7)
          ) : filteredData && filteredData.length > 0 && !error ? (
            <List
              filteredData={filteredData}
              isLoading={isLoading}
              error={error}
            />
          ) : (
            <li className="flex justify-center items-center h-[calc(100vh-113px)]">
              No data found
            </li>
          )}
        </div>
      </DrawerContent>
    </>
  )
}

const List = ({ filteredData, isLoading, error }: any) => {
  const parentRef = useRef<HTMLDivElement | null>(null)
  const virtualizer = useVirtualizer({
    count: filteredData.length,
    getScrollElement: () => parentRef.current,
    overscan: 5,
    estimateSize: (index) => 130,
  })
  console.log('filteredData', filteredData)
  return (
    <div
      ref={parentRef}
      className="h-[calc(100vh-113px)] overflow-y-auto overflow-x-hidden px-4 mb-4 mac-scroll"
    >
      {!JSON.stringify(filteredData).includes('Tier 1 Provider') &&
        JSON.stringify(filteredData).includes('Tier 2 Provider') && (
          <CardBanner
            variant="info"
            dismissable
            title="Tier 1 Providers"
            description="No Tier 1 Providers available for this patient in selected specialty."
          />
        )}
      {!JSON.stringify(filteredData).includes('Tier 1 Provider') &&
        !JSON.stringify(filteredData).includes('Tier 2 Provider') && (
          <CardBanner
            variant="info"
            dismissable
            title="Tier 1 or 2 Providers"
            description="No Tier 1 or Tier 2 Providers available for this patient in selected specialty."
          />
        )}
      {filteredData[0].specialist_referral === true && (
        <CardBanner
          variant="info"
          dismissable
          title="Referral Required"
          description="This patient requires a referral to see a specialist."
        />
      )}
      <ul
        className="flex flex-1 flex-col list-none"
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualColumn) => (
          <li
            key={virtualColumn.index}
            data-index={virtualColumn.index}
            ref={virtualizer.measureElement}
            className="flex justify-between border-t first:border-t-0 last:border-b items-start py-4 px-2"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${filteredData[virtualColumn.index]}px`,
              transform: `translateY(${virtualColumn.start}px)`,
              backgroundColor: `${
                filteredData[virtualColumn.index].locationName == 'Monogram'
                  ? '#D9F6ED'
                  : ''
              }`,
            }}
          >
            <div className="flex gap-2 justify-start">
              <div className="flex flex-col gap-1 justify-start">
                <span className="text-base font-bold items-center text-neutral-dark flex gap-1">
                  {toPascalCase(filteredData[virtualColumn.index].name)}
                  {filteredData[virtualColumn.index].locationName !=
                    'Monogram' && (
                    <Chip variant="default">
                      {filteredData[virtualColumn.index].client}
                    </Chip>
                  )}
                  {filteredData[virtualColumn.index].provider_tier != null && (
                    <Chip variant="default">
                      {filteredData[virtualColumn.index].provider_tier}
                    </Chip>
                  )}
                  {filteredData[virtualColumn.index].specialty ===
                    'Dialysis Clinic' &&
                    (filteredData[virtualColumn.index].ldO_Flag === '1' ? (
                      <Chip variant="default">
                        Large Dialysis Organization (LDO)
                      </Chip>
                    ) : (
                      <Chip variant="default">
                        Non-Large Dialysis Organization (Non-LDO)
                      </Chip>
                    ))}
                </span>
                <span className="text base items-center text-neutral-dark flex gap-1">
                  {toPascalCase(filteredData[virtualColumn.index].locationName)}
                </span>
                <span className="text-[13px] font-normal text-neutral-dark">
                  {filteredData[virtualColumn.index].specialty}
                </span>
                {/* <Rating
                  rating={filteredData[virtualColumn.index].rating}
                  className="text-rating-yellow self-start"
                /> */}
                {filteredData[virtualColumn.index].locationName !=
                  'Monogram' && (
                  <div>
                    <address className="mt-4 text-[13px] font-normal not-italic">
                      {toPascalCase(filteredData[virtualColumn.index].adddress)}
                    </address>
                    <address className="text-[13px] font-normal not-italic">
                      {toPascalCase(
                        `${filteredData[virtualColumn.index].city}, ${
                          filteredData[virtualColumn.index].state
                        }, ${filteredData[virtualColumn.index].zip}`
                      )}
                    </address>
                    <address className="mt-2 flex gap-4 not-italic items-center">
                      {filteredData[virtualColumn.index].phone && (
                        <a
                          className="flex gap-2 items-center"
                          href={`tel:${
                            filteredData[virtualColumn.index].phone
                          }`}
                        >
                          <FontAwesomeIcon
                            icon={faPhoneVolume}
                            className="w-3 h-3"
                          />
                          {filteredData[virtualColumn.index].phone}
                        </a>
                      )}
                      {filteredData[virtualColumn.index].fax && (
                        <a
                          className="flex gap-2 items-center"
                          href={`tel:${filteredData[virtualColumn.index].fax}`}
                        >
                          <FontAwesomeIcon icon={faFax} className="w-3 h-3" />
                          {filteredData[virtualColumn.index].fax}
                        </a>
                      )}
                    </address>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2 justify-center w-[98px] h-[72px] items-center bg-site-neutral rounded-[4px]">
              <FontAwesomeIcon
                icon={faLocationArrow}
                className="w-6 h-6 text-dark-green"
              />
              <span className="text-dark-green font-semibold text-[14px] leading-[16px]">
                {filteredData[virtualColumn.index].distance.toFixed(1)} miles
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

ProviderTool.displayName = 'ProviderTool'

