'use client'
import { useContainer } from '@/hooks/useContainer'
import { useMedication } from '@/hooks/useMedication'
import {
  buildMedicationPayload,
  cn,
  generateBasePayload,
  transformMedicationPayloadFromSF,
} from '@/libs/utils'
import { useWorkplanChecklistQuery } from '@/services/workplan-checklist-query'
import { Medication, MedicationStatement } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
// import {
//   faArrowsLeftRight,
//   faFileImport,
//   faFilter,
//   faInfoCircle,
//   faLeftRight,
//   faPlus,
//   faRightLeft,
// } from '@fortawesome/pro-regular-svg-icons'
// import { faCircleCheck } from '@fortawesome/pro-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import {
//   Button,
//   CardBanner,
//   CardContainer,
//   Checkbox,
//   Chip,
//   Drawer,
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
//   HintComponent,
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
//   useToast,
// } from '@monogram/ui'
import { useMutation } from '@tanstack/react-query'
import { format } from 'date-fns'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { lazy, useEffect, useRef, useState } from 'react'
import ImportMedication from './_section-components/import-medication'
import MoveMedication from './_section-components/move-medication'
import PageTitle from './_section-components/page-title'
import RightSection from './_section-components/right-section'
import ImportMedicationRestrictionDialog from '../medication-management/import-medication-restriction-dialog'
import { useSiteState } from '@/providers/site-provider'
import { PageHeader } from '../page-header'
import { TextHint } from '../text-hint'
import { DropdownMenuSeparator } from '@radix-ui/react-dropdown-menu'
import { PageHeaderInfo } from '../page-header/info'

