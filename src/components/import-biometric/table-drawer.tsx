import { ImportBiometricTable } from './table'
import { useEffect, useState } from 'react'
// @monogram/ui import removed
import { ArrowLeft } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../ui/accordion'
import { fieldsCategoryMapping } from '@/statics/biometric-results'
import { VitalsBIOMETRIC_FIELDS, cn, debounce } from '@/libs/utils'
import { LabResultCategories } from '@/statics/constants'
import { BiometricFieldsInterface } from '@/types/biometric-results-fields'
import { BiometricData } from '@/types/data'
import { SelectedLabBadge, SelectedVitalBadge } from './selected-badge'
import { useImportHPIDraft, useImportHPIDraftActions } from './draft-context'
import { useImportHPIActions } from './context'

const AddToQueueButton = ({ onClose }: { onClose: () => void }) => {
  const importHPIActions = useImportHPIActions()
  const importHPIDraft = useImportHPIDraft()

  return (
    <Button
      variant={'secondary'}
      size={'icon'}
      className="leading-5 h-[32px] min-w-[64px]"
      onClick={() => {
        importHPIActions.setSelectedLabRecords(
          importHPIDraft.selectedLabRecords
        )
        importHPIActions.setSelectedVitalRecords(
          importHPIDraft.selectedVitalRecords
        )
        onClose()
      }}
    >
      Add to queue
    </Button>
  )
}

interface Props {
  onClose: () => void
  vitalsData: BiometricData[] | undefined
  vitalsLoading: boolean
  labsData: BiometricData[] | undefined
  labsLoading: boolean
  defaultSelectedLabs: BiometricData[]
  defaultSelectedVitals: BiometricData[]
}

export const TableDrawer = ({
  onClose,
  vitalsData,
  vitalsLoading,
  labsData,
  labsLoading,
  defaultSelectedVitals,
  defaultSelectedLabs,
}: Props) => {
  const [searchKeyword, setSearchKeyword] = useState('')
  const [biometricType, setBiometricType] = useState<'Labs' | 'Vitals'>('Labs')

  const importHPIActions = useImportHPIDraftActions()
  const [selectedAccordion, setSelectedAccordion] = useState<string[]>([])

  useEffect(() => {
    if (defaultSelectedVitals) {
      importHPIActions.setSelectedVitalRecords(defaultSelectedVitals)
    }
    if (defaultSelectedLabs) {
      importHPIActions.setSelectedLabRecords(defaultSelectedLabs)
    }
  }, [])

  return (
    <>
      <div className="h-[60px] px-[10px] py-4 border-b border-border-secondary flex items-center ">
        <button onClick={onClose}>
          <ArrowLeft className="h-4 w-4" />
        </button>

        {['Labs', 'Vitals'].map((tab) => (
          <div
            key={tab}
            className={cn(
              'border-b-2 border-solid h-full shadow-none rounded-[0px]  px-4 py-1 ml-4',
              'h-7 font-medium text-sm text-neutral-dark border-none active:border-none hover:border-none rounded-lg  active:bg-surface-hover',
              'cursor-pointer',
              biometricType === tab && 'bg-surface-hover'
            )}
            onClick={() => {
              setBiometricType(tab as 'Labs' | 'Vitals')
              setSearchKeyword('')
            }}
          >
            {tab}
          </div>
        ))}
      </div>

      <div className="p-4 h-full overflow-y-auto">
        {biometricType === 'Labs' && (
          <SearchBar
            search={debounce(setSearchKeyword, 500)}
            className="w-[184px]"
          />
        )}

        <Accordion
          className="space-y-2 mt-4"
          type="multiple"
          onValueChange={(s) => setSelectedAccordion(s)}
          value={
            searchKeyword
              ? Object.values(LabResultCategories).map((item) => item)
              : selectedAccordion
          }
        >
          {biometricType === 'Vitals' && (
            <AccordionItem value="Vitals">
              <AccordionTrigger>
                <div>
                  Vitals
                  <SelectedVitalBadge />
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ImportBiometricTable
                  type="vitals"
                  fields={VitalsBIOMETRIC_FIELDS as BiometricFieldsInterface[]}
                  data={vitalsData}
                  isLoading={vitalsLoading}
                  searchKeyword={searchKeyword}
                />
              </AccordionContent>
            </AccordionItem>
          )}
          {biometricType === 'Labs' &&
            Object.values(LabResultCategories).map((c) => (
              <AccordionItem value={c} key={c}>
                <AccordionTrigger>
                  <div>
                    {c}
                    <SelectedLabBadge
                      fields={
                        fieldsCategoryMapping[c] as BiometricFieldsInterface[]
                      }
                    />
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <ImportBiometricTable
                    type="labs"
                    fields={fieldsCategoryMapping[c]}
                    data={labsData}
                    isLoading={labsLoading}
                    searchKeyword={searchKeyword}
                  />
                </AccordionContent>
              </AccordionItem>
            ))}
        </Accordion>
      </div>
      <div className="space-x-2 p-4 border-t border-border-secondary">
        <AddToQueueButton onClose={onClose} />
        <Button
          variant="outline"
          size={'icon'}
          className="leading-5 h-[32px] min-w-[64px] "
          onClick={onClose}
        >
          Cancel
        </Button>
      </div>
    </>
  )
}

