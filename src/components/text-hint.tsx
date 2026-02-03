import { cn } from '@/libs/utils'
import { faInfo, faInfoCircle } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

interface Props {
  text?: string | null
  className?: string
  noIcon?: boolean
}

export const TextHint = ({ text, className, noIcon }: Props) => {
  if (!text) return null
  return (
    <span
      className={cn(
        'text-neutral-secondary text-[11px] leading-[22.5px]',
        className
      )}
    >
      {!noIcon && (
        <FontAwesomeIcon icon={faInfoCircle} className="w-3 h-3 mr-2" />
      )}
      {text}
    </span>
  )
}

