import { getBiometricField } from '@/statics/biometric-results'
import { Analytes, BiometricData } from '@/types/data'
import { format, parse } from 'date-fns'

export const buildAnalytes = (data: BiometricData[]): Analytes[] => {
  const analyteMap: Record<string, any> = {}

  if (!data || data.length === 0) {
    return []
  }

  data.forEach((record) => {
    const { date, values } = record

    Object.entries(values).forEach(([name, value]) => {
      if (name.startsWith('Created')) {
        return
      }
      const field = getBiometricField(name as any)
      const label = field?.label
      const unit = field?.unit
      const order = field?.order

      if (value && value.trim() !== '') {
        if (!analyteMap[label]) {
          analyteMap[label] = []
        }
        analyteMap[label].push({
          date: date
            ? format(parse(date, 'yyyy-MM-dd', new Date()), 'MM/dd/yyyy')
            : '',
          value: unit ? `(${value} ${unit})` : value,
          order,
        })
      }
    })
  })

  return Object.entries(analyteMap)
    .map(([name, values]) => ({
      name,
      order: values[0]?.order,
      values: values.map((item: any) => ({
        date: item.date,
        value: item.value,
      })),
    }))
    ?.sort((a, b) => a.order - b.order)
}

export const getValidData = (data: BiometricData[]) => {
  return (data ?? [])
    .filter((data) => data.date !== '')
    .sort(
      (a: any, b: any) =>
        new Date(b.date).getTime() - new Date(a.date).getTime() ||
        new Date(b.values.CreatedDate).getTime() -
          new Date(a.values.CreatedDate).getTime()
    )
    .map((d) => ({ ...d, date: d.date.split(' ')[0] }))
}

