import { cn } from '@/libs/utils'
// import { faXmark } from '@fortawesome/pro-light-svg-icons'
// import {
//   faCheckCircle,
//   faExclamationCircle,
//   IconDefinition,
// } from '@fortawesome/pro-regular-svg-icons'
// import { IconDefinition as SolidIconDefinition } from '@fortawesome/pro-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { FC, ReactNode, useState } from 'react'

interface CardBannerProps {
  title?: string
  description: string
  variant?: 'success' | 'danger' | 'warning' | 'info' | 'default' | 'secondary'
  dismissable?: boolean
  style?: 'simple' | 'full'
  iconStyle?: 'outlined' | 'contained' | 'default'
  containerClassName?: string
  content?: ReactNode
  icon?: IconDefinition | SolidIconDefinition
  hideIcon?: boolean
}

const CONTAINED_ICON_BG = {
  success: 'bg-success',
  danger: 'bg-critical',
  info: 'bg-fill-info',
  warning: 'bg-fill-warning',
  default: 'bg-transparent',
  secondary: 'bg-athena-surface',
}

const CONTAINED_BORDER = {
  success: 'border-success',
  danger: 'border-critical-text',
  info: 'border-fill-info',
  warning: 'border-fill-warning',
  secondary: 'border-athena-text',
  default: 'border-transparent',
}

const CONTAINED_ICON_COLOR = {
  success: 'text-white',
  danger: 'text-white',
  info: 'text-info-text',
  warning: 'text-warning-text',
  default: 'text-neutral-dark',
  secondary: 'text-athena-text',
}

const BG_COLORS = {
  default: 'bg-gray-100',
  success: 'bg-light-mint',
  danger: 'bg-red-100',
  warning: 'bg-surface-warning',
  info: 'bg-bg-info',
  secondary: 'bg-athena-surface',
}

const TEXT_COLORS = {
  default: 'text-gray-800',
  success: 'text-dark-green',
  danger: 'text-red-800',
  warning: 'text-warning',
  info: 'text-info-text',
  secondary: 'text-athena-text',
}
const CardBanner: FC<CardBannerProps> = ({
  variant = 'default',
  iconStyle = 'default',
  title,
  description,
  dismissable = true,
  style = 'full',
  containerClassName,
  content,
  icon: cardIcon,
  hideIcon = false,
}) => {
  const [dismissed, setDismissed] = useState(false)

  const icon = () => {
    if (iconStyle == 'contained') {
      return (
        <FontAwesomeIcon
          icon={variant == 'success' ? faCheckCircle : faExclamationCircle}
          className={cn([
            'w-3 h-3 p-2 rounded-md',
            CONTAINED_ICON_BG[variant],
            CONTAINED_ICON_COLOR[variant],
          ])}
        />
      )
    } else if (iconStyle == 'outlined') {
      return (
        <FontAwesomeIcon
          icon={variant == 'success' ? faCheckCircle : faExclamationCircle}
          className={cn([
            'w-3 h-3 p-2 rounded-md',
            'border-[2px]',
            CONTAINED_BORDER[variant],
            TEXT_COLORS[variant],
          ])}
        />
      )
    } else {
      return (
        <FontAwesomeIcon
          icon={
            cardIcon
              ? cardIcon
              : variant == 'success'
              ? faCheckCircle
              : faExclamationCircle
          }
          className={cn(['w-3 h-3', TEXT_COLORS[variant]])}
        />
      )
    }
  }

  if (style == 'simple') {
    return (
      <span
        className={cn([
          'p-2 flex gap-2 items-center rounded-[8px]',
          BG_COLORS[variant],
          TEXT_COLORS[variant],
          containerClassName,
        ])}
      >
        {!hideIcon && icon()}
        {content ? content : description}
      </span>
    )
  }

  return (
    <div
      className={cn([
        'grid grid-rows-[0fr] transition-all duration-300 overflow-y-hidden opacity-0',
        dismissed ? '' : 'grid-rows-[1fr] opacity-100',
      ])}
    >
      <Card className="overflow-hidden flex flex-col rounded-sm">
        <CardHeader
          className={cn([
            'flex flex-row gap-1 items-center justify-start pl-3 pr-2',
            BG_COLORS[variant],
            TEXT_COLORS[variant],
          ])}
        >
          <CardTitle className="text-md flex items-center font-semibold flex-1 gap-2">
            {!hideIcon && icon()}
            {title || 'Notification'}
          </CardTitle>
          {dismissable && (
            <Button
              className="w-5 h-5 !mt-0 hover:opacity-50 hover:bg-transparent"
              onClick={() => setDismissed(true)}
            >
              <FontAwesomeIcon icon={faXmark} className="w-3 h-3" />
            </Button>
          )}
        </CardHeader>
        <CardContent className="px-3 pt-3 pb-4 text-neutral-dark">
          {description}
        </CardContent>
      </Card>
    </div>
  )
}

export default CardBanner

