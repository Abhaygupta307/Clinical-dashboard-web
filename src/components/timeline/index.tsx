import { useUrls } from '@/hooks/useUrls'
import { NextScheduleVisitItems } from '@/types/data'
import TimelineItem from './item'
import './timeline.scss'

interface ITimeline {
  direction: 'horizontal' | 'vertical'
  visits: NextScheduleVisitItems[]
}

const HIGHLIGHTED_TYPES = [
  'Nurse Practitioner - NP',
  'Care Manager - SW',
  'Care Manager - RN',
]
function Timeline(props: ITimeline) {
  const { sfUrl } = useUrls()
  const getHighlightedAdditionalVisit = () => {
    const adds = [...props.visits]
    const additions = [...HIGHLIGHTED_TYPES]

    for (let i = 0; i < props.visits.length; i++) {
      const index = HIGHLIGHTED_TYPES.findIndex((v) =>
        v.includes(props.visits[i].category)
      )
      if (index != -1) {
        additions[index] = ''
      }
    }

    for (let i = 0; i < additions.length; i++) {
      if (additions[i])
        adds.push({
          category: additions[i],
        } as NextScheduleVisitItems)
    }

    return adds
  }
  const getVisitCategory = (category: string) => {
    if (category.includes('SW')) return 'Social Worker'
    if (category.includes('NP')) return 'Nurse Practitioner'
    if (category.includes('RN')) return 'Care Manager'

    return 'other'
  }
  return (
    <div className="relative flex py-4">
      <div
        data-testid={'timeline-wrapper'}
        className="container mb-[50px] max-h-[300px] pb-6"
      >
        {getHighlightedAdditionalVisit()?.map((visit, idx) => (
          <TimelineItem
            data={visit}
            isHighlight={
              !!HIGHLIGHTED_TYPES.filter((x) => x.includes(visit.category))
            }
            isNotScheduled={!visit.appointmentDate}
            category={getVisitCategory(visit.category)}
            key={idx}
          />
        ))}
      </div>
      <div className="absolute bg-gradient-to-b from-1% from-white/[0.55] via-40% via-white/[0.65] to-50% to-white flex bottom-0 w-full p-4 pt-10 z-50">
        <div className="w-full">
          <a
            target="_blank"
            href={sfUrl.allVisit()}
            className="button button--secondary button--button"
          >
            More details
          </a>
        </div>
      </div>
    </div>
  )
}

export default Timeline

