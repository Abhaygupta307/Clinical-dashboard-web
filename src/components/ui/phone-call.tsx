import React from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { formatPhoneNumber } from '@/libs/utils'
// import {
//   IconDefinition,
//   faPhoneVolume,
// } from '@fortawesome/pro-regular-svg-icons'

interface PhoneComponentProps {
  phoneNumber?: string | null
  showIcon?: boolean
  iconOnly?: boolean
  icon?: IconDefinition
  className?: string
  textClassName?: string
  iconClassName?: string
  testId?: string
  variant?: 'link' | 'button'
}

const PhoneCallComponent: React.FC<PhoneComponentProps> = ({
  phoneNumber,
  // icon = faPhoneVolume,
  showIcon = true,
  iconOnly = false,
  className = '',
  textClassName = '',
  iconClassName = '',
  testId = '',
  variant = '',
}) => {
  const cleanPhoneNumber = phoneNumber?.replace(/\D/g, '') || ''

  const handlePhoneCall = () => {
    if (cleanPhoneNumber) {
      window.location.href = `tel:${cleanPhoneNumber}`
    }
  }

  const iconElement = showIcon && (
    <FontAwesomeIcon icon={icon} rotate={180} className={iconClassName} />
  )

  const formattedPhoneNumber = formatPhoneNumber(cleanPhoneNumber)

  const textElement = !iconOnly && phoneNumber && (
    <span className={textClassName}>{formattedPhoneNumber}</span>
  )

  if (!phoneNumber) {
    return iconElement
  }

  if (variant === 'button') {
    return (
      <button
        onClick={handlePhoneCall}
        data-testid={testId}
        className={`flex gap-2 items-center ${className}`}
      >
        {iconElement}
        {textElement}
      </button>
    )
  }

  return (
    <a
      data-testid={testId}
      className={`flex gap-2 items-center ${className}`}
      href={`tel:${cleanPhoneNumber}`}
    >
      {iconElement}
      {textElement}
    </a>
  )
}

export default PhoneCallComponent

