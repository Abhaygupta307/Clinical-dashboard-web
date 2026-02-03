import { Badge } from '@/components/ui/badge'

export const ReferralStatusBadge = ({ status }: { status: string }) => {
  return (
    <Chip
      variant={
        status == 'Pending'
          ? 'surfaceWarning'
          : status === 'Receiving Services'
          ? 'success'
          : 'info'
      }
    >
      {status}
    </Chip>
  )
}

