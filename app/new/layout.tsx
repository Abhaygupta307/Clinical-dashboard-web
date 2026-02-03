import LocalNavigation from '@/components/sections/local-navigation'
import { PatientBanner } from '@/components/sections/patient-banner'
import SideNavigation from '@/components/side-navigation'

export default function DashboardLayout(props: { children: React.ReactNode }) {
  // const patientFetchError = useSelector(
  //   (state: RootState) => state.patient.error
  // )
  // const searchParams = useSearchParams()
  // const {
  //   currentView,
  //   encounterId,
  //   patientFetchError,
  //   setSfPatientId,
  //   setCareGoals,
  // } = useContext(PatientContext)
  // const { data, error, refresh, isLoading } = useFetch<CareGoals[]>(
  //   `/api/care-goals`,
  //   'json',
  //   false
  // )
  // useEffect(() => {
  //   if (isNaN(Number(searchParams.get('patientId')))) {
  //     setSfPatientId(searchParams.get('patientId') || '')
  //   }
  //   refresh({ patientId: searchParams.get('patientId') })
  // }, [])

  // useEffect(() => {
  //   if (data) {
  //     setCareGoals(data)
  //   }
  // }, [data])

  // if (!currentView) {
  //   return null
  // }

  return (
    <>
      <PatientBanner />
      <div
        className="relative w-full flex overflow-y-auto scroll-smooth"
        style={{
          height: 'calc(100vh - var(--patient-banner-height))',
        }}
      >
        <SideNavigation />
        <div className="flex pl-[84px] pt-6 pb-4 gap-4 flex-1 flex-col overflow-x-auto scroll-smooth scroll-hide bg-site-background pr-4">
          {props.children}
        </div>
        <LocalNavigation />
      </div>
    </>
  )
}
