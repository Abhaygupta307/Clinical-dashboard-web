'use client'

import ComponentError from '@/components/error/component-error'

function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ComponentError onRefresh={reset} title="Labs and Vitals" />
}

export default Error
