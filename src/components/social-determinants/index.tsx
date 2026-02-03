'use client'
import { useContainer } from '@/hooks/useContainer'
import { useUrls } from '@/hooks/useUrls'
import { cn, toUSDateFormat } from '@/libs/utils'
import { RootState } from '@/redux/store'
import { useSocialDeterminantReferralsQuery } from '@/services/social-determinant-referrals-query'
import { useSocialDeterminantsQuery } from '@/services/social-determinants-query'
import { useSocialDeterminantsTypesPicklistQuery } from '@/services/social-determinants-types-picklist-query'
import { PicklistOption, SocialDeterminant } from '@/types/data'
// import {
//   faArrowUpRightFromSquare,
//   faChevronLeft,
//   faChevronRight,
//   faEllipsis,
//   faHandsHoldingHeart,
//   faPlus,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
// Spinner removed - using native implementation
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Placeholder } from '../placeholder'
import PageTitle from '../sections/_section-components/page-title'
import AddReferralDialog from './dialogs/add-referral-dialog'
import { ReferralCard } from './referral-card'
import ReferralNotesHistory from './referral-notes-history'
import { ReferralStatusBadge } from './referral-status-badge'
import { PageHeader } from '../page-header'
import { useSiteState } from '@/providers/site-provider'

const DROPDOWN_OPTIONS = [
  { label: 'Mark as', value: null, isHeader: true },
  { label: 'Pending', value: 'Pending' },
  // { label: 'Receiving services', value: 'Receiving Services' },
  // { label: 'Did not qualify', value: 'Did Not Qualify' },
  { label: 'Unable to reach member', value: 'Unable to Reach Member' },
  { label: 'Patient declined', value: 'Patient Declined' },
  { label: 'Void', value: 'Void' },
]

const ScrollableNav = dynamic(() => import('@/components/scrollable-nav'), {
  ssr: false,
})

const AddSocialDeterminant = dynamic(
  () =>
    import('@/components/social-determinants/dialogs/add-determinant-dialog'),
  {
    ssr: false,
  }
)

const MemoizedAddReferralDialog = memo(AddReferralDialog)
const MemoizedAddSocialDeterminant = memo(AddSocialDeterminant)

const sortStatus = (statusKey: string) => (a: any, b: any) => {
  // First: Prioritize "pending" status
  if (a[statusKey] === 'Pending' && b[statusKey] !== 'Pending') return -1
  if (a[statusKey] !== 'Pending' && b[statusKey] === 'Pending') return 1

  if (
    a[statusKey] === 'Receiving Services' &&
    b[statusKey] !== 'Receiving Services'
  )
    return 1
  if (
    a[statusKey] !== 'Receiving Services' &&
    b[statusKey] === 'Receiving Services'
  )
    return -1

  // sort by created at
  if (a.createdDate && b.createdDate) {
    return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
  }

  return 0
}

