import { useUrls } from '@/hooks/useUrls'
import { toUSDateFormat } from '@/libs/utils'
import { SocialDeterminant, SocialDeterminantReferral } from '@/types/data'
import {
  faArrowUpRightFromSquare,
  faEllipsis,
} from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DropdownMenuSeparator } from '@radix-ui/react-dropdown-menu'
import { format } from 'date-fns'
import { useEffect, useState } from 'react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../ui/accordion'
import AddReferralDialog from './dialogs/add-referral-dialog'
import { ReferralStatusBadge } from './referral-status-badge'

const DROPDOWN_OPTIONS = [
  { label: 'Mark as', value: null, isHeader: true },
  { label: 'Pending', value: 'Pending' },
  { label: 'Receiving services', value: 'Receiving Services' },
  { label: 'Did not qualify', value: 'Did Not Qualify' },
  { label: 'Unable to reach member', value: 'Unable to Reach Member' },
  { label: 'Patient declined', value: 'Patient Declined' },
  { label: 'Void', value: 'Void' },
]

interface Props {
  determinant: SocialDeterminant | undefined
  referral: SocialDeterminantReferral
}

const dateTimeFormat = (date: Date) => format(date, 'MM/dd/yyyy hh:mm a')

export const ReferralCard = ({ determinant, referral }: Props) => {
  const { sfUrl } = useUrls()
  const [dialog, setDialog] = useState<{
    open: boolean
    defaultValues?: Record<string, any>
    focusTarget?: string
  }>({
    open: false,
    defaultValues: undefined,
    focusTarget: undefined,
  })
  const [dropdownOpen, setDropdownOpen] = useState(false)
  useEffect(() => {
    if (!dropdownOpen) return

    const handleScrollClose = (e: Event) => {
      e.stopPropagation()
      setDropdownOpen(false)
    }

    const parentElement = document.querySelector('[data-parent-scroll]')

    if (parentElement) {
      parentElement.addEventListener('scroll', handleScrollClose, {
        capture: true,
      })
    }

    return () => {
      if (parentElement) {
        parentElement.removeEventListener('scroll', handleScrollClose, {
          capture: true,
        })
      }
    }
  }, [dropdownOpen])

  if (!determinant || !referral) return null

  return (
    <>
      <Card className="shadow-none text-neutral-primary">
        <CardHeader className=" flex flex-row items-center h-16 px-4">
          <div className="w-full">
            <h3 className="text-lg font-semibold">
              {referral.nameLarge || referral.name}
            </h3>
          </div>
          <DropdownMenu
            modal={false}
            open={dropdownOpen}
            onOpenChange={setDropdownOpen}
          >
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-8 h-8 bg-white">
                <FontAwesomeIcon icon={faEllipsis} className="w-4 h-4" />
                <span className="sr-only">Actions</span>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              className="max-h-[300px] overflow-auto"
              align="end"
              sideOffset={-8}
              alignOffset={5}
            >
              <DropdownMenuItem
                className="text-neutral-dark cursor-pointer h-8 p-[6px] pl-2"
                onSelect={() => {
                  setDialog({
                    open: true,
                    defaultValues: referral,
                  })
                }}
              >
                Edit
              </DropdownMenuItem>

              <DropdownMenuItem
                className="text-neutral-dark cursor-pointer h-8 p-[6px] pl-2"
                onSelect={() => {
                  setDialog({
                    open: true,
                    defaultValues: referral,
                    focusTarget: 'referralNotes',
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
                      setDialog({
                        open: true,
                        defaultValues: {
                          ...referral,
                          referralOutcome: option.value,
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
                  href={sfUrl.socialDeterminantReferral(
                    referral?.id || '',
                    referral.patientId || ''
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
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-3 gap-4 p-4">
            <div className="space-y-1.5">
              <p className="font-semibold">Referral Outcome</p>
              <ReferralStatusBadge status={referral.referralOutcome} />
            </div>
            <div className="space-y-1.5">
              <p className="font-semibold">Due Date</p>
              <p className="text-neutral-secondary">
                {toUSDateFormat(referral.dueDate)}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-semibold">Last modified by</p>
              <p className="text-neutral-secondary">
                {referral?.lastModifiedBy},{' '}
                {dateTimeFormat(new Date(referral.lastModifiedDate))}
              </p>
            </div>
          </div>
          <div className="space-y-1.5 p-4">
            <p className="font-semibold">Referral Note</p>
            <p
              className="text-neutral-secondary"
              style={{
                overflowWrap: 'break-word',
                wordBreak: 'break-all',
              }}
            >
              {referral.referralNotes || '-'}
            </p>
          </div>

          <div className="p-4">
            <Accordion type="single" collapsible>
              <AccordionItem value="1">
                <AccordionTrigger>More details</AccordionTrigger>
                <AccordionContent className="p-4 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <p className="font-semibold">Date of referral</p>
                      <p className="text-neutral-secondary">
                        {toUSDateFormat(referral.dateOfReferral)}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-semibold">Created by</p>
                      <p className="text-neutral-secondary">
                        {referral?.createdBy},{' '}
                        {dateTimeFormat(new Date(referral.createdDate))}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-semibold">
                      Organization Address and Contact Info
                    </p>
                    <p
                      className="text-neutral-secondary"
                      style={{
                        overflowWrap: 'break-word',
                        wordBreak: 'break-all',
                      }}
                    >
                      {referral.organizationAddressAndContactInfo || '-'}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-semibold">
                      Other Organization Address Info
                    </p>
                    <p
                      className="text-neutral-secondary"
                      style={{
                        overflowWrap: 'break-word',
                        wordBreak: 'break-all',
                      }}
                    >
                      {referral.otherOrganizationAddressInfo || '-'}
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </CardContent>
      </Card>

      <AddReferralDialog
        id={referral.id}
        focusTarget={dialog.focusTarget}
        determinant={determinant}
        open={dialog.open}
        onOpenChange={(open) => setDialog({ ...dialog, open })}
        defaultValues={dialog.defaultValues}
      />
    </>
  )
}

