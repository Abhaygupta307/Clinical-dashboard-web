'use client'
import Timeline from '@/components/timeline'
import useFetch from '@/hooks/useFetch'
import { sfUrl } from '@/libs/utils'
import { NextScheduleVisitItems } from '@/types/data'
// import {
//   faCalendar,
//   faClipboardListCheck,
//   faClock,
//   faDisplay,
//   faFileCircleInfo,
//   faInfoCircle,
// } from '@fortawesome/pro-light-svg-icons'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  CardContainer,
  ResponsiveTablist,
  Tabs,
  TabsContent,
} from '@monogram/ui'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import { useState } from 'react'

const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
const Avatar = dynamic(() => import('react-avatar'))

const NEXT_VISIT_TABS = ['Upcoming', 'Scheduled']
function NextScheduleVisit() {
  const [selectedTab, setSelectedTab] = useState(NEXT_VISIT_TABS[0])
  const { data, isLoading } = useFetch<NextScheduleVisitItems[]>(
    '/api/next-schedule-visit'
  )
  if (isLoading) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }
  return (
    <CardContainer
      id="next-visits"
      title="Scheduled Visits"
      className="pt-[20px] pb-4"
    >
      <div className="w-full border text-card-foreground shadow-sm rounded-[4px] overflow-hidden">
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <ResponsiveTablist
            tabs={NEXT_VISIT_TABS}
            onSelectedTab={setSelectedTab}
          />
          <TabsContent value="Upcoming" className="m-0 p-4">
            {data && data.length > 0 ? (
              <div className="mt-2">
                <div className="flex flex-wrap">
                  <div className="lg:w-2/4 w-full flex gap-2 p-2">
                    <div>
                      <FontAwesomeIcon
                        icon={faCalendar}
                        className="text-meduim-warm-grey dark:!text-white h-4 w-4"
                      />
                    </div>
                    <div className="text-neutral-dark">
                      {format(
                        new Date(data[0].appointmentDate),
                        'iiii, MMM dd'
                      )}
                    </div>
                  </div>
                  <div className="lg:w-2/4 w-full flex gap-2 p-2">
                    <div>
                      <FontAwesomeIcon
                        icon={faClock}
                        className="text-meduim-warm-grey dark:!text-white h-4 w-4"
                      />
                    </div>
                    <div className="text-neutral-dark">
                      {data[0].appointmentTime}
                    </div>
                    <div>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <FontAwesomeIcon
                              icon={faInfoCircle}
                              className="w-[12px] h-[12px] text-warm-grey cursor-pointer hover:text-dark-green"
                            />
                          </TooltipTrigger>
                          <TooltipContent className="mr-10">
                            <p className="w-52">
                              {`The appointment times are shown according to
                                the patient's local time zone.`}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                  <div className="lg:w-2/4 w-full flex gap-2 p-2">
                    <div>
                      <FontAwesomeIcon
                        icon={faClipboardListCheck}
                        className="text-meduim-warm-grey dark:!text-white w-4 h-4"
                      />
                    </div>
                    <div className="text-neutral-dark">{data[0].type}</div>
                  </div>
                  <div className="lg:w-2/4 w-full flex gap-2 p-2">
                    <div>
                      <FontAwesomeIcon
                        icon={faDisplay}
                        className="text-meduim-warm-grey dark:!text-white w-4 h-4"
                      />
                    </div>
                    <div className="text-neutral-dark">
                      {data[0].appointmentType || (
                        <span className="text-meduim-warm-grey">
                          Visit modality not specified
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 p-2 items-center">
                    {/* <div className="rounded-[32px]">
                            <Image
                              src={'/images/dummy-profile-img.svg'}
                              alt="profile"
                              height={32}
                              width={32}
                            />
                          </div> */}
                    <Avatar
                      name={data[0].clinicianName}
                      size="32"
                      fgColor="#003220"
                      color="#D9F6ED"
                      round
                      textSizeRatio={2.5}
                    />
                    <div className="text-neutral-dark">
                      {data[0].clinicianName} - {data[0].category}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-8">
                <div className="flex flex-col gap-2 py-6 items-center">
                  <FontAwesomeIcon
                    icon={faFileCircleInfo}
                    className="text-meduim-warm-grey w-8 h-8"
                  />
                  <span>No appointment is scheduled.</span>
                </div>
              </div>
            )}
            {data && data.length > 0 && (
              <div className="w-full mt-4">
                <a
                  target="_blank"
                  href={sfUrl.visit(data[0].id)}
                  className="button button--secondary button--button"
                >
                  More details
                </a>
              </div>
            )}
          </TabsContent>
          <TabsContent value="Scheduled" className="m-0 ">
            <Timeline visits={data || []} direction="horizontal" />
          </TabsContent>
        </Tabs>
      </div>
    </CardContainer>
  )
}

export default NextScheduleVisit
