'use client'
import { cn } from '@/libs/utils'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import useFetch from '@/hooks/useFetch'
import { ReviewLabs } from './_section-components/review-labs'
import { useContainer } from '@/hooks/useContainer'
import { SkeletonCard } from './_section-components/skeleton-card'
import { PageHeader } from '../page-header'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@radix-ui/react-tooltip'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import faPlus from '@fortawesome/pro-regular-svg-icons'
import AddBiometric, { AddBiometricHandle } from '../add-biometric'
import { PageHeaderInfo } from '../page-header/info'
import { BiometricData, VitalsBiometricData } from '@/types/data'
import { LabsHandle } from './_section-components/labs'
import { VitalsHandle } from './_section-components/vitals'
import { format, parse } from 'date-fns'
import { useSiteState } from '@/providers/site-provider'
import PageTitle from './_section-components/page-title'
const Labs = dynamic(() => import('./_section-components/labs'))

const Vitals = dynamic(() => import('./_section-components/vitals'))

const LabsVitalsNavigation = () => {
  const [currentSection, setCurrentSection] = useState('labs')
  const searchParams = useSearchParams()
  const [list, setList] = useState<
    {
      id: string
      name: string
      slug: string
      status: string
      statusOrigin: string
    }[]
  >([])
  const { data, isLoading } = useFetch<{
    workPlanId: string
    isCompleted: boolean
    checklist: { id: string; name: string; slug: string; status: string }[]
    appointment: any
  }>(`/api/workplan/checklist?visitId=${searchParams.get('sfvisit')}`)
  const [checklistStatus, setChecklistStatus] = useState<{
    [name: string]: string
  }>({})

  useEffect(() => {
    if (data && data.checklist) {
      const filtered = data.checklist.filter(
        (checklist) =>
          checklist.slug.includes('review-results-and-vitals') ||
          checklist.slug.includes('reviewadd-labs') ||
          checklist.slug.includes('review-and-enter-results-and-vitals')
      )

      const uniqueItem =
        filtered.find((item) =>
          item.slug.includes('review-results-and-vitals')
        ) ||
        filtered.find((item) => item.slug.includes('reviewadd-labs')) ||
        filtered.find((item) =>
          item.slug.includes('review-and-enter-results-and-vitals')
        )

      const checklist: { [name: string]: string } = {}
      data.checklist.forEach((task) => {
        checklist[task.slug] = task.status
      })
      setChecklistStatus(checklist)

      if (uniqueItem) {
        setList([{ ...uniqueItem, statusOrigin: uniqueItem.status }])
      } else {
        setList([])
      }
    }
  }, [data])

  const handleUpdateTask = (slug: string, status: string) => {
    const temp = { ...checklistStatus }
    temp[slug] = status
    const listTemp = [...list]
    const task = listTemp.find((item) => item.slug === slug)
    if (task) {
      task.status = status
    }
    setList(listTemp)
    setChecklistStatus(temp)
  }

  return (
    <div
      className={cn([
        'sticky duration-100 transition-all flex-col flex-1 min-w-[350px] max-w-[350px]',
        list.length == 0 && 'max-w-[350px]',
      ])}
    >
      <div className="flex gap-2 flex-col bg-white rounded-[8px] py-3 px-[10px]">
        <a
          href="#labs"
          className={cn([
            'left-nav font-normal',
            currentSection === 'labs' && 'bg-surface-hover',
          ])}
          onClick={() => setCurrentSection('labs')}
        >
          Labs
        </a>
        <a
          href="#vitals"
          className={cn([
            'left-nav font-normal',
            currentSection === 'vitals' && 'bg-surface-hover',
          ])}
          onClick={() => setCurrentSection('vitals')}
        >
          Vitals
        </a>
      </div>
      <div className="flex flex-col gap-2">
        {!data && isLoading && (
          <section className="pt-4">
            <SkeletonCard />
          </section>
        )}
        {data &&
          list.map((task) => (
            <section id={task.slug} key={task.id} className="pt-4">
              <ReviewLabs
                task={task}
                onUpdate={(status) => handleUpdateTask(task.slug, status)}
                isWorkplanCompleted={data?.isCompleted}
              />
            </section>
          ))}
      </div>
    </div>
  )
}

const MemoizedLabs = memo(Labs)
const MemoizedVitals = memo(Vitals)

