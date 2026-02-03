'use client'
import React from 'react'
import useFetch from '@/hooks/useFetch'
import CompletedHealthEncountersContent from '@/components/completedHealthEncounters-content'
import { Card } from '@/components/ui/card'

const CompletedHealthEncounters = () => {
  const { data, isLoading, error, refresh } = useFetch<any>(
    '/api/completed-health-encounters'
  )
  return (
    <Card
      id="complete-h-encounter"
      className="hovering-scroll"
    >
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Completed Monogram Health Encounters</h2>
        <CompletedHealthEncountersContent
          data={data}
          isLoading={isLoading}
          error={error}
          refresh={refresh}
        />
      </div>
    </Card>
  )
}

export default CompletedHealthEncounters
