'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
// import { faRotateExclamation } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

function Error({ error }: { error: any }) {
  return (
    <Card
      data-testid="error-comp"
      className="p-12 shadow-none border-none w-max mx-auto"
    >
      <CardContent className="flex flex-col gap-6 p-0">
        <div className="flex flex-col gap-2 items-center pt-6">
          <FontAwesomeIcon
            icon={faRotateExclamation}
            className="w-8 h-8 text-warm-grey"
          />
          <p className="text-center">
            Something went wrong while syncing data. Try reloading.
          </p>
          {/* <pre className="text-[14px]">{error.error}</pre> */}
          <Button
            variant={'secondary'}
            onClick={
              // Attempt to recover by trying to re-render the segment
              () => window.location.reload()
            }
          >
            Reload
          </Button>
        </div>
        <hr className="my-12 text-warm-grey" />
        <div className="flex flex-col gap-2 items-center pb-6">
          <p className="text-center">or get in touch with support</p>
          <Button
            variant={'outline'}
            onClick={
              // Attempt to recover by trying to re-render the segment
              () => window.location.reload()
            }
          >
            Contact support
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default Error

