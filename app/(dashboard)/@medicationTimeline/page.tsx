'use client'
import { useMedicationTimeline } from '@/hooks/useMedicationTimeline'
import { PatientContext } from '@/providers/patient-provider'
import { MedicationStatement } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { CardContainer, Chip, Drawer } from '@monogram/ui'
import dynamic from 'next/dynamic'
import { useContext, useEffect, useRef, useState } from 'react'
const EditMedication = dynamic(
  () => import('@/components/medication-management/edit-medication'),
  {
    ssr: false,
  }
)
const MedicationList = dynamic(
  () => import('@/components/medication-management/medication-list'),
  {
    ssr: false,
  }
)
function MedicationListPage() {
  const { sfPatientId } = useContext(PatientContext)
  const { historic, reversal, enteredInError, isPending, allMedsList } =
    useMedicationTimeline()
  const editMedicationDrawerRef = useRef<{ reset: () => void }>(null)
  const [editMedicationOpen, setEditMedicationOpen] = useState(false)
  const [action, setAction] = useState<'add' | 'edit'>('add')
  const [selectedData, setSelectedData] = useState<MedicationStatement | null>(
    null
  )
  // const { data, error, isLoading } = useFetch<CurrentMedicationResponse>(
  //   '/api/current-medications?status=HISTORIC,REVERSAL,ENTERED_IN_ERROR&patientId=' +
  //     sfPatientId
  // )

  // const [historic, reversal, enteredInError] = (data?.sfRecords ?? []).reduce(
  //   (acc, medication) => {
  //     if (medication.status === 'HISTORIC') {
  //       acc[0].push(medication)
  //     } else if (medication.status === 'REVERSAL') {
  //       acc[1].push(medication)
  //     } else {
  //       acc[2].push(medication)
  //     }
  //     return acc
  //   },
  //   [[], [], []] as [
  //     MedicationStatement[],
  //     MedicationStatement[],
  //     MedicationStatement[],
  //   ]
  // )

  const toggleEditMedication = (
    action: 'add' | 'edit',
    medication?: MedicationStatement
  ) => {
    setAction(action)
    setSelectedData(medication || null)
    setEditMedicationOpen(true)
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
    <div className="relative flex flex-col gap-4 max-h-[calc(100vh-125px)] overflow-y-scroll scroll-hide scroll-smooth">
      <Drawer
        direction="right"
        open={editMedicationOpen}
        onOpenChange={setEditMedicationOpen}
      >
        <EditMedication
          ref={editMedicationDrawerRef}
          key={`edit-med`}
          data={selectedData}
          activeMeds={allMedsList || []}
          onUpdated={() => {
            setEditMedicationOpen(false)
          }}
          disableAdd={true}
          onCancel={() => setEditMedicationOpen(false)}
          asChild
          action={action}
          title="Edit Medication"
        />
      </Drawer>
      <div className="w-full flex sticky top-0 items-center bg-site-background">
        <h1 className="text-heading-md text-neutral-dark font-semibold">
          Medication Timeline
        </h1>
      </div>
      <div className="absolute -top-20" id="historic"></div>
      <CardContainer title="">
        <div className="-mt-2 mb-4 flex gap-3 items-center">
          <h1 className="text-heading-md text-neutral-dark font-semibold">
            Historic
          </h1>
          <Chip variant="info">{historic?.length || 0}</Chip>
        </div>
        {historic && historic.length > 0 ? (
          <div className="flex flex-col gap-2 w-full text-card-foreground rounded-[4px] max-h-[600px] overflow-y-scroll">
            {/* component */}
            <MedicationList
              medications={historic || []}
              onItemEdit={(med) => toggleEditMedication('edit', med)}
            />
          </div>
        ) : (
          <div className="mt-8">
            <div className="flex flex-col gap-2 py-6 items-center">
              <FontAwesomeIcon
                icon={faFileCircleInfo}
                className="text-meduim-warm-grey w-8 h-8"
              />
              <span>No medication found.</span>
            </div>
          </div>
        )}
      </CardContainer>
      {/* <div className="relative -top-8" id="reversal"></div>
      <div className="border-t border-border-secondary w-full -mt-4" />
      <CardContainer title="">
        <div className="-mt-2 mb-4 flex gap-3 items-center">
          <h1 className="text-heading-md text-neutral-dark font-semibold">
            Reversal
          </h1>
          <Chip variant="info">{reversal?.length || 0}</Chip>
        </div>

        {reversal && reversal.length > 0 ? (
          <div className="flex flex-col gap-2 w-full text-card-foreground rounded-[4px]  max-h-[600px] overflow-y-scroll">
            <MedicationList
              medications={reversal || []}
              onItemEdit={(med) => toggleEditMedication('edit', med)}
            />
          </div>
        ) : (
          <div className="mt-8">
            <div className="flex flex-col gap-2 py-6 items-center">
              <FontAwesomeIcon
                icon={faFileCircleInfo}
                className="text-meduim-warm-grey w-8 h-8"
              />
              <span>No medication found.</span>
            </div>
          </div>
        )}
      </CardContainer> */}
      <div className="relative -top-8" id="entered-in-error">
        {/* <div className="absolute -top-20"></div> */}
      </div>
      <div className="border-t border-border-secondary w-full -mt-4" />
      <CardContainer title="">
        <div className="-mt-2 mb-4 flex gap-3 items-center">
          <h1 className="text-heading-md text-neutral-dark font-semibold">
            Entered in error
          </h1>
          <Chip variant="info">{enteredInError?.length || 0}</Chip>
        </div>

        {enteredInError && enteredInError.length > 0 ? (
          <div className="flex flex-col gap-2 w-full text-card-foreground rounded-[4px]  max-h-[600px] overflow-y-scroll">
            {/* component */}
            <MedicationList
              medications={enteredInError || []}
              onItemEdit={(med) => toggleEditMedication('edit', med)}
            />
          </div>
        ) : (
          <div className="mt-8">
            <div className="flex flex-col gap-2 py-6 items-center">
              <FontAwesomeIcon
                icon={faFileCircleInfo}
                className="text-meduim-warm-grey w-8 h-8"
              />
              <span>No medication found.</span>
            </div>
          </div>
        )}
      </CardContainer>
    </div>
  )
}

export default MedicationListPage
