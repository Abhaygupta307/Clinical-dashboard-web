'use client'
import { useMedicationTimeline } from '@/hooks/useMedicationTimeline'
import { MedicationStatement } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
// import { Badge } from '@/components/ui/badge'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import PageTitle from './_section-components/page-title'
import { useContainer } from '@/hooks/useContainer'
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
function MedicationTimelinePage() {
  const { historic, enteredInError, isPending, allMedsList } =
    useMedicationTimeline()
  const editMedicationDrawerRef = useRef<{ reset: () => void }>(null)
  const [editMedicationOpen, setEditMedicationOpen] = useState(false)
  const [action, setAction] = useState<'add' | 'edit'>('add')
  const [selectedData, setSelectedData] = useState<MedicationStatement | null>(
    null
  )
  const { isScrolled, handleScroll } = useContainer()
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
    <div
      onScroll={handleScroll}
      className="relative group flex flex-col overflow-y-scroll scroll-hide scroll-smooth"
      data-parent-scroll={isScrolled}
      style={{
        maxHeight: 'calc(100vh - var(--patient-banner-height))',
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
      <PageTitle title="Medication Timeline" />
      <div className="absolute -top-20" id="historic"></div>
      <div className="border rounded-[4px] p-4">
        <div className="-mt-2 mb-4 flex gap-3 items-center">
          <h1 className="text-heading-md text-neutral-dark font-semibold">
            Historic
          </h1>
          <Badge variant="secondary">{historic?.length || 0}</Badge>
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
      </div>
      {/* <div className="relative -top-8" id="reversal"></div>
      <div className="border-t border-border-secondary w-full -mt-4" />
      <div className="border rounded-[4px] p-4">
        <div className="-mt-2 mb-4 flex gap-3 items-center">
          <h1 className="text-heading-md text-neutral-dark font-semibold">
            Reversal
          </h1>
          <Badge variant="secondary">{reversal?.length || 0}</Badge>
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
      </div> */}
      <div className="relative -top-8" id="entered-in-error">
        {/* <div className="absolute -top-20"></div> */}
      </div>
      {/* <div className="border-t border-border-secondary w-full -mt-4" /> */}
      <div className="border rounded-[4px] p-4 mt-4">
        <div className="-mt-2 mb-4 flex gap-3 items-center">
          <h1 className="text-heading-md text-neutral-dark font-semibold">
            Entered in error
          </h1>
          <Badge variant="secondary">{enteredInError?.length || 0}</Badge>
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
      </div>
    </div>
  )
}

export default MedicationTimelinePage

