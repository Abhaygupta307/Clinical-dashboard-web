import { CareTeam } from '@/types/data'
// @monogram/ui import removed
import PhoneCallComponent from '../ui/phone-call'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faPhoneVolume,
} from '@fortawesome/pro-regular-svg-icons'
import { cn } from '@/libs/utils'

interface Props {
  id: string
  data: CareTeam[]
}

export const CareTeamTable = ({ id, data }: Props) => {
  return (
    <div className="border rounded-[4px] overflow-hidden">
      <Table
        className="text-base font-normal cursor-default min-w-[450px] w-full"
        data-testid={id}
      >
        <TableBody>
          {data.map((item, index) => {
            return (
              <TableRow
                key={index}
                className={cn(
                  'divide-light-slate hover:bg-tranparent text-dark-green'
                )}
              >
                <TableCell
                  className={cn(
                    'p-[8px] text-neutral-dark w-[35%] bg-white border-0',
                    'bg-site-neutral font-semibold'
                  )}
                >
                  {item.designation}
                </TableCell>
                <TableCell className="p-[8px] h-[36px] w-[35%]">
                  {item?.name ?? 'Not assigned'}
                </TableCell>
                <TableCell className="p-[8px]  h-[36px] w-[30%]">
                  <address className="not-italic">
                    {!item?.phone ||
                    item?.phone?.toLowerCase()?.includes('no phone') ? (
                      <div>
                        <FontAwesomeIcon
                          icon={faPhoneVolume}
                          rotate={180}
                          className="text-neutral-secondary mr-2"
                        />
                        -
                      </div>
                    ) : (
                      <PhoneCallComponent
                        phoneNumber={item?.phone}
                        testId="care-team-call"
                        className="flex gap-2 items-center "
                        variant="button"
                        iconClassName="text-neutral-secondary"
                        textClassName="text-neutral-dark hover:underline"
                      />
                    )}
                  </address>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

