import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import SelectBox from '../ui/select-box'
import { CLINICIAN_WORKING_AS_OPTIONS } from '@/statics/constants'
import { useCallback, useMemo, useState } from 'react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../ui/accordion'
import { useUpdateClinicianWorkingAsMutation } from '@/services/update-clinician'

type Props = {
  defaultRole?: string
  appointmentId: string
  variant?: 'default' | 'compact'
  onSuccess?: (_: { currentStatus: string; nextStatus: string }) => void
  onError?: (error: any) => void
}

export const ClinicianWorkingAsSwitcher = ({
  variant = 'default',
  defaultRole,
  appointmentId,
  onSuccess,
  onError,
}: Props) => {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedRole, setSelectedRole] = useState(defaultRole || '')
  const updateMutation = useUpdateClinicianWorkingAsMutation()

  const handleUpdate = async () => {
    try {
      const nextStatus =
        selectedRole?.replace('Clinician Selected - ', '') || ''

      const res = await updateMutation.mutateAsync({
        role: nextStatus,
        appointmentId,
      })

      if (!res?.save) {
        throw res?.error || 'Failed to update the role'
      }

      setDialogOpen(false)

      if (onSuccess) {
        onSuccess({
          nextStatus: selectedRole || '',
          currentStatus: defaultRole || '',
        })
      }

      toast({
        description: 'User role updated successfully',
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    } catch (error) {
      if (onError) {
        onError(error)
      }
      toast({
        description: 'Failed to update user role.',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    }
  }

  const options = CLINICIAN_WORKING_AS_OPTIONS.filter((item) =>
    item.id.startsWith('Clinician')
  )

  const roleLabel = CLINICIAN_WORKING_AS_OPTIONS.find(
    (item) => item.id === defaultRole
  )?.name

  const sectionLabel = defaultRole?.startsWith('Clinician')
    ? 'Clinician selected'
    : 'System selected'

  const renderContent = useCallback(() => {
    if (variant == 'compact') {
      return (
        <Accordion type="single" collapsible defaultValue="1">
          <AccordionItem value="1">
            <AccordionTrigger>User role selection</AccordionTrigger>
            <AccordionContent className="p-4">
              <CardBanner
                variant="info"
                style="compact"
                description="Please select your role to ensures the visit navigator is tailored to the correct requirements."
              ></CardBanner>

              <div className="border rounded-md overflow-hidden mt-[10px]">
                <Table>
                  <TableBody>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="w-[30%] bg-site-neutral border-b-0 py-0 h-9 font-semibold">
                        {sectionLabel}
                      </TableCell>
                    </TableRow>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="text-md py-0 h-9">
                        <Chip variant="info">{roleLabel || '-'}</Chip>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              <div className="mt-4 flex gap-2">
                {
                  // <Button variant="primary">Proceed with this</Button>
                }
                <Button variant="outline" onClick={() => setDialogOpen(true)}>
                  Change
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )
    }

    return (
      <div>
        <CardBanner
          dismissable={false}
          title="User role selection"
          variant="info"
          description="Please select your role to ensures the visit navigator is tailored to the correct requirements."
          content={
            <div className="space-y-1">
              <p>
                Please select your role to ensures the visit navigator is
                tailored to the correct requirements.
              </p>
              <div className="border rounded-md overflow-hidden">
                <Table>
                  <TableBody>
                    <TableRow className="hover:bg-transparent">
                      <TableCell className="w-[30%] bg-site-neutral border-b-0 py-0 h-9 font-semibold">
                        {sectionLabel}
                      </TableCell>
                      <TableCell className="text-md py-0 h-9">
                        <Chip variant="info">{roleLabel || '-'}</Chip>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>
          }
        />
        <div className="mt-4 flex gap-2">
          {
            // <Button variant="primary">Proceed with this</Button>
          }
          <Button variant="outline" onClick={() => setDialogOpen(true)}>
            Change
          </Button>
        </div>
      </div>
    )
  }, [variant, open, roleLabel])

  return (
    <>
      {renderContent()}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (updateMutation.isPending) return

          if (!open) {
            setSelectedRole(defaultRole || '')
          }
          setDialogOpen(open)
        }}
      >
        <DialogContent className="sm:max-w-md min-w-[640px] p-0 m-0 overflow-hidden gap-0">
          <DialogHeader className="bg-surface-tertiary border-b border-tertiary px-[16px] py-[12px]">
            <DialogTitle className="gap-[4px] flex flex-row items-center text-dark-green">
              <p>User role selection</p>
            </DialogTitle>
          </DialogHeader>
          <div className="p-[16px] space-y-6">
            <SelectBox
              label="Working as"
              options={options.map((item) => ({
                ...item,
                disabled: item.id === defaultRole,
              }))}
              selected={options.filter(
                (item) => item.id?.toLowerCase() === selectedRole?.toLowerCase()
              )}
              onChange={(value) => {
                setSelectedRole(value?.[0]?.id)
              }}
            />
            <CardBanner
              style="compact"
              description="The Visit Navigator will reload according to the selected role. Any progress made so far will be discarded."
              variant="warning"
            />
          </div>
          <DialogFooter className="sm:justify-end px-[16px] py-[14px] border-tertiary border-t">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={updateMutation.isPending}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="primary"
              disabled={
                !selectedRole ||
                selectedRole === defaultRole ||
                updateMutation.isPending
              }
              onClick={handleUpdate}
            >
              {updateMutation.isPending && (
                <Spinner className="w-4 h-4 absolute" />
              )}
              <span
                className={
                  updateMutation.isPending ? 'opacity-0' : 'opacity-100'
                }
              >
                Save selection
              </span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

