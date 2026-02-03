import Tags from '@/components/ui/tags'
import useFetch from '@/hooks/useFetch'
import { capitalize } from '@/libs/utils'
import { Medication, MedicationStatement } from '@/types/data'
import { Transition } from '@headlessui/react'
// import {
//   DrawerContent,
//   DrawerHeader,
//   DrawerTitle,
//   DrawerTrigger,
//   GeneralDataTable,
//   ResponsiveTablist,
//   Spinner,
//   Tabs,
import { Button } from '@/components/ui/button';
import React, { forwardRef, Fragment, useEffect,useImperativeHandle} from 'react'
import MedicationAutocompleteSearch from '../medication-autocomplete-search'
import MedicationForm from './medication-form'
import { medicationTableColumns } from './medication-table-columns'
import { useSiteState } from '@/providers/site-provider'

interface EditMedicationProps {
  data?: MedicationStatement | Medication | null
  activeMeds?: MedicationStatement[]
  actionTrigger?: React.ReactNode
  title: string
  action: 'add' | 'edit'
  asChild?: boolean
  onUpdated?: (data: MedicationStatement) => void
  onCancel: () => void
  disableAdd?: boolean
  isOpen?: boolean
}

const EditMedication = forwardRef<{ reset: () => void }, EditMedicationProps>(
  (
    {
      actionTrigger,
      asChild,
      title,
      data,
      activeMeds,
      onUpdated,
      onCancel,
      action,
      disableAdd = false,
      isOpen = false,
    },
    ref
  ) => {
    const [selectedMedFromSearch, setSelectedMedFromSearch] =
      React.useState<typeof data>()
    const setMedId = new Set<string>(
      activeMeds?.map((med) => med.medication?.rxNormCode || '')
    )
    const setGpi14Id = new Set<string>(
      activeMeds?.map((med) => med.medication?.gpi14Code || '')
    )
    useImperativeHandle(ref, () => ({
      reset: () => {
        setSelectedMedFromSearch(undefined)
      },
    }))

    useEffect(() => {
      if (data) {
        setSelectedMedFromSearch(data)
      } else {
        setSelectedMedFromSearch(undefined)
      }
    }, [data])

    useEffect(() => {
      if (!isOpen) {
        setSelectedMedFromSearch(undefined)
      }
    }, [isOpen])

    return (
      <>
        {actionTrigger && (
          <DrawerTrigger asChild={asChild}>{actionTrigger}</DrawerTrigger>
        )}
        <DrawerContent className="max-h-full overflow-hidden">
          <DrawerHeader>
            <DrawerTitle>
              {action === 'add' ? 'Add medication' : 'Edit record'}
            </DrawerTitle>
          </DrawerHeader>
          <div className="flex flex-col gap-3 p-4">
            <Transition
              as={Fragment}
              leave="transition-all ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0 h-0"
              enterFrom="opacity-0 h-0"
              enter="transition-all ease-out delay-200 duration-200"
              enterTo="opacity-100"
              show={!selectedMedFromSearch}
            >
              <div>
                <SearchMedication
                  existActiveMedId={setMedId}
                  existGpi14Id={setGpi14Id}
                  onMedSelected={setSelectedMedFromSearch}
                  isOpen={isOpen}
                />
              </div>
            </Transition>
            <Transition
              as={Fragment}
              leave="transition-all ease-in delay-200 duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0 h-0"
              enterFrom="opacity-0 h-0"
              enter="transition-all ease-out delay-200 duration-200"
              enterTo="opacity-100"
              show={!!selectedMedFromSearch}
            >
              <div>
                <MedicationForm
                  onCancel={onCancel}
                  className="h-[calc(100vh-130px)]"
                  onDismiss={() =>
                    disableAdd
                      ? onCancel()
                      : setSelectedMedFromSearch(undefined)
                  }
                  onSave={(data) => {
                    onUpdated?.(data)
                  }}
                  medication={selectedMedFromSearch!}
                />
              </div>
            </Transition>
          </div>
        </DrawerContent>
      </>
    )
  }
)

