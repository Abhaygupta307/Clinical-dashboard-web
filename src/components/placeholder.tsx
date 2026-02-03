import { cn } from '@/libs/utils'
import { IconProp } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed

interface Props {
  icon?: IconProp
  description?: string
  className?: string
  iconClassName?: string
  actionLabel?: string
  actionOnClick?: () => void
}
export const Placeholder = ({
  icon,
  description = 'Block description',
  className,
  iconClassName,
  actionLabel,
  actionOnClick,
}: Props) => {
  return (
    <div
      className={cn(
        'min-h-[159px] bg-site-background rounded-[4px] w-full flex justify-center items-center flex-col border border-border-secondary',
        className
      )}
    >
      {icon && (
        <FontAwesomeIcon
          icon={icon}
          className={cn('w-4 h-4 text-warm-grey mb-2', iconClassName)}
        />
      )}
      <span className="text-lg text-neutral-secondary">{description}</span>
      {actionLabel && (
        <Button variant="primary" className="mt-4" onClick={actionOnClick}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

