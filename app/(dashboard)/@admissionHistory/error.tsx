'use client'

import ComponentError from '@/components/error/component-error'

function Error({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ComponentError onRefresh={reset} title="Admission History" />
}

export default Error
