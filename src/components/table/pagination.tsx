import { FC } from 'react'
import { Button } from '@/components/ui/button'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import {
//   faChevronLeft,
//   faChevronRight,
// } from '@fortawesome/pro-regular-svg-icons'

export interface PaginationProps {
  total: number
  page: number
  pageSize: number
  onNext: () => void
  onPrev: () => void
  withPageIndicator?: boolean
}
export const Pagination: FC<PaginationProps> = ({
  withPageIndicator = true,
  ...props
}) => {
  return (
    <div className="relative flex items-center">
      <Button
        size={'icon'}
        variant={'default'}
        onClick={() => props.onPrev()}
        disabled={props.page === 1}
        className="rounded-r-none"
      >
        <FontAwesomeIcon icon={faChevronLeft} className="w-4 h-4" />
      </Button>
      {withPageIndicator && (
        <span className="px-3 py-1">
          {props.page}/{Math.ceil(props.total / props.pageSize)}
        </span>
      )}
      <Button
        size={'icon'}
        variant={'default'}
        onClick={() => props.onNext()}
        disabled={props.page === Math.ceil(props.total / props.pageSize)}
        className="rounded-l-none"
      >
        <FontAwesomeIcon icon={faChevronRight} className="w-4 h-4" />
      </Button>
    </div>
  )
}

