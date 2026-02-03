import { getConfigSetting } from '@/libs/app-utils'
import { routeOptions } from '@/statics/constants'
import { NextRequest, NextResponse } from 'next/server'

const ROUTE_MAP: { [key: string]: string } = {
  Oral: 'Oral',
  Inhaled: 'Inhaled',
  Subcutaneous: 'Subcutaneous',
  'In Ear': 'In Ear',
  'In Eye': 'In Eye',
  Sublingual: 'Sublingual',
  Intramuscular: 'Intramuscular',
  Intravenous: 'Intravenous',
  Rectal: 'Rectal',
  Vaginal: 'Vaginal',
  Topical: 'Topical',
  Intranasal: 'Intranasal',
  Injection: 'Injection',
  'Per Tube': 'Per Tube',
}
const getData = async (
  term: string | null,
  only: string | null,
  rxNormCode: string | null,
  limit: string | null,
  by: string | null
) => {
  try {
    const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
    const token = await getConfigSetting('Salesforce:AccessToken')
    let query = `select id, Med_Display_Name__c, Name, Ingredient__c, Custom_Medication__c, Strength__c, Brand__c, Dose_Form__c, Term_Type__c, Athena_Med_ID__c, BrandNameAlternative, MedicationCode.CodeSet1.Rx_Norm_Code__c, MedicationCode.CodeSet1.Code, MedicationCode.CodeSet1.GPI_14_Code__c ,MedicationCode.CodeSet1.Id from Medication where MedicationCode.CodeSet1.Code != null and Status = 'Active'`
    if (!!rxNormCode) {
      query += ` and (MedicationCode.CodeSet1.Rx_Norm_Code__c in (${rxNormCode
        .split(',')
        .map((e) => `'${e}'`)
        .join(',')}) OR MedicationCode.CodeSet1.Code in (${rxNormCode
        .split(',')
        .map((e) => `'${e}'`)
        .join(',')}))`
    }
    if (!!term) {
      if (by === 'Brand') {
        query += ` and Brand__c = '${term}'`
      } else {
        query += ` and Ingredient__c = '${term}' and Brand__c = null`
      }
    }

    if (!!limit) {
      query += ` limit ${limit}`
    }

    if (!!only) {
      query = `select ${only} from Medication where ${only} like '%25${term}%25' GROUP BY ${only} limit 10`
    }
    const res = await fetch(
      `${sfBaseUrl}/services/data/v59.0/query?q=${query}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
      }
    )
    if (!res.ok) return Promise.reject(`Not Found with term: ${term}`)

    if (!!only) {
      const data =
        (await res.json()).records?.map((record: any) => record[only]) || []
      return data
    }

    const data =
      (await res.json()).records?.map((record: any) => ({
        id: record.Id,
        name: record.Med_Display_Name__c || record.Name,
        termType: record.Term_Type__c,
        ingredient: record.Ingredient__c,
        strength: record.Strength__c,
        brand: record.Brand__c,
        doseForm: record.Dose_Form__c,
        route: ROUTE_MAP[record.Dose_Form__c?.split(' ')?.[0]] || null,
        brandNameAlternative: record.BrandNameAlternative,
        athenaMedId: record.Athena_Med_ID__c,
        customMedication: record.Custom_Medication__c,
        rxNormCode:
          record.MedicationCode?.CodeSet1?.Code ||
          record.MedicationCode?.CodeSet1?.Rx_Norm_Code__c,
        gpi14Code: record.MedicationCode?.CodeSet1?.GPI_14_Code__c,
        codeSet1Id: record.MedicationCode?.CodeSet1?.Id,
      })) || []

    return data.filter(
      (e: any, idx: number) =>
        data.findIndex((d: any) => d.rxNormCode === e.rxNormCode) === idx
    )
  } catch (e: unknown) {
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(req: NextRequest) {
  const term = req.nextUrl.searchParams.get('search')
  const only = req.nextUrl.searchParams.get('only')
  const rxNormCode = req.nextUrl.searchParams.get('rxNormCode')
  const limit = req.nextUrl.searchParams.get('limit')
  const by = req.nextUrl.searchParams.get('by')

  try {
    const data = await getData(term, only, rxNormCode, limit, by)
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`ADMISSION_HISTORY: ${err}`)
    return NextResponse.json([], { status: 404 })
  }
}
