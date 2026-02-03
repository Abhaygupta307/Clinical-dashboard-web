'use client'
import { useQuery } from '@tanstack/react-query'
import { FC, useEffect, useState } from 'react'
import AutocompleteSearch, {
  AutocompleteSearchProps,
} from '../autocomplete-search'

interface MedAutocompleteSearchProps extends AutocompleteSearchProps {
  field: string
}

const MedicationAutocompleteSearch: FC<MedAutocompleteSearchProps> = ({
  field,
  apiUrl,
  ...props
}) => {
  const [options, setOptions] = useState<string[]>([])
  const { data } = useQuery<{
    [key: string]: string[]
  }>({
    queryKey: ['medication-ingredient-brand-search', apiUrl],
    queryFn: async () => {
      const res = await fetch(`${apiUrl}`).then((res) => res.json())
      return res
    },
    enabled: !!apiUrl,
    refetchOnWindowFocus: true,
  })

  useEffect(() => {
    if (data) {
      setOptions(data[field] || [])
    }
  }, [data, field])

  return (
    <AutocompleteSearch
      {...props}
      isAsync={false}
      options={options}
      apiUrl={undefined}
      localSearch
    />
  )
}

export default MedicationAutocompleteSearch

