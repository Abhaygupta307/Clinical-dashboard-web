// @monogram/ui import removed
import { useImportHPI, useImportHPIActions } from './context'
import { buildAnalytes } from './utils'

type Props = {
  onCancel?: () => void
}

export const ImportButton = ({ onCancel }: Props) => {
  const importHPI = useImportHPI()
  const importHPIActions = useImportHPIActions()

  const isManual = importHPI.importMethod === 'manual'
  const labAnalytes = buildAnalytes(importHPI.selectedLabRecords)
  const vitalAnalytes = buildAnalytes(importHPI.selectedVitalRecords)
  const hasSelected = labAnalytes.length > 0 || vitalAnalytes.length > 0

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={'secondary'}
        size={'icon'}
        className="leading-5 h-[32px] min-w-[64px]"
        onClick={() => importHPIActions.import()}
        disabled={
          (isManual && !hasSelected) ||
          importHPI.loading ||
          importHPI.selectedAssessment.length === 0
        }
      >
        {importHPI.loading && <Spinner className="w-4 h-4" />}
        Import
      </Button>
      {onCancel && (
        <Button
          variant="outline"
          size={'icon'}
          onClick={onCancel}
          disabled={importHPI.loading}
          className="leading-5 h-[32px] min-w-[64px] "
        >
          Cancel
        </Button>
      )}
    </div>
  )
}

