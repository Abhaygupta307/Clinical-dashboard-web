'use client'

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
// import { faRotateExclamation } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

function ComponentError({
  onRefresh,
  title,
}: {
  onRefresh: () => void
  title?: string
}) {
  return (
    <Card className="p-6 shadow-none border-none">
      <CardContent className="flex flex-col gap-6 p-0">
        <div className="flex flex-col gap-6" data-testid={'error-component'}>
          {title && <h3>{title}</h3>}
          <div className="flex flex-col gap-2 items-center py-6">
            <FontAwesomeIcon
              icon={faRotateExclamation}
              className="w-8 h-8 text-warm-grey"
            />
            <p className="text-center">
              Something went wrong while syncing data. Try reloading.
            </p>
            <Button
              variant={'secondary'}
              onClick={
                // Attempt to recover by trying to re-render the segment
                () => onRefresh()
              }
            >
              Reload
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ComponentError