const LabsVitalsPage = () => {
  const { featureFlags } = useSiteState()
  const { isScrolled, handleScroll } = useContainer()

  const labsModalRef = useRef<AddBiometricHandle>(null)
  const vitalsModalRef = useRef<AddBiometricHandle>(null)

  const labsTableRef = useRef<LabsHandle | null>(null)
  const vitalsTableRef = useRef<VitalsHandle>(null)

  const [latestLabsData, setLatestLabsData] = useState<BiometricData>()
  const [latestVitalsData, setLatestVitalsData] =
    useState<VitalsBiometricData>()

  const latestUpdatedData = useMemo(() => {
    // labs 2025-11-21
    // vitals 2025-11-24
    // should return the most recent one
    // which is vitals in this case
    if (!latestLabsData) {
      return latestVitalsData
    }
    if (!latestVitalsData) {
      return latestLabsData
    }
    const labsDate = parse(
      latestLabsData.date,
      'yyyy-MM-dd',
      new Date()
    ).getTime()
    const vitalsDate = parse(
      latestVitalsData.date,
      'yyyy-MM-dd',
      new Date()
    ).getTime()

    const result = labsDate > vitalsDate ? latestLabsData : latestVitalsData
    console.log({
      labsDate,
      vitalsDate,
      bigger: labsDate > vitalsDate,
      latestLabsData,
      latestVitalsData,
      result,
    })
    return result
  }, [latestLabsData, latestVitalsData])

  const handleLastestVitalsData = useCallback(
    (data: VitalsBiometricData[]) => {
      setLatestVitalsData(data[0])
    },
    [setLatestVitalsData]
  )

  const handleLatestLabsData = useCallback(
    (data: BiometricData[]) => {
      setLatestLabsData(data[0])
    },
    [setLatestLabsData]
  )

  const hintMessage = useMemo(() => {
    return `Latest updated on ${
      !latestUpdatedData?.date
        ? '-'
        : format(
            parse(latestUpdatedData?.date, 'yyyy-MM-dd', new Date()),
            'MM/dd/yyyy'
          )
    } by ${latestUpdatedData?.values?.CreatedByName || '-'}`
  }, [latestUpdatedData])

  // const handleSectionClick = (section: string) => {
  //   setCurrentSection(section)
  //   const element = document.getElementById(section)
  //   if (element) {
  //     const offset = element.getBoundingClientRect().top + window.scrollY
  //     window.scrollTo(0, offset)
  //   }
  // }
  return (
    <>
      <div
        className="flex w-full flex-row-reverse gap-4 overflow-y-auto"
        style={{
          height: 'calc(100vh - var(--patient-banner-height))',
        }}
      >
        {/* <div className="max-w-[1440px] flex-1 flex gap-4 mx-auto w-full items-start"> */}
        {/* left side content */}
        <LabsVitalsNavigation />

        <div className="flex-1 w-full overflow-x-auto flex flex-col">
          <div className="overflow-y-auto w-full scroll-hide scroll-smooth flex flex-col gap-4">
            <div
              onScroll={handleScroll}
              className="relative group flex flex-col overflow-y-auto scroll-hide scroll-smooth"
              data-parent-scroll={isScrolled}
              style={{
                maxHeight: 'calc(100vh - var(--patient-banner-height))',
              }}
            >
              {featureFlags?.ENABLE_NEW_PAGE_HEADER ? (
                <PageHeader
                  title="Results & Vitals"
                  leftComponent={
                    <DropdownMenu modal={false}>
                      <DropdownMenuTrigger asChild>
                        <Button variant="tertiary" className="w-[32px]">
                          <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" alignOffset={5}>
                        <DropdownMenuItem
                          className={cn(
                            'text-neutral-secondary !opacity-100 font-medium pb-1 cursor-default pl-1 text-[12px]'
                          )}
                          disabled
                        >
                          Add
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => {
                            labsModalRef.current?.open()
                          }}
                          className="cursor-pointer"
                        >
                          Labs
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => {
                            vitalsModalRef.current?.open()
                          }}
                          className="cursor-pointer"
                        >
                          Vitals
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  }
                  rightComponent={
                    <PageHeaderInfo>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div>Info</div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{hintMessage}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </PageHeaderInfo>
                  }
                />
              ) : (
                <PageTitle title="Results & Vitals" />
              )}

              {/* put all right side content here */}
              {/* <section id="labs" className="pt-6"> */}
              <div className="gap-4 flex flex-col">
                <MemoizedLabs
                  ref={labsTableRef}
                  onDataChange={handleLatestLabsData}
                />
                {/* </section> */}
                {/* <section id="vitals" className="pt-6"> */}
                <MemoizedVitals
                  ref={vitalsTableRef}
                  onDataChange={handleLastestVitalsData}
                />
                {/* </section> */}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* </div> */}
      {/* )} */}

      {featureFlags?.ENABLE_NEW_PAGE_HEADER && (
        <>
          <AddBiometric
            ref={labsModalRef}
            only="result"
            onSubmitted={() => {
              if (labsTableRef.current) {
                labsTableRef.current.refresh()
              }
            }}
            drawerOnly
          />
          <AddBiometric
            ref={vitalsModalRef}
            only="vitals"
            onSubmitted={() => {
              if (vitalsTableRef.current) {
                vitalsTableRef.current.refresh()
              }
            }}
            drawerOnly
          />
        </>
      )}
    </>
  )
}
export default LabsVitalsPage

