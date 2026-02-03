import { NextResponse } from 'next/server'

const filteredEnvVars = Object.fromEntries(
  Object.entries(process.env).filter(
    ([key]) => key === 'APP_CONFIG_CONNECTION_STRING'
  )
)
export async function GET() {
  return NextResponse.json({ ...filteredEnvVars })
}
