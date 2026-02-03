import { getConfigSetting } from '@/libs/app-utils'
import { NextRequest, NextResponse } from 'next/server'

const getSFData = async (
  query: string
): Promise<{ ok: boolean; json: () => { records: any[] } }> => {
  return new Promise(async (resolve) => {
    const allRecords: any[] = []
    try {
      const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
      const token = await getConfigSetting('Salesforce:AccessToken')
      let url:
        | string
        | null = `${sfBaseUrl}/services/data/v59.0/query?q=${query}`

      while (url) {
        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
          },
          cache: 'no-cache',
        })

        const data = await res.json()

        if (!res.ok) {
          throw new Error(
            `Error fetching SF data: ${res.status} ${res.statusText} - ${
              data?.message || 'No message'
            }`
          )
        }

        allRecords.push(...data.records)

        if (!data.done && data.nextRecordsUrl) {
          url = `${sfBaseUrl}${data.nextRecordsUrl}`
        } else {
          url = null
        }
      }

      resolve({ ok: true, json: () => ({ records: allRecords }) })
    } catch (err) {
      resolve({ ok: false, json: () => ({ records: allRecords }) })
    }
  })
}

const getData = async (
  patientId: string,
  status: string[] | null,
  athenaId: string | null,
  deptId: string | null
) => {
  try {
    const sfBaseUrl = await getConfigSetting('Salesforce:BaseUrl')
    const token = await getConfigSetting('Salesforce:AccessToken')
    let athenaRes, sfRes
    const statuses = status?.map((s) => `'${s.replaceAll('_', ' ')}'`) || [
      `'ACTIVE'`,
      `'HISTORIC'`,
      `'ENTERED IN ERROR'`,
    ]

    const query = `Select id, Quantity__c, Stop_Reason__c, Medication_Description__c, Sig__c, Stop_Date__c, Claim_Reversed__c, Medication_Name__c, SourceSystemIdentifier, Days_Supply__c, Fill_Date__c, Prescriber__c, Prescribing_Provider_Address_1__c, Prescribing_Provider_Address_2__c, Prescribing_Provider_City__c, Prescribing_Provider_State__c, Prescribing_Provider_ZIP__c, Claim_ID__c, NDC__c, Status, Status_Change_Date__c, Pharmacy_Claims__c, Pharmacy_Name__c, Start_Date__c, Patient_Paid_Amount__c, MedicationRequest.Id, MedicationRequest.Pharmacy_NPI__c, MedicationRequest.Prescribing_Provider_NPI__c, MedicationRequest.Pharmacy_B_D_Indicator__c, MedicationRequest.Claim_ID__c, MedicationRequest.NDC__c, MedicationRequest.Prescriber__c, MedicationRequest.Pharmacy_Name__c, MedicationRequest.InitialFillDuration, MedicationRequest.InitialFillQuantity, MedicationRequest.Prescription_Date__c, MedicationRequest.Pharmacy_Address__c, MedicationRequest.Diagnosis__c, Medication.Id, Medication.Med_Display_Name__c, Medication.Name, Medication.Custom_Medication__c, Medication.Dose_Form__c, Medication.BrandNameAlternative, Medication.Athena_Med_ID__c, Medication.MedicationCode.CodeSet1.Rx_Norm_Code__c, Medication.MedicationCode.CodeSet1.Code, Medication.MedicationCode.CodeSet1.GPI_14_Code__c ,Medication.MedicationCode.CodeSet1.Id,(select Id, Dose__c, Unit__c, Route__c, How_Often__c, Use_Instructions__c, Time_s_of_Day__c, Status__c, PatientInstruction, Comments, Monitoring_Provider__c, LastModifiedBy.Name, LastModifiedDate, Last_Modified_by_User__r.Name,Last_Modified_by_User__c, Medication_Description__c, Date_Last_Modified_by_User__c from PMDParents) from MedicationStatement where (Patient.ID__c='${patientId}' OR Patient.Athena_ID_Text__c='${patientId}') AND Status in (${statuses.join(
      ','
    )}) Order by Medication.Name asc nulls last`

    if (deptId && athenaId) {
      athenaRes = fetch(
        `${process.env.API_BASE_URL}/v2/patients/${athenaId}/medications/${deptId}`,
        { cache: 'force-cache', next: { revalidate: 60 * 5 } }
      )
    }

    sfRes = fetch(`${sfBaseUrl}/services/data/v59.0/query?q=${query}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
      },
      cache: 'no-cache',
    })

    const [athenaResponse, sfResponse] = await Promise.allSettled([
      athenaRes,
      // sfRes,
      getSFData(query),
    ])
    const sfData =
      sfResponse.status === 'fulfilled' && sfResponse.value.ok
        ? await sfResponse.value.json()
        : null
    const athenaData =
      athenaResponse.status === 'fulfilled' && athenaResponse.value?.ok
        ? await athenaResponse?.value?.json()
        : null

    const sfRecords =
      sfData?.records.map((record: any) => ({
        claimId: record.Claim_ID__c,
        id: record.Id,
        medicationRequest: record.MedicationRequest
          ? {
              id: record.MedicationRequest.Id,
              prescriber: record.MedicationRequest.Prescriber__c,
              pharmacyName: record.MedicationRequest.Pharmacy_Name__c,
              pharmacyAddress: record.MedicationRequest.Pharmacy_Address__c,
              diagnosis: record.MedicationRequest.Diagnosis__c,
              ndc: record.MedicationRequest.NDC__c,
              pharmBDIndicator:
                record.MedicationRequest.Pharmacy_B_D_Indicator__c,
              claimId: record.MedicationRequest.Claim_ID__c,
              npi: record.MedicationRequest.Pharmacy_NPI__c,
              prescribingProviderNpi:
                record.MedicationRequest.Prescribing_Provider_NPI__c,
              initialFillDuration: record.MedicationRequest.InitialFillDuration,
              initialFillQuantity: record.MedicationRequest.InitialFillQuantity,
              presriptionDate: record.MedicationRequest.Prescription_Date__c,
            }
          : null,
        startDate: record.Start_Date__c,
        status: record.Status,
        readonly: !record.Medication?.MedicationCode?.CodeSet1?.Code,
        fillDate: record.Fill_Date__c,
        claimReversed: record.Claim_Reversed__c,
        pharmacyClaims: record.Pharmacy_Claims__c,
        pharmacyName: record.Pharmacy_Name__c,
        patientPaidAmount: record.Patient_Paid_Amount__c,
        medicationDescription:
          record.PMDParents?.records?.slice(0, 1)?.[0]
            .Medication_Description__c || record.Medication_Description__c,
        prescriberProviderAddress1: record.Prescribing_Provider_Address_1__c,
        prescriberProviderAddress2: record.Prescribing_Provider_Address_2__c,
        prescriberProviderCity: record.Prescribing_Provider_City__c,
        prescriber: record.Prescriber__c,
        prescriberProviderState: record.Prescribing_Provider_State__c,
        prescriberProviderZip: record.Prescribing_Provider_ZIP__c,
        ndc: record.NDC__c,
        sourceSystem: record.SourceSystemIdentifier,
        quantity: record.Quantity__c,
        daysSupply: record.Days_Supply__c,
        medicationName: record.Medication_Name__c,
        sig: record.Sig__c,
        stopReason: record.Stop_Reason__c,
        stopDate: record.Stop_Date__c,
        isValidMedId: !!record.Medication?.Athena_Med_ID__c,
        medicationDosage:
          record.PMDParents?.records
            ?.filter(
              (pmd: any) =>
                pmd.Status__c?.toLowerCase() === record.Status?.toLowerCase()
            )
            ?.slice(0, 1)
            ?.map((dosage: any) => ({
              id: dosage.Id,
              dose: dosage.Dose__c,
              route: dosage.Route__c,
              howOften: dosage.How_Often__c,
              useInstructions: dosage.Use_Instructions__c,
              timeOfDay: dosage.Time_s_of_Day__c,
              patientInstruction: dosage.PatientInstruction,
              comments: dosage.Comments,
              monitoringProvider: dosage.Monitoring_Provider__c,
              lastModifiedByName: dosage.LastModifiedBy?.Name || null,
              lastModifiedDate: dosage.LastModifiedDate,
              lastModifiedByUserName:
                dosage.Last_Modified_by_User__r?.Name || null,
              dateLastModifiedByUser: dosage.Date_Last_Modified_by_User__c,
              unit: dosage.Unit__c,
              lastModifiedByUserId: dosage.Last_Modified_by_User__c,
              medicationDescription: dosage.Medication_Description__c,
            }))?.[0] || null,
        medication: record.Medication
          ? {
              id: record.Medication.Id,
              athenaMedId: record.Medication.Athena_Med_ID__c,
              name:
                record.Medication.Med_Display_Name__c || record.Medication.Name,
              brandNameAlternative: record.Medication.BrandNameAlternative,
              rxNormCode:
                record.Medication.MedicationCode.CodeSet1.Code ||
                record.Medication.MedicationCode.CodeSet1.Rx_Norm_Code__c,
              gpi14Code:
                record.Medication.MedicationCode.CodeSet1.GPI_14_Code__c,
              doseForm: record.Medication.Dose_Form__c,
              customMedication: record.Medication.Custom_Medication__c,
            }
          : null,
      })) || []
    let athenaRecords =
      athenaData?.medications
        ?.flatMap((meds: any) => meds)
        ?.sort((a: any, b: any) => {
          return a.medication.localeCompare(b.medication)
        })
        ?.map((med: any) => ({ ...med, rxnorm: med.rxnorm?.[0] })) || []

    athenaRecords = athenaRecords
      ?.filter(
        (med: any, idx: number) =>
          athenaRecords.findIndex((e: any) => e.rxnorm === med.rxnorm) == idx
      )
      ?.map((record: any) => ({
        readonly: !record.rxnorm,
        entryId: record.medicationentryid,
        name: record.medication,
        medicationDosage: {
          route: record.route,
        },
        medicationRequest: {
          id: '',
          pharmacyName: record.pharmacyname,
          athenaEncounterId: record.encounterid,
          rxNormCode: record.rxnorm,
          prescriber: record.prescriberby,
        },
        sig: record.unstructuredsig,
        stopReason: record.stopreason,
        status: record.status,
        prescriber: record.prescriberby,
        pharmacyName: record.pharmacyname,
        quantity: record.quantity,
        isValidMedId: record.isValidMedId,
        medication: {
          gpi14Code: record.gpi14Code,
          name: record.medication,
          athenaMedId: record.medicationid,
          rxNormCode: record.rxnorm,
        },
      }))
    return { sfRecords, athenaRecords }
  } catch (e: unknown) {
    console.log(e)
    if (e instanceof TypeError) return Promise.reject(e.message)
    else return Promise.reject('Unknown Error')
  }
}

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get('status')
  const patientId = request.nextUrl.searchParams.get('patientId')
  const athenaId = request.nextUrl.searchParams.get('athenaId')
  const athenaDepartmentId =
    request.nextUrl.searchParams.get('athenaDepartmentId')
  try {
    if (!patientId) {
      return Promise.reject('no patient id included')
    }

    const data = await getData(
      patientId,
      status?.split(',') || null,
      athenaId,
      athenaDepartmentId
    )
    return NextResponse.json(data)
  } catch (err: any) {
    console.error(`ADMISSION_HISTORY: ${err}`)
    return NextResponse.json(null, { status: 404 })
  }
}
