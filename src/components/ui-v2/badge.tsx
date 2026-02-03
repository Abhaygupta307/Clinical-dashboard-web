import { cn } from '@/libs/utils'
import React, { FC } from 'react'

interface BadgeProps extends React.HTMLProps<HTMLDivElement> {
  variant?: 'default' | 'info' | 'success' | 'danger' | 'warning'
}
const Badge: FC<BadgeProps> = ({
  content,
  variant = 'default',
  children,
  ...props
}) => {
  return (
    <div
      {...props}
      className={cn([`badge badge--${variant}`, props.className])}
    >
      {children}
    </div>
  )
}

export default Badge

