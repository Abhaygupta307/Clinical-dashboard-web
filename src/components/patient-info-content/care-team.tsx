'use client'
// @monogram/ui import removed
import useFetch from '@/hooks/useFetch'
import { CareTeam } from '@/types/data'
import ComponentError from '../error/component-error'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faPhoneVolume } from '@fortawesome/pro-light-svg-icons'
import PhoneCallComponent from '../ui/phone-call'
import { CareTeamTable } from './care-team-table'
import { useMemo } from 'react'
import { Placeholder } from '../placeholder'
// import { faUsersMedical } from '@fortawesome/pro-regular-svg-icons'

const INTERNAL_TEAM = [
  'Pod Medical Director',
  'Market Performance Manager',
  'Nurse Practitioner',
  'Clinical Performance Nurse',
  'Registered Nurse',
  'Social Worker',
]

const EXTERNAL_TEAM = ['Primary Care Physician', 'Nephrologist']

function PatientCareTeam() {
  const { data, isLoading, error, refresh } =
    useFetch<CareTeam[]>('/api/care-team')

  const [internalData, externalData] = useMemo(() => {
    const internal: CareTeam[] = []
    const external: CareTeam[] = []

    data?.forEach((item) => {
      if (item.teamType?.toLowerCase() === 'internal') {
        internal.push(item)
      }

      if (item.teamType?.toLowerCase() === 'external') {
        external.push(item)
      }
    })

    return [internal, external]
  }, [data])

  const renderTable = (data: CareTeam[], team: 'internal' | 'external') => {
    const teamData = team == 'internal' ? INTERNAL_TEAM : EXTERNAL_TEAM
    return (
      <Table
        className="text-base font-normal cursor-default border-y min-w-[450px] w-full"
        data-testid={`${team}-team-table-data`}
      >
        <TableBody>
          {teamData.map((designation, index) => {
            const item = data.find((v) => v.designation == designation)
            return (
              <TableRow
                key={index}
                className="divide-light-slate hover:bg-tranparent text-dark-green"
              >
                <TableCell className="p-[8px] text-warm-grey w-[35%] bg-white border-x-light-slate border-x font-semibold">
                  {designation}
                  {/* <div className="w-[1px] bg-light-slate h-full absolute right-0 top-0"></div>
                  <div className="w-[1px] bg-light-slate h-full absolute left-0 top-0"></div> */}
                </TableCell>
                <TableCell className="p-[8px] h-[36px] w-[35%]">
                  {!item?.name
                    ? 'Not assigned'
                    : item.name == 'Monogram Manager'
                    ? 'Not assigned'
                    : item.name}
                </TableCell>
                <TableCell className="p-[8px]  h-[36px] w-[30%] border-x-light-slate border-x">
                  <address className="not-italic">
                    {item?.phone ? (
                      <PhoneCallComponent
                        phoneNumber={item?.phone}
                        testId="care-team-call"
                        className="flex gap-2 items-center "
                        variant="button"
                        iconClassName="text-warm-grey"
                        textClassName="text-neutral-dark hover:underline"
                      />
                    ) : (
                      <FontAwesomeIcon
                        icon={faPhoneVolume}
                        rotate={180}
                        className="text-warm-grey"
                      />
                    )}
                  </address>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    )
  }
  if (isLoading) {
    return (
      <div
        data-testid={'care-team-loading'}
        className="h-[200px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"
      ></div>
    )
  }
  if (error) return <ComponentError onRefresh={refresh} />
  if (!data) return null

  return (
    <div className="flex flex-col p-4 gap-4 text-dark-green">
      <div className="space-y-2">
        <span className="text-heading-md font-semibold text-neutral-dark">
          Internal team
        </span>
        {Number(internalData?.length) > 0 ? (
          <CareTeamTable id="internal-team-table-data" data={internalData} />
        ) : (
          <Placeholder
            icon={faUsersMedical}
            description="No internal team allocated yet"
          />
        )}
      </div>
      <div className="space-y-2">
        <span className="text-heading-md font-semibold text-neutral-dark">
          External team
        </span>
        {Number(externalData?.length) > 0 ? (
          <CareTeamTable id="external-team-table-data" data={externalData} />
        ) : (
          <Placeholder
            icon={faUsersMedical}
            description="No external team allocated yet"
          />
        )}
      </div>
    </div>
  )
}

export default PatientCareTeam

