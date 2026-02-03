'use client'
import React from 'react'
import useFetch from '@/hooks/useFetch'
import CompletedHealthEncountersContent from '@/components/completedHealthEncounters-content'
// @monogram/ui import removed

const CompletedHealthEncounters = () => {
  const { data, isLoading, error, refresh } = useFetch<any>(
    '/api/completed-health-encounters'
  )
  return (
    <div className="hovering-scroll relative">
      <h3 className="text-lg font-semibold mb-4">Completed Monogram Health Encounters</h3>
      <div className="absolute -top-10" id="complete-h-encounter"></div>
      <CompletedHealthEncountersContent
        data={data}
        isLoading={isLoading}
        error={error}
        refresh={refresh}
      />
    </div>
  )
}

export default CompletedHealthEncounters

