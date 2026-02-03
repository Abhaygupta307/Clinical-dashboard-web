import { cn } from '@/libs/utils'
// import {
//   faCalendar,
//   faClipboardListCheck,
//   faClock,
//   faExclamationCircle,
// } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import './timeline.scss'
import { NextScheduleVisitItems } from '@/types/data'
import Avatar from 'react-avatar'
import { format } from 'date-fns'

export interface ITimelineItem {
  data: NextScheduleVisitItems
  isHighlight: boolean
  isNotScheduled: boolean
  category?: 'Care Manager' | 'Social Worker' | 'Nurse Practitioner' | 'other'
}

function TimelineItem(props: ITimelineItem) {
  const renderContent = () => {
    if (props.isNotScheduled) {
      return (
        <span className="flex gap-2 self-center items-center text-dark-green">
          <FontAwesomeIcon icon={faExclamationCircle} className='w-4 h-4'/>{' '}
          <span data-testid={'appointment-not-scheduled'}>
            {props.category} appointment is not yet scheduled.
          </span>{' '}
        </span>
      )
    }

    if (!props.isHighlight) {
      return (
        <div
          data-testid={'other-visit-item'}
          className="flex-1 py-4 flex gap-2 items-center rounded-sm text-dark-green"
        >
          <Avatar
            name={props.data.clinicianName}
            size="32"
            fgColor="#003220"
            color="#D9F6ED"
            round
            textSizeRatio={2.5}
          />
          <span data-testid="clinician-name">
            {props.data.clinicianName} - {props.data.category}
          </span>
        </div>
      )
    }

    return (
      <div className="flex flex-col self-center text-dark-green w-full">
        <div className="flex py-2 gap-2 items-center rounded-sm text-dark-green">
          <Avatar
            name={props.data.clinicianName}
            size="32"
            fgColor="#003220"
            color="#D9F6ED"
            round
            textSizeRatio={2.5}
          />
          <span data-testid="clinician-data">
            {props.data.clinicianName} - {props.data.category}
          </span>
        </div>
        <div className="flex gap-2 items-center rounded-sm text-dark-green py-2">
          <FontAwesomeIcon
            icon={faClipboardListCheck}
            className="text-meduim-warm-grey dark:!text-white w-4 h-4"
          />
          <span>{props.data.type}</span>
        </div>
        <div className="flex gap-2 items-center rounded-sm text-dark-green py-2">
          <div>
            <FontAwesomeIcon
              icon={faClock}
              className="text-meduim-warm-grey dark:!text-white h-4 w-4"
            />
          </div>
          <div>{props.data.appointmentTime}</div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn(['timeline'])}>
      <div className="timeline__marker">
        <div className="flex flex-col items-center justify-center text-dark-green">
          <div className="flex justify-center items-center bg-light-mint rounded-full p-2">
            <FontAwesomeIcon icon={faCalendar} className="w-4 h-4" />
          </div>
          <span className="text-[14px]">
            {props.data.appointmentDate
              ? format(new Date(props.data.appointmentDate), 'iii, MMM dd')
              : ''}
          </span>
        </div>
      </div>
      <div
        className={cn([
          'timeline__content',
          props.isHighlight ? 'bg-alice-blue' : 'border border-light-slate',
        ])}
      >
        {renderContent()}
      </div>
    </div>
  )
}

export default TimelineItem