const SearchMedication = ({
  existActiveMedId,
  existGpi14Id,
  onMedSelected,
  isOpen = false,
}: {
  existActiveMedId: Set<string>
  existGpi14Id: Set<string>
  onMedSelected: (_med: Medication) => void
  isOpen?: boolean
}) => {
  const { featureFlags } = useSiteState()
  const [field, setField] = React.useState<string>('Generic')
  const [search, setSearch] = React.useState('')
  const [fieldToSearch, setFieldToSearch] = React.useState<string>(
    field == 'Brand' ? 'Brand' : 'Ingredient'
  )
  const [hideResults, setHideResults] = React.useState(false)
  const [width, setWidth] = React.useState<number>(0)
  const { data, isLoading, error, refresh } = useFetch<Medication[]>(
    '/api/medications-search',
    'json',
    false
  )
  const handleSearch = (searchTerm: string) => {
    if (searchTerm.length < 3) {
      return
    }
    setHideResults(false)
    setSearch(searchTerm)
    refresh({ search: searchTerm, by: field })
    setFieldToSearch(field == 'Brand' ? 'Brand' : 'Ingredient')
  }

  const onResize = () => {
    setWidth(window.innerWidth)
  }

  React.useEffect(() => {
    setTimeout(() => {
      onResize()
    }, 200)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div className="flex flex-col gap-3">
      <div className="fixed top-10 p-4 shadow-md left-0 flex flex-col gap-2 w-full">
        <div className="flex gap-4 items-center">
          <span className="flex-shrink-0 text-neutral-secondary">
            Search by
          </span>
          {isOpen && !!width && (
            <Tabs value={field} onValueChange={setField} className="w-full">
              <ResponsiveTablist
                tabs={['Generic', 'Brand']}
                id="mantab"
                onSelectedTab={(tab) => {
                  if (tab !== fieldToSearch) {
                    setHideResults(true)
                  } else {
                    setHideResults(false)
                  }
                  setField(tab)
                }}
                variant="secondary"
                layoutMarginLeft={width < 720 ? 0 : width - 720}
                popperClassName="z-[102]"
              />
            </Tabs>
          )}
        </div>

        <MedicationAutocompleteSearch
          field={field == 'Generic' ? 'Ingredient' : capitalize(field)}
          apiUrl={`/api/ingredient-search`}
          defaultSearch={field !== fieldToSearch ? '' : search}
          placeholder={
            'Search for ' + (field == 'Generic' ? 'Generic' : 'brand name')
          }
          onSelect={(item) => {
            handleSearch(item)
          }}
          onOpen={() => {
            setHideResults(true)
          }}
          className="border h-8 border-border-secondary w-full rounded-md p-2"
        />
      </div>
      <div className="flex flex-col gap-1 mt-20">
        {isLoading && (
          <div className="border p-1 mt-5 justify-center items-center border-border-secondary flex flex-col gap-2 rounded-md overflow-y-auto h-[calc(100vh-200px)]">
            <Spinner className="w-8 h-8 fill-neutral-dark" />
          </div>
        )}

        {!isLoading && data && !hideResults && (
          <div className="flex flex-col gap-4 pt-2">
            <span className="flex mt-4 gap-2 text-neutral-dark font-semibold text-base">
              Medication found <Tags variant="default">{data.length || 0}</Tags>
            </span>
            <GeneralDataTable
              columns={medicationTableColumns(
                field == 'Brand' ? 'SCD' : 'SBD',
                existActiveMedId,
                existGpi14Id,
                featureFlags?.ENABLE_MULTIPLE_CUSTOM_MED
              )}
              isLoadingData={isLoading}
              onRowClick={(row) => {
                if (
                  featureFlags?.ENABLE_MULTIPLE_CUSTOM_MED
                    ? (existActiveMedId.has(row.rxNormCode) ||
                        existGpi14Id.has(row.gpi14Code)) &&
                      !row.customMedication
                    : existActiveMedId.has(row.rxNormCode) ||
                      existGpi14Id.has(row.gpi14Code)
                )
                  return
                onMedSelected(row)
              }}
              className="h-max max-h-[calc(100vh-260px)]"
              loadingType="skeleton"
              data={data || []}
              manualSorting={false}
            />

            {/* <div className="border p-1 border-border-secondary flex flex-col gap-2 rounded-md overflow-y-auto max-h-[calc(100vh-200px)]">
              {data?.map((medication: Medication) => (
                <Button
                  key={medication.id}
                  variant="default"
                  className={cn([
                    'h-8 max-w-full items-center disabled:opacity-100 hover:opacity-100 justify-between flex gap-2 w-full rounded-md p-2',
                  ])}
                  onClick={() => onMedSelected(medication)}
                  disabled={existActiveMedId.has(medication.id)}
                >
                  <span
                    className={cn([
                      'text-sm text-neutral-dark font-semibold truncate',
                      existActiveMedId.has(medication.id) && 'text-warm-grey',
                    ])}
                  >
                    {medication.name || medication.brandNameAlternative}
                  </span>
                  {existActiveMedId.has(medication.id) && (
                    <Chip variant="info">Active</Chip>
                  )}
                </Button>
              )) || null}
              {data.length === 0 && (
                <div className="flex text-gray-500 min-h-[200px] justify-center items-center">
                  No medications found for &ldquo;{search}&rdquo;
                </div>
              )}
            </div> */}
          </div>
        )}
      </div>
      {!isLoading && !error && !data?.length && !search && (
        <div className="text-center text-gray-500">
          You have to type at least 3 characters to search for a medication
        </div>
      )}
    </div>
  )
}

EditMedication.displayName = 'EditMedication'
export default EditMedication