const SocialDeterminantsPage = () => {
  const { sfUrl } = useUrls()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const searchParams = useSearchParams()
  const sfVisitId = searchParams.get('sfvisit')
  const [selectedData, setSelectedData] = useState<
    SocialDeterminant | undefined
  >(undefined)

  const { featureFlags } = useSiteState()

  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const [determineDialog, setDetermineDialog] = useState<{
    open: boolean
    defaultValues?: Record<string, any>
    focusTarget?: string
  }>({
    open: false,
    defaultValues: undefined,
    focusTarget: undefined,
  })

  const [dialog, setDialog] = useState<{
    open: boolean
    defaultValues?: Record<string, any>
  }>({
    open: false,
    defaultValues: undefined,
  })

  const { handleScroll, isScrolled } = useContainer()
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const scrollLockRef = useRef(false)

  useEffect(() => {
    const scrollElement = scrollerRef.current
    const parentScrollElement = containerRef.current

    const handleScrollClose = () => {
      if (dropdownOpen && !scrollLockRef.current) {
        scrollLockRef.current = true

        const savedParentScroll = parentScrollElement?.scrollTop || 0
        const savedElementScroll = scrollElement?.scrollTop || 0

        setDropdownOpen(false)

        const restore = () => {
          if (parentScrollElement) {
            parentScrollElement.scrollTop = savedParentScroll
          }
          if (scrollElement) {
            scrollElement.scrollTop = savedElementScroll
          }
        }

        restore()
        requestAnimationFrame(restore)
        setTimeout(restore, 0)
        setTimeout(() => {
          scrollLockRef.current = false
        }, 100)
      }
    }

    if (scrollElement) {
      scrollElement.addEventListener('scroll', handleScrollClose, {
        passive: true,
      })
    }

    if (parentScrollElement) {
      parentScrollElement.addEventListener('scroll', handleScrollClose, {
        passive: true,
      })
    }

    return () => {
      if (scrollElement) {
        scrollElement.removeEventListener('scroll', handleScrollClose)
      }
      if (parentScrollElement) {
        parentScrollElement.removeEventListener('scroll', handleScrollClose)
      }
    }
  }, [dropdownOpen])

  const patientId = useSelector((state: RootState) => state.patient.id)

  const socialDeterminantQuery = useSocialDeterminantsQuery({
    patientId: patientId || '',
  })

  const sortedDeterminants =
    socialDeterminantQuery.data?.sort(sortStatus('referralStatus')) || []

  const currentData =
    typeof selectedData == 'object' ? selectedData : sortedDeterminants?.[0]

  const socialDeterminantReferralsQuery = useSocialDeterminantReferralsQuery({
    patientId: patientId || '',
    parentCareBarrierId: currentData?.id,
  })

  const sortedReferrals =
    socialDeterminantReferralsQuery.data?.sort(sortStatus('referralOutcome')) ||
    []

  const socialDeterminantTypePicklistQuery =
    useSocialDeterminantsTypesPicklistQuery({
      enabled: true,
    })

  const picklist = useMemo(() => {
    const result = new Map()

    socialDeterminantTypePicklistQuery.data?.forEach((item) => {
      result.set(item.sdoh, { id: item.sdohId, name: item.sdoh })
    })

    return Array.from(result.values()) ?? []
  }, [socialDeterminantTypePicklistQuery.data])

  const resetScroll = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
  }

  const scrollLeft = () => {
    // scroll by #scrollable-detail width
    // plus 32px left padding
    // set canScrollLeft and canScrollRight
    if (scrollerRef.current) {
      const container = scrollerRef.current
      const scrollAmount = container.clientWidth

      container.scrollBy({
        left: -scrollAmount,
        behavior: 'smooth',
      })

      // after scrolling, check if can scroll left or right
      // dont wait for scroll to finish
      // calculate if can scroll left or right
      // by checking current plus delta scrollLeft and scrollWidth
      const newScrollLeft = container.scrollLeft - scrollAmount
      setCanScrollLeft(newScrollLeft > 0)
      setCanScrollRight(
        newScrollLeft + container.clientWidth < container.scrollWidth
      )
    }
  }

  const scrollRight = () => {
    // scroll by #scrollable-detail width
    // plus 32px left padding
    // set canScrollLeft and canScrollRight
    if (scrollerRef.current) {
      const container = scrollerRef.current
      const scrollAmount = container.clientWidth

      container.scrollBy({
        left: scrollAmount,
        behavior: 'smooth',
      })

      // after scrolling, check if can scroll left or right
      // dont wait for scroll to finish
      // calculate if can scroll left or right
      // by checking current plus delta scrollLeft and scrollWidth
      const newScrollLeft = container.scrollLeft + scrollAmount
      setCanScrollLeft(newScrollLeft > 0)
      setCanScrollRight(
        newScrollLeft + container.clientWidth < container.scrollWidth
      )
    }
  }
  // split by new
  const referralNotes = (() => {
    if (!currentData?.referralNote) return []

    const text = currentData.referralNote.trim()
    const lines = text.split('\n')
    const notes: any = []
    let currentNote: any = null

    lines.forEach((line) => {
      const trimmedLine = line.trim()
      if (trimmedLine.includes(':-')) {
        if (currentNote) {
          notes.push(currentNote)
        }
        let formattedLine = trimmedLine.replace(
          /(\d{2})\/(\d{2})\/(\d{4})/g,
          (match, day, month, year) => `${month}/${day}/${year}`
        )
        currentNote = {
          date: undefined,
          note: formattedLine,
        }
        const dateMatch = trimmedLine.match(/(\d{2})\/(\d{2})\/(\d{4})/)
        if (dateMatch) {
          const [_, day, month, year] = dateMatch
          const parsedDate = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
          )
          currentNote.date = format(parsedDate, 'MM/dd/yyyy')
        }
      } else if (trimmedLine !== '') {
        let formattedLine = trimmedLine.replace(
          /(\d{2})\/(\d{2})\/(\d{4})/g,
          (match, day, month, year) => `${month}/${day}/${year}`
        )

        if (currentNote) {
          currentNote.note += '\n' + formattedLine

          if (!currentNote.date) {
            const dateMatch = trimmedLine.match(/(\d{2})\/(\d{2})\/(\d{4})/)
            if (dateMatch) {
              const [_, day, month, year] = dateMatch
              const parsedDate = new Date(
                Number(year),
                Number(month) - 1,
                Number(day)
              )
              currentNote.date = format(parsedDate, 'MM/dd/yyyy')
            }
          }
        } else {
          currentNote = {
            date: undefined,
            note: formattedLine,
          }
          const dateMatch = trimmedLine.match(/(\d{2})\/(\d{2})\/(\d{4})/)
          if (dateMatch) {
            const [_, day, month, year] = dateMatch
            const parsedDate = new Date(
              Number(year),
              Number(month) - 1,
              Number(day)
            )
            currentNote.date = format(parsedDate, 'MM/dd/yyyy')
          }
        }
      }
    })

    if (currentNote) {
      notes.push(currentNote)
    }

    return notes?.filter((item: any) => item.date || item.note)?.reverse()
  })()
  const checkOptionValidation = (option: PicklistOption): PicklistOption => {
    // validate social determinant type options based on existing records

    // no rules for now
    if (option.name === 'Medical Need' || option.name === 'Pharmacy') {
      return option
    }

    if (option.name === 'Care & Support Gaps') {
      const totalPendingItems = Number(
        socialDeterminantQuery.data?.filter(
          (item) =>
            item.status === 'Pending' && item.careBarrierType === option.name
        ).length
      )

      return {
        ...option,
        disabled: totalPendingItems >= 2,
      }
    }

    const hasPendingItem = socialDeterminantQuery.data?.some(
      (item) =>
        item.status === 'Pending' && item.careBarrierType === option.name
    )

    return {
      ...option,
      disabled: hasPendingItem,
    }
  }

  const pendingMedicalNeeds = useMemo(() => {
    return (
      socialDeterminantQuery.data
        ?.filter(
          (item) =>
            item.careBarrierType === 'Medical Need' && item.status === 'Pending'
        )
        .map((item) => item.need) || []
    )
  }, [socialDeterminantQuery.data])

  return (
    <>
      <div className="max-w-[1440px] h-[calc(100vh-150px)] overflow-y-auto flex-1 flex-row-reverse flex gap-4 mx-auto w-full items-start">
        {/* Left side nav */}
        <div className={cn(sfVisitId && 'h-full overflow-y-auto')}>
          <ScrollableNav
            isLoading={
              socialDeterminantQuery.isLoading || !socialDeterminantQuery.data
            }
            data={sortedDeterminants}
            error={null}
            valueKey="id"
            onSelected={(item) => {
              setSelectedData(item)
              resetScroll()
            }}
            valueLabel="gapName"
            navKey="social-determinants"
            isSticky={!sfVisitId}
            headerComponent={() => (
              <>
                <div className="flex items-center gap-2 px-4 pt-4 text-neutral-secondary font-semibold text-[12px] ">
                  On this page
                </div>
              </>
            )}
            rightNavComponent={(item: SocialDeterminant) => {
              return (
                <ReferralStatusBadge status={item.referralStatus || 'None'} />
              )
            }}
          />
        </div>

        {/* Right content */}
        <div className="flex-1 h-full flex flex-col">
          <div
            ref={containerRef}
            onScroll={handleScroll}
            className="relative group flex flex-col overflow-y-auto scroll-smooth"
            style={{
              maxHeight: 'calc(100vh - var(--patient-banner-height))',
              scrollBehavior: 'auto',
            }}
            data-parent-scroll={isScrolled}
          >
            {featureFlags?.ENABLE_NEW_PAGE_HEADER ? (
              <PageHeader
                title="Social Determinants"
                leftComponent={
                  <Button
                    variant="tertiary"
                    className="w-[32px]"
                    onClick={() => {
                      setDetermineDialog({ open: true, defaultValues: {} })
                    }}
                  >
                    <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                  </Button>
                }
              />
            ) : (
              <PageTitle
                title="Social Determinants"
                actionComponent={
                  <Button
                    onClick={() => {
                      setDetermineDialog({ open: true, defaultValues: {} })
                    }}
                    variant="secondary"
                  >
                    Add determinant
                  </Button>
                }
              />
            )}

            {socialDeterminantQuery.isLoading ||
            socialDeterminantQuery.status === 'pending' ? (
              <Card className="shadow-none border-none px-6 py-4">
                <CardContent className="h-full shadow-none flex flex-col gap-4 p-0">
                  <div className="h-[300px] w-full flex items-center justify-center">
                    <Spinner className="w-10 h-10 fill-neutral-dark" />
                  </div>
                </CardContent>
              </Card>
            ) : !currentData && !socialDeterminantQuery.isLoading ? (
              <Placeholder
                className="bg-white h-[250px]"
                iconClassName="w-6 h-6"
                icon={faHandsHoldingHeart}
                description="No determinants have been added yet."
                actionLabel="Add determinant"
                actionOnClick={() =>
                  setDetermineDialog({ open: true, defaultValues: {} })
                }
              />
            ) : (
              <Card className="shadow-none border-none px-6 py-4 ">
                <CardContent className="h-full shadow-none flex flex-col gap-4 p-0 ">
                  <div className="flex justify-between items-center min-h-[32px] max-h-[300px] overflow-auto ">
                    <h2 className="text-heading-md font-semibold text-neutral-dark">
                      {currentData?.gapName || '-'}
                    </h2>
                    <div className="flex gap-3 ">
                      <DropdownMenu
                        modal={false}
                        open={dropdownOpen}
                        onOpenChange={(open) => {
                          if (!open && containerRef.current) {
                            const currentScroll = containerRef.current.scrollTop
                            setDropdownOpen(open)
                            setTimeout(() => {
                              if (containerRef.current) {
                                containerRef.current.scrollTop = currentScroll
                              }
                            }, 0)
                          } else {
                            setDropdownOpen(open)
                          }
                        }}
                      >
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" className="w-8 h-8">
                            <FontAwesomeIcon
                              icon={faEllipsis}
                              className="w-4 h-4"
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          className="overflow-auto max-h-[300px]"
                          align="end"
                          sideOffset={5}
                          onCloseAutoFocus={(e) => e.preventDefault()}
                        >
                          <DropdownMenuItem
                            className="text-neutral-dark cursor-pointer h-8 p-[6px] pl-2"
                            onSelect={() => {
                              setDialog({
                                open: true,
                                defaultValues: undefined,
                              })
                            }}
                          >
                            Add referral
                          </DropdownMenuItem>

                          <DropdownMenuSeparator className="border-t border-neutral-border w-full my-1" />

                          <DropdownMenuItem
                            className="text-neutral-dark cursor-pointer h-8 p-[6px] pl-2"
                            onSelect={() => {
                              setDetermineDialog({
                                open: true,
                                defaultValues: {
                                  ...currentData,
                                  reason: currentData.reasonToCreateSDOH,
                                },
                              })
                            }}
                          >
                            Edit
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            className="text-neutral-dark cursor-pointer h-8 p-[6px] pl-2"
                            onSelect={() => {
                              setDetermineDialog({
                                open: true,
                                defaultValues: {
                                  ...currentData,
                                  reason: currentData.reasonToCreateSDOH,
                                },
                                focusTarget: 'referralNote',
                              })
                            }}
                          >
                            Add Note
                          </DropdownMenuItem>

                          <DropdownMenuSeparator className="border-t border-neutral-border w-full my-1" />

                          {DROPDOWN_OPTIONS.map((option) => (
                            <DropdownMenuItem
                              key={option.label}
                              onSelect={() => {
                                if (!option.isHeader) {
                                  setDetermineDialog({
                                    open: true,
                                    defaultValues: {
                                      ...currentData,
                                      referralStatus: option.value,
                                      reason: currentData.reasonToCreateSDOH,
                                    },
                                  })
                                }
                              }}
                              className={
                                option.isHeader
                                  ? 'text-neutral-secondary !opacity-100 font-[600] pb-1 cursor-default pl-1 text-[12px]'
                                  : 'text-neutral-dark cursor-pointer h-8 p-[6px] pl-2'
                              }
                              disabled={option.isHeader}
                            >
                              {option.label}
                            </DropdownMenuItem>
                          ))}

                          <DropdownMenuSeparator className="border-t border-neutral-border w-full my-1" />

                          <DropdownMenuItem
                            disabled
                            className="text-neutral-secondary !opacity-100 font-[600] pb-1 cursor-default pl-1 text-[12px]"
                          >
                            Open in
                          </DropdownMenuItem>

                          <DropdownMenuItem className="hover:bg-surface-hover">
                            <a
                              href={sfUrl.socialDeterminant(
                                currentData?.id || '',
                                patientId || ''
                              )}
                              target="_blank"
                              className="w-full flex items-center justify-between"
                            >
                              Salesforce
                              <FontAwesomeIcon
                                icon={faArrowUpRightFromSquare}
                                className="w-3 h-3 text-warm-grey"
                              />
                            </a>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <hr />
                  <div className="flex flex-col py-3 gap-6">
                    <div
                      className={cn('relative flex items-center gap-2')}
                      id="scrollable-detail"
                    >
                      <Button
                        className={cn(
                          'z-10 flex items-center justify-center rounded-full',
                          'left-0',
                          !canScrollLeft && 'invisible pointer-events-none'
                        )}
                        variant="icon"
                        onClick={scrollLeft}
                      >
                        <FontAwesomeIcon
                          icon={faChevronLeft}
                          className="w-4 h-4 text-neutral-secondary"
                        />
                      </Button>

                      <div
                        className={cn(
                          'flex items-start justify-start flex-nowrap overflow-x-hidden no-scrollbar snap-x snap-mandatory relative w-full',
                          !canScrollLeft && 'transform -translate-x-10'
                        )}
                        ref={scrollerRef}
                      >
                        <div className="w-1/3 flex-shrink-0 flex flex-col gap-2 scrollable-detail-item">
                          <h3 className="text-heading-md font-semibold text-neutral-dark">
                            Name
                          </h3>
                          <span className="text-neutral-secondary text-base">
                            {currentData?.gapName || '-'}
                          </span>
                        </div>

                        <div className="w-1/3 flex-shrink-0 flex flex-col gap-2">
                          <h3 className="text-heading-md font-semibold text-neutral-dark">
                            SDOH Level
                          </h3>
                          <span className="text-neutral-secondary text-base">
                            {currentData?.sdohLevel || '-'}
                          </span>
                        </div>

                        <div className="w-1/3 flex-shrink-0 flex flex-col gap-2">
                          <h3 className="text-heading-md font-semibold text-neutral-dark">
                            Referral Status
                          </h3>
                          <span className="text-neutral-secondary text-base">
                            <ReferralStatusBadge
                              status={currentData?.referralStatus || 'None'}
                            />
                          </span>
                        </div>

                        {currentData.careBarrierType === 'Medical Need' && (
                          <div className="w-1/3 flex-shrink-0 flex flex-col gap-2">
                            <h3 className="text-heading-md font-semibold text-neutral-dark">
                              Need
                            </h3>
                            <span className="text-neutral-secondary text-base">
                              {currentData?.need || 'Not set'}
                            </span>
                          </div>
                        )}

                        <div className="w-1/3 flex-shrink-0 flex flex-col gap-2">
                          <h3 className="text-heading-md font-semibold text-neutral-dark">
                            Created Date
                          </h3>
                          <span className="text-neutral-secondary text-base">
                            <span className="text-neutral-secondary text-base">
                              {currentData?.createdDate
                                ? format(currentData.createdDate, 'MM/dd/yyyy')
                                : '-'}
                            </span>
                          </span>
                        </div>

                        <div className="w-1/3 flex-shrink-0 flex flex-col gap-2">
                          <h3 className="text-heading-md font-semibold text-neutral-dark">
                            Due Date
                          </h3>
                          <span className="text-neutral-secondary text-base">
                            <span className="text-neutral-secondary text-base">
                              {currentData?.dueDate
                                ? format(currentData.dueDate, 'MM/dd/yyyy')
                                : '-'}
                            </span>
                          </span>
                        </div>

                        <div className="w-1/3 flex-shrink-0 flex flex-col gap-2">
                          <h3 className="text-heading-md font-semibold text-neutral-dark">
                            Completed Date
                          </h3>
                          <span className="text-neutral-secondary text-base">
                            {currentData?.completedDate
                              ? toUSDateFormat(currentData?.completedDate)
                              : '-'}
                          </span>
                        </div>
                        <div className="w-1/3 flex-shrink-0 flex flex-col gap-2">
                          <h3 className="text-heading-md font-semibold text-neutral-dark">
                            Last Modified By
                          </h3>
                          <span className="text-neutral-secondary text-base">
                            {currentData?.lastModifiedBy || '-'}
                          </span>
                        </div>
                        <div className="w-1/3 flex-shrink-0 flex flex-col gap-2">
                          <h3 className="text-heading-md font-semibold text-neutral-dark">
                            Last Modified Date
                          </h3>
                          <span className="text-neutral-secondary text-base">
                            {currentData?.lastModifiedDate
                              ? toUSDateFormat(currentData?.lastModifiedDate)
                              : '-'}
                          </span>
                        </div>
                      </div>
                      <Button
                        className={cn(
                          'z-10 flex items-center justify-center rounded-full',
                          'right-0',
                          !canScrollRight && 'invisible pointer-events-none'
                        )}
                        variant="icon"
                        onClick={scrollRight}
                      >
                        <FontAwesomeIcon
                          icon={faChevronRight}
                          className="w-4 h-4 text-neutral-secondary"
                        />
                      </Button>
                    </div>
                    <div className="flex flex-col gap-2 mb-2">
                      <h3 className="text-heading-md text-neutral-dark font-semibold">
                        Reason to create SDOH
                      </h3>

                      <span className="text-neutral-secondary text-base">
                        {currentData?.reasonToCreateSDOH || '-'}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2 mb-2">
                      <h3 className="text-heading-md text-neutral-dark font-semibold">
                        Referral Note
                      </h3>

                      <span
                        className="text-neutral-secondary text-base"
                        style={{
                          overflowWrap: 'break-word',
                          wordBreak: 'break-all',
                        }}
                      >
                        {[referralNotes?.[0]?.note].join(' ')?.trim() || '-'}
                      </span>
                      {Number(referralNotes?.length) > 1 && (
                        <ReferralNotesHistory notes={referralNotes || []} />
                      )}
                    </div>

                    <div>
                      <h3 className="text-heading-md text-neutral-dark font-semibold mb-2">
                        Community Based Organization
                      </h3>
                      {socialDeterminantReferralsQuery.isLoading ||
                      socialDeterminantReferralsQuery.isFetching ? (
                        <div className="bg-light-warm-grey dark:bg-gray-700 h-[200px] w-full my-4 rounded-md"></div>
                      ) : sortedReferrals?.length > 0 ? (
                        <div className="space-y-6">
                          {sortedReferrals.map((item) => (
                            <ReferralCard
                              key={item.id}
                              determinant={selectedData}
                              referral={item}
                            />
                          ))}
                        </div>
                      ) : (
                        <Placeholder
                          description="No referrals created yet."
                          actionLabel="Add referrals"
                          actionOnClick={() => setDialog({ open: true })}
                        />
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
      {currentData && (
        <MemoizedAddReferralDialog
          determinant={currentData}
          open={dialog.open}
          onOpenChange={(open) =>
            setDialog({ ...dialog, open, defaultValues: undefined })
          }
          defaultValues={dialog.defaultValues}
        />
      )}

      <MemoizedAddSocialDeterminant
        onSuccess={({ action, formValues }) => {
          setSelectedData(sortedDeterminants?.[0])
          resetScroll()

          if (action === 'UPDATE' && formValues?.referralStatus === 'Void') {
            // remove hash
            window.history.replaceState(
              null,
              '',
              window.location.pathname + window.location.search
            )
          }
        }}
        focusTarget={determineDialog.focusTarget}
        pendingMedicalNeeds={pendingMedicalNeeds}
        open={determineDialog.open}
        onOpenChange={(open) => {
          setDetermineDialog({ ...determineDialog, open })
        }}
        defaultValues={determineDialog.defaultValues}
        determinantTypeOptions={picklist.map(checkOptionValidation) || []}
      />
    </>
  )
}

export default SocialDeterminantsPage