const MedicationList = lazy(
  () => import('@/components/medication-management/medication-list')
)
const EditMedication = lazy(
  () => import('@/components/medication-management/edit-medication')
)
function MedicationListPage() {
  const { featureFlags } = useSiteState()
  const [savedData, setSavedData] = useState<MedicationStatement[]>([])
  const [selectedData, setSelectedData] = useState<MedicationStatement | null>(
    null
  )
  const [isMoving, setIsMoving] = useState(false)
  const [isMoveMedOpen, setIsMoveMedOpen] = useState(false)

  const searchParams = useSearchParams()
  const sfVisitId = searchParams.get('sfvisit')
  const workplanChecklistQuery = useWorkplanChecklistQuery(
    {
      sfVisitId,
    },
    {
      enabled: !!sfVisitId,
    }
  )

  const task = workplanChecklistQuery.data?.checklist.find((item) => {
    return (
      (item.slug.includes('complete-medication-review') ||
        item.slug.includes('complete-medication-reconciliation')) &&
      item.status === 'New'
    )
  })

  const updateTaskStatus = async (
    taskId: string,
    status: string,
    reason?: string
  ) => {
    return fetch(`/api/workplan/checklist`, {
      method: 'POST',
      body: JSON.stringify([
        {
          id: taskId,
          status: status,
          unableToCompleteReason: status === 'Not Complete' ? reason : null,
        },
      ]),
    }).then((res) => res.json())
  }

  const pharmacyClaimRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()
  const {
    isPending,
    profile,
    activeMeds,
    patientId,
    athenaMeds,
    medToReconcile,
    encounterId,
    athenaMedsNeedToReconcile,
    data,
    pharmacyClaimMeds,
    redisNeedToImport,
    incompatibleMeds,
    missingRequiredFields,
    refetch,
  } = useMedication({ savedData })

  const {
    data: saveData,
    error: saveError,
    mutate,
    isPending: isSavePending,
  } = useMutation({
    mutationFn: (payload: any) =>
      fetch('/api/save-medications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }).then((res) => res.json()),
    mutationKey: ['medication-upsert'],
    onSuccess: (data) => {
      toast({
        title: 'Success',
        description: 'Medication updated successfully',
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
      handleUpdated(selectedData!)
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to upsert medication',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    },
  })

  const { mutate: pushMedication, isPending: isPushingMedication } =
    useMutation({
      mutationFn: async () => {
        const rxNorms = activeMeds
          .map((med) => med.medication?.rxNormCode)
          .filter(Boolean)
        const medRes = await fetch(
          `/api/medications-search?rxNormCode=${rxNorms.join(',')}&limit=1000`
        )
        const meds = await medRes.json()
        const additionalData = activeMeds
          .filter((e) => !e.newlyCreated && !e.newlyUpdated)
          .map(
            (med) =>
              transformMedicationPayloadFromSF(
                med,
                patientId!,
                profile!,
                encounterId,
                meds.find(
                  (e: Medication) => e.rxNormCode === med.medication?.rxNormCode
                )
              ).medicationRequest
          )
        const res = await fetch(
          '/api/import-medications?patientId=' + patientId,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              additionalData,
            }),
          }
        ).then((res) => res.json())

        if (res.statusCode == 200 && task) {
          updateTaskStatus(task.id, 'Completed')
            .then((res) => {
              if (!res?.[0].save) {
                throw new Error('Failed to update workplan step')
              }

              workplanChecklistQuery.refetch()
              return res
            })
            .catch(() => {
              toast({
                description: 'Failed to update workplan step',
                variant: 'destructive',
                className: 'flex justify-start items-start p-4 space-x-2',
                duration: 3000,
              })
            })
        }

        return res
      },
      mutationKey: ['medication-import'],
      onSuccess: (data) => {
        toast({
          title: data.statusCode != 200 ? 'Error' : 'Success',
          description:
            data.statusCode != 200
              ? data.errorMessage || 'Failed to import medication'
              : 'Medications imported successfully',
          variant: data.statusCode != 200 ? 'destructive' : 'success',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 15000,
          action: featureFlags?.ENABLE_DEBUG_MEDICATION ? (
            <a
              className="button button--outline"
              href={`/api/import-medications/download-api-spec?patientId=${patientId}`}
            >
              Download Full Response
            </a>
          ) : undefined,
        })
        setSavedData([])
        refetch()
      },
    })

  const editMedicationDrawerRef = useRef<{ reset: () => void }>(null)
  const [viewMode, setViewMode] = useState<'normal' | 'reconcile'>('normal')
  const [editMedicationOpen, setEditMedicationOpen] = useState(false)
  const [action, setAction] = useState<'add' | 'edit'>('add')
  const { isScrolled, handleScroll } = useContainer()

  const toggleEditMedication = (
    action: 'add' | 'edit',
    medication?: MedicationStatement
  ) => {
    setAction(action)
    setSelectedData(medication || null)
    setEditMedicationOpen(true)
  }

  const toggleViewMode = () => {
    if (viewMode === 'normal') {
      setViewMode('reconcile')
    } else {
      setViewMode('normal')
    }
  }

  const handleUpdated = (data: MedicationStatement) => {
    data.needToReconcile = false
    if (data.entryId || data.id || data.newlyCreated) {
      data.newlyUpdated = true
      data.newlyCreated = false
    } else {
      data.newlyCreated = true
    }
    const temp = [...savedData]
    if (action === 'add') {
      temp.unshift({ ...data, isValidMedId: !!data.medication?.athenaMedId })
      setSavedData(temp)
    } else {
      const index = temp.findIndex((med) => {
        if (med.medication?.customMedication) {
          return (
            med.medicationRequest?.customMedicationId ===
            data.medicationRequest?.customMedicationId
          )
        }
        if (med.entryId) {
          return med.entryId === data.entryId
        }
        return med.medication?.id === data.medication?.id
      })
      if (index === -1) {
        temp.push({ ...data })
      } else {
        temp[index] = { ...data }
      }
      setSavedData(temp)
    }
    setEditMedicationOpen(false)
    setIsMoveMedOpen(false)
    setSelectedData((old) => null)
  }

  const onMoveMedicationInitiate = (
    med: MedicationStatement,
    status: string
  ) => {
    setAction('edit')
    setSelectedData({ ...med, status })
    if (status === 'HISTORIC') {
      setIsMoveMedOpen(true)
    } else {
      handleMoveMedication({}, { ...med, status })
    }
  }

  const handleMoveMedication = async (
    data: {
      stopDate?: string
      stopReason?: string
    },
    selected?: MedicationStatement
  ) => {
    setIsMoving(true)
    const basePayload = await generateBasePayload(
      selected || selectedData!,
      {
        ...data,
        status: [{ id: selected?.status || selectedData?.status }],
        encounterId,
      },
      patientId!,
      profile
    )
    const payload = buildMedicationPayload(basePayload, profile!.id)
    setSelectedData(
      (old) =>
        ({
          ...old,
          medicationRequest: {
            ...old?.medicationRequest,
            customMedicationId: basePayload?.customMedicationId,
            status: basePayload.status,
          },
          medicationDosage: {
            ...old?.medicationDosage,
            stopDate: data.stopDate,
            stopReason: data.stopReason,
          },
        }) as MedicationStatement
    )
    mutate(payload)
    setIsMoving(false)
  }

  useEffect(() => {
    if (!editMedicationOpen) {
      editMedicationDrawerRef.current?.reset()
      setSelectedData(null)
    }
  }, [editMedicationOpen])

  if (isPending) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  const lastUpdated = activeMeds?.[0]?.medicationDosage?.lastModifiedDate
    ? format(
        new Date(activeMeds?.[0]?.medicationDosage?.lastModifiedDate || ''),
        'MM/dd/yyyy'
      )
    : '-'
  const lastUpdatedBy =
    activeMeds?.[0]?.medicationDosage?.lastModifiedByUserName || '-'

  return (
    <div
      className="flex flex-row-reverse gap-4 overflow-x-hidden overflow-y-auto scroll-hide"
      style={{
        height: 'calc(100vh - var(--patient-banner-height))',
      }}
    >
      <Drawer
        direction="right"
        open={editMedicationOpen}
        onOpenChange={setEditMedicationOpen}
      >
        <EditMedication
          ref={editMedicationDrawerRef}
          key={`edit-med`}
          data={selectedData}
          activeMeds={[...activeMeds, ...pharmacyClaimMeds]}
          onUpdated={handleUpdated}
          onCancel={() => setEditMedicationOpen(false)}
          asChild
          isOpen={editMedicationOpen}
          action={action}
          title="Edit Medication"
        />
      </Drawer>
      <MoveMedication
        isLoading={isSavePending || isMoving}
        onSubmit={(data) => {
          handleMoveMedication(data)
        }}
        onCancel={() => setIsMoveMedOpen(false)}
        status={selectedData?.status || 'HISTORIC'}
        open={isMoveMedOpen}
      />
      <div
        className={cn([
          'transition-all duration-100 w-[350px] flex flex-col gap-4',
          viewMode === 'reconcile' && 'w-0',
          'h-full overflow-y-auto',
          // sfVisitId && 'h-full overflow-y-auto',
        ])}
      >
        <div className="sticky top-0 bg-site-background flex flex-col gap-4 h-max">
          <RightSection
            incompatibleMedCount={incompatibleMeds.length}
            missingRequiredFieldsCount={missingRequiredFields.length}
            countToImport={redisNeedToImport}
            countToReconcile={medToReconcile}
            onImport={() => pushMedication()}
            isLoading={isPushingMedication}
            lastUpdated={
              activeMeds?.[0]?.medicationDosage?.lastModifiedDate
                ? format(
                    new Date(
                      activeMeds?.[0]?.medicationDosage?.lastModifiedDate || ''
                    ),
                    'MM/dd/yyyy'
                  )
                : '-'
            }
            lastUpdatedBy={
              activeMeds?.[0]?.medicationDosage?.lastModifiedByUserName || '-'
            }
          />
          {
            // <MedicationActionCard />
          }
        </div>
      </div>
      <div
        id="page-container"
        onScroll={handleScroll}
        className="relative group flex-1 flex flex-col gap-4 overflow-y-auto scroll-hide scroll-smooth"
        data-parent-scroll={isScrolled}
      >
        {featureFlags?.ENABLE_NEW_PAGE_HEADER ? (
          <PageHeader
            title="Current Medications"
            leftComponent={
              viewMode === 'normal' && (
                <Button
                  variant="tertiary"
                  className="w-[32px]"
                  onClick={() => toggleEditMedication('add')}
                >
                  <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                </Button>
              )
            }
            rightComponent={
              <>
                {viewMode === 'reconcile' && (
                  <div className="flex items-center gap-2 mr-2">
                    <ImportMedicationRestrictionDialog
                      isIncompatibleMedPresent={incompatibleMeds.length > 0}
                      isMissingRequiredFieldsPresent={
                        missingRequiredFields.length > 0 || medToReconcile > 0
                      }
                    />

                    <ImportMedication
                      isLoading={isPushingMedication}
                      onSubmit={() => pushMedication()}
                      triggerDisabled={
                        medToReconcile > 0 ||
                        incompatibleMeds.length > 0 ||
                        missingRequiredFields.length > 0
                        // ||
                        // (medToReconcile == 0 && redisNeedToImport == 0)
                      }
                    />
                  </div>
                )}
                <Button
                  variant="tertiary"
                  className="w-[32px]"
                  onClick={() => toggleViewMode()}
                >
                  <FontAwesomeIcon icon={faRightLeft} className="w-3 h-3" />
                </Button>
                {
                  // TODO: implement filters logic
                  // <DropdownMenu modal={false}>
                  //   <DropdownMenuTrigger asChild>
                  //     <Button variant="tertiary" className="pr-2">
                  //       <FontAwesomeIcon icon={faFilter} className="w-3 h-3" />
                  //       <Chip variant="info">2</Chip>
                  //     </Button>
                  //   </DropdownMenuTrigger>
                  //   <DropdownMenuContent align="end">
                  //     <DropdownMenuItem
                  //       className={cn(
                  //         'text-neutral-secondary !opacity-100 font-medium pb-1 cursor-default pl-1 text-[12px]'
                  //       )}
                  //       disabled
                  //     >
                  //       Filter by
                  //     </DropdownMenuItem>
                  //
                  //     <DropdownMenuItem>
                  //       <Checkbox label="Pending reconciliation" />
                  //     </DropdownMenuItem>
                  //     <DropdownMenuItem>
                  //       <Checkbox label="Dosage incomplete" />
                  //     </DropdownMenuItem>
                  //     <DropdownMenuSeparator className="border-t border-neutral-border w-full my-1" />
                  //     <DropdownMenuItem>Clear all filters</DropdownMenuItem>
                  //   </DropdownMenuContent>
                  // </DropdownMenu>
                }

                <PageHeaderInfo>
                  <HintComponent
                    className="whitespace-nowrap"
                    title={`Last import done on ${lastUpdated} by ${lastUpdatedBy}`}
                  />
                </PageHeaderInfo>
              </>
            }
          />
        ) : (
          <PageTitle
            title="Current Medications"
            actionComponent={
              <div className="flex gap-4 items-center">
                {viewMode === 'reconcile' && (
                  <>
                    {/* {(!!incompatibleMeds.length ||
                    !!medToReconcile ||
                    !!missingRequiredFields.length) && ( */}
                    <ImportMedicationRestrictionDialog
                      isIncompatibleMedPresent={incompatibleMeds.length > 0}
                      isMissingRequiredFieldsPresent={
                        missingRequiredFields.length > 0 || medToReconcile > 0
                      }
                    />
                    {/* )} */}
                    <ImportMedication
                      isLoading={isPushingMedication}
                      onSubmit={() => pushMedication()}
                      triggerDisabled={
                        medToReconcile > 0 ||
                        incompatibleMeds.length > 0 ||
                        missingRequiredFields.length > 0
                        // ||
                        // (medToReconcile == 0 && redisNeedToImport == 0)
                      }
                    />
                  </>
                )}
                <Button
                  variant="outline"
                  className="bg-white"
                  onClick={() => toggleViewMode()}
                >
                  {viewMode === 'normal'
                    ? 'Compare all medications'
                    : 'Show default view'}
                </Button>

                {viewMode === 'normal' && (
                  <Button
                    variant="primary"
                    onClick={() => toggleEditMedication('add')}
                  >
                    Add Medication
                  </Button>
                )}
              </div>
            }
          />
        )}
        <div
          className={cn([
            'grid grid-cols-1 gap-4',
            viewMode == 'reconcile' &&
              'grid-cols-2 max-h-[calc(100vh-232px)] -mt-4 overflow-y-auto',
          ])}
        >
          <div
            className={cn([
              'flex flex-1 flex-col gap-4',
              viewMode == 'reconcile' && 'order-2 flex flex-col grid-rows-3',
            ])}
          >
            <div className="absolute -top-20" id="active-medications"></div>

            <CardContainer
              title=""
              className={cn([
                '-mt-4',
                viewMode == 'reconcile' && 'mt-0 max-h-max',
                pharmacyClaimMeds?.length < 2
                  ? 'row-span-2'
                  : pharmacyClaimMeds?.length > 2
                  ? 'row-span-1'
                  : 'row-span-1',
              ])}
            >
              <div className="-mt-2 mb-4 flex gap-3 items-center">
                <Image
                  src="/images/sf-logo.png"
                  alt="salesforce"
                  height={36}
                  width={51}
                  quality={100}
                />
                <h1 className="text-heading-md text-dark-green font-semibold">
                  Active medications
                </h1>
                <Chip variant="info">{activeMeds?.length || 0}</Chip>
                <span className="text-xs text-right flex-1 text-neutral-secondary">
                  (with full dosage info)
                </span>
              </div>
              {activeMeds && activeMeds.length > 0 ? (
                <div
                  className={cn([
                    'flex flex-col gap-2 w-full text-card-foreground rounded-[4px] ',
                    viewMode == 'reconcile' &&
                      'flex-1 overflow-y-auto max-h-max',
                  ])}
                >
                  <MedicationList
                    medications={activeMeds || []}
                    onItemEdit={(med) => toggleEditMedication('edit', med)}
                    onItemMove={(med, status) => {
                      onMoveMedicationInitiate(med, status)
                    }}
                    isLoading={isSavePending || isMoving}
                  />
                </div>
              ) : (
                <div className="mt-8">
                  <div className="flex flex-col gap-4 py-6 items-center">
                    <FontAwesomeIcon
                      icon={faFileCircleInfo}
                      className="text-meduim-warm-grey w-8 h-8"
                    />
                    <span className="text-neutral-dark">
                      No medication found.
                    </span>
                  </div>
                </div>
              )}
            </CardContainer>
            {viewMode == 'normal' && (
              <>
                <div
                  className="relative -top-8"
                  id="pharmacy-claim-medications"
                >
                  {/* <div className="absolute -top-20"></div> */}
                </div>

                <div className="border-t border-border-secondary w-full -mt-4" />
                {medToReconcile > 0 && (
                  <CardBanner
                    variant="warning"
                    title="Medications to be reconciled."
                    description=""
                    content={
                      <div className="flex flex-col gap-2">
                        <span>
                          Medications with following statuses{' '}
                          <Chip variant="surfaceWarning">
                            Dosage incomplete
                          </Chip>{' '}
                          <Chip variant="surfaceWarning">
                            Pending reconciliation
                          </Chip>{' '}
                          need to be reconciled.
                        </span>
                        <span>
                          These records are either not recorded in Salesforce or
                          incomplete entries.
                        </span>
                      </div>
                    }
                  />
                )}
              </>
            )}
            <CardContainer title="">
              <div
                className={cn([
                  '-mt-2 mb-4 flex gap-3 items-center',
                  viewMode == 'reconcile' && 'max-h-max',
                ])}
              >
                <FontAwesomeIcon
                  icon={faFileImport}
                  className="w-5 h-5 text-info-text"
                />
                <h1 className="text-heading-md text-dark-green font-semibold">
                  Pharmacy claim medications
                </h1>
                <Chip variant="surfaceWarning">
                  {pharmacyClaimMeds?.length || 0}
                </Chip>
                <span className="text-xs flex-1 text-right text-neutral-secondary">
                  external/incomplete entries
                </span>
              </div>

              {pharmacyClaimMeds && pharmacyClaimMeds.length > 0 ? (
                <div
                  ref={pharmacyClaimRef}
                  className="flex flex-col gap-2 w-full text-card-foreground rounded-[4px] max-h-[600px] overflow-y-auto"
                >
                  {/* component */}
                  <MedicationList
                    medications={pharmacyClaimMeds || []}
                    onItemEdit={(med) => toggleEditMedication('edit', med)}
                    onItemMove={(med, status) => {
                      onMoveMedicationInitiate(med, status)
                    }}
                    isLoading={isSavePending || isMoving}
                  />
                </div>
              ) : (
                <div className="mt-8">
                  <div className="flex flex-col gap-4 py-6 items-center">
                    <FontAwesomeIcon
                      icon={faCircleCheck}
                      className="text-light-green w-8 h-8"
                    />
                    <span className="text-neutral-dark">
                      All records are reconciled
                    </span>
                  </div>
                </div>
              )}
            </CardContainer>
          </div>

          {viewMode == 'normal' && (
            <div className="relative -top-8" id="athena-medications">
              {/* <div className="absolute -top-20"></div> */}
            </div>
          )}

          <CardContainer
            title=""
            className={cn([
              '-mt-4 h-max',
              viewMode == 'reconcile' &&
                'order-1 sticky top-0  max-h-[calc(100vh-232px)] overflow-y-auto',
            ])}
          >
            <div className="-mt-2 mb-4 flex gap-3 items-center">
              <Image
                src="/images/athena-logo.png"
                alt="athena"
                height={36}
                width={114}
                quality={40}
              />
              <h1 className="text-heading-md text-dark-green font-semibold">
                Athena medications
              </h1>
              <Chip variant="surfaceWarning">
                {(viewMode == 'reconcile'
                  ? athenaMeds?.length
                  : athenaMedsNeedToReconcile?.length) || 0}
              </Chip>
              <span className="text-xs text-right flex-1 text-neutral-secondary">
                {viewMode == 'reconcile'
                  ? 'All meds in Athena'
                  : 'Showing medications to reconcile'}
              </span>
            </div>
            {data && data?.athenaRecords?.length > 0 && (
              <div
                className={cn([
                  'flex flex-col gap-2 w-full text-card-foreground rounded-[4px] max-h-[600px] overflow-y-scroll',
                  viewMode == 'reconcile' &&
                    'max-h-[calc(100vh-316px)] overflow-y-auto',
                ])}
              >
                {/* component */}
                <MedicationList
                  medications={
                    (viewMode == 'reconcile'
                      ? athenaMeds
                      : athenaMedsNeedToReconcile) || []
                  }
                  onItemMove={(med, status) => {
                    onMoveMedicationInitiate(med, status)
                  }}
                  onItemEdit={(med) => toggleEditMedication('edit', med)}
                  isLoading={isSavePending || isMoving}
                />
              </div>
            )}{' '}
            {((athenaMedsNeedToReconcile?.length == 0 &&
              viewMode != 'reconcile') ||
              athenaMeds?.length == 0) && (
              <div className="mt-8">
                <div className="flex flex-col gap-4 py-6 items-center">
                  <FontAwesomeIcon
                    icon={faCircleCheck}
                    className="text-light-green w-8 h-8"
                  />
                  <span className="text-neutral-dark">
                    All records are reconciled
                  </span>
                </div>
              </div>
            )}
          </CardContainer>
        </div>
      </div>
    </div>
  )
}

export default MedicationListPage

