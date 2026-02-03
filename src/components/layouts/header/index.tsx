'use client'
// @monogram/ui import removed
// @monogram/ui import removed
import styles from './index.module.scss'
import { useContext, useRef, useState } from 'react'
import { PatientContext } from '@/providers/patient-provider'
import { getCookie } from 'cookies-next'

function Header() {
  const searchRef = useRef<HTMLInputElement>(null)
  const [currentSerched, setCurrentSearched] = useState('')
  const { patientId, setPatientId, doRefresh } = useContext(PatientContext)
  const onSearch = () => {
    setPatientId(searchRef.current?.value || '')
    setCurrentSearched(searchRef.current?.value || '')
  }

  const onRefresh = () => {
    doRefresh()
  }
  return (
    <>
      <div className={`${styles.container} hidden`}>
        <div className="flex justify-center dark:bg-dark-grey items-center py-2 px-6  overflow-x-hidden">
          <div className="flex gap-2 items-center">
            <Input
              defaultValue={getCookie('patient_id')?.toString() || ''}
              type="text"
              ref={searchRef}
              onChange={(e) => setCurrentSearched(e.target.value)}
              placeholder="Patient ID"
              className="min-w-[238px]"
              data-testid={'input-field'}
            />
            <Button
              onClick={
                patientId && currentSerched == patientId ? onRefresh : onSearch
              }
              variant={'outline'}
              data-testid={'search-button'}
            >
              Search
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

export default Header

