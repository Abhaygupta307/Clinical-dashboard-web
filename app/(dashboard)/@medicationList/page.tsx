'use client'
import { useMedication } from '@/hooks/useMedication'
import {
  buildMedicationPayload,
  cn,
  generateBasePayload,
  transformMedicationPayloadFromSF,
} from '@/libs/utils'
import { MedicationStatement } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
// import { faFileImport } from '@fortawesome/pro-regular-svg-icons'
// import { faCircleCheck } from '@fortawesome/pro-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  Button,
  CardBanner,
  CardContainer,
  Chip,
  Drawer,
  useToast,
} from '@monogram/ui'
import { useMutation } from '@tanstack/react-query'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import ImportMedication from './_components/import-medication'
import RightSection from './_components/right-section'
import MoveMedication from './_components/move-medication'

const MedicationList = dynamic(
  () => import('@/components/medication-management/medication-list'),
  {
    ssr: false,
  }
)
const EditMedication = dynamic(
  () => import('@/components/medication-management/edit-medication'),
  {
    ssr: false,
  }
)
function MedicationListPage() {
  const [savedData, setSavedData] = useState<MedicationStatement[]>([])
  const [selectedData, setSelectedData] = useState<MedicationStatement | null>(
    null
  )
  const [isMoveMedOpen, setIsMoveMedOpen] = useState(false)
  const pharmacyClaimRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()
  const {
    isPending,
    profile,
    activeMeds,
    patientId,
    athenaMeds,
    medToReconcile,
    athenaMedsNeedToReconcile,
    data,
    pharmacyClaimMeds,
    redisNeedToImport,
    encounterId,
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
      mutationFn: () => {
        const additionalData = activeMeds
          .filter((e) => !e.newlyCreated && !e.newlyUpdated)
          .map(
            (med) =>
              transformMedicationPayloadFromSF(
                med,
                patientId!,
                profile!,
                encounterId
              ).medicationRequest
          )
        return fetch('/api/import-medications?patientId=' + patientId, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            additionalData,
          }),
        }).then((res) => res.json())
      },
      mutationKey: ['medication-import'],
      onSuccess: (data) => {
        if (data.statusCode)
          toast({
            title: data.statusCode === 200 ? 'Success' : 'Error',
            description:
              data.statusCode === 200
                ? 'Medications imported successfully'
                : data.errorLogs?.[0]?.Error_Message__c ||
                  data.message ||
                  'Failed to import medication',
            variant: data.statusCode === 200 ? 'success' : 'destructive',
            className: 'flex justify-start items-start p-4 space-x-2',
            duration: 3000,
          })
        setSavedData([])
        refetch()
      },
    })

  const editMedicationDrawerRef = useRef<{ reset: () => void }>(null)
  const [viewMode, setViewMode] = useState<'normal' | 'reconcile'>('normal')
  const [editMedicationOpen, setEditMedicationOpen] = useState(false)
  const [action, setAction] = useState<'add' | 'edit'>('add')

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
    if (data.entryId || data.id) {
      data.newlyUpdated = true
    } else {
      data.newlyCreated = true
    }
    const temp = [...savedData]
    if (action === 'add') {
      temp.unshift({ ...data })
      setSavedData(temp)
    } else {
      const index = temp.findIndex((med) => {
        if (med.entryId) {
          return med.entryId === data.entryId
        }
        return med.medication?.id === data.medication?.id
      })

      if (index === -1) {
        temp.unshift({ ...data })
      } else {
        temp[index] = { ...data }
      }
      setSavedData(temp)
    }
    setEditMedicationOpen(false)
    setIsMoveMedOpen(false)
  }

  const onMoveMedicationInitiate = (
    med: MedicationStatement,
    status: string
  ) => {
    setSelectedData({ ...med, status })
    setIsMoveMedOpen(true)
  }
  const handleMoveMedication = async (data: {
    stopDate: string
    stopReason: string
  }) => {
    const basePayload = await generateBasePayload(
      selectedData!,
      { ...data, status: [{ id: selectedData?.status }], encounterId },
      patientId!,
      profile
    )
    const payload = buildMedicationPayload(basePayload, profile!.id)
    mutate(payload)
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

  return (
    <div className="flex flex-row-reverse gap-4 h-[calc(100vh-130px)] overflow-x-hidden overflow-y-scroll scroll-hide">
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
          action={action}
          title="Edit Medication"
        />
      </Drawer>
      <MoveMedication
        isLoading={isSavePending}
        onSubmit={(data) => {
          handleMoveMedication(data)
        }}
        onCancel={() => setIsMoveMedOpen(false)}
        status={selectedData?.status || 'HISTORIC'}
        open={isMoveMedOpen}
      />
      <div
        className={cn([
          'transition-all duration-100 w-[310px]',
          viewMode === 'reconcile' && 'w-0',
        ])}
      >
        <RightSection
          countToImport={redisNeedToImport}
          countToReconcile={medToReconcile}
          onImport={() => pushMedication()}
          isLoading={isPushingMedication}
        />
      </div>
      <div className="relative flex-1 flex flex-col gap-4 overflow-y-scroll scroll-hide scroll-smooth">
        <div className="w-full flex sticky justify-between top-0 pb-4 items-center bg-site-background">
          <h1 className="text-heading-md text-neutral-dark font-semibold">
            Current Medications
          </h1>
          <div className="flex gap-4 items-center">
            {viewMode === 'reconcile' && (
              <ImportMedication
                isLoading={isPushingMedication}
                onSubmit={() => pushMedication()}
                triggerDisabled={
                  medToReconcile > 0 ||
                  (medToReconcile == 0 && redisNeedToImport == 0)
                }
              />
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
        </div>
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
                <h1 className="text-heading-md text-neutral-dark font-semibold">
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
                    'flex flex-col gap-2 w-full text-card-foreground rounded-[4px] max-h-[350px] overflow-y-scroll',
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
                    isLoading={isSavePending}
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
                    dismissable={false}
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
                <h1 className="text-heading-md text-neutral-dark font-semibold">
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
                  className="flex flex-col gap-2 w-full text-card-foreground rounded-[4px] max-h-[600px] overflow-y-scroll"
                >
                  {/* component */}
                  <MedicationList
                    medications={pharmacyClaimMeds || []}
                    onItemEdit={(med) => toggleEditMedication('edit', med)}
                    onItemMove={(med, status) => {
                      onMoveMedicationInitiate(med, status)
                    }}
                    isLoading={isSavePending}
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
              <h1 className="text-heading-md text-neutral-dark font-semibold">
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
                  isLoading={isSavePending}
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
