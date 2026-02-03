'use client'
import { cn } from '@/libs/utils'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import useFetch from '@/hooks/useFetch'
import { ReviewLabs } from '../@visitGuide/_section-component/review-labs'
const Labs = dynamic(() => import('./_section-component/labs'))

const Vitals = dynamic(() => import('./_section-component/vitals'))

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
  const { data } = useFetch<{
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
          checklist.slug === 'review-results-and-vitals' ||
          checklist.slug === 'reviewadd-labs'
      )

      const uniqueItem =
        filtered.find((item) => item.slug === 'review-results-and-vitals') ||
        filtered.find((item) => item.slug === 'reviewadd-labs')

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
        'sticky duration-100 transition-all flex-col flex-1 min-w-[220px] max-w-[451px]',
        list.length == 0 && 'max-w-[220px]',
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
        {list.map((task) => (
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

const LabsVitals = () => {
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
      <div className="flex w-full flex-row-reverse gap-4 h-[calc(100vh-142px)] overflow-y-auto">
        {/* <div className="max-w-[1440px] flex-1 flex gap-4 mx-auto w-full items-start"> */}
        {/* left side content */}
        <LabsVitalsNavigation />

        <div className="flex-1 w-full overflow-x-auto flex flex-col">
          <div className="overflow-y-scroll w-full scroll-hide scroll-smooth flex flex-col gap-4">
            {/* put all right side content here */}
            {/* <section id="labs" className="pt-6"> */}
            <Labs />
            {/* </section> */}
            {/* <section id="vitals" className="pt-6"> */}
            <Vitals />
            {/* </section> */}
          </div>
        </div>
      </div>
      {/* </div> */}
      {/* )} */}
    </>
  )
}
export default LabsVitals
