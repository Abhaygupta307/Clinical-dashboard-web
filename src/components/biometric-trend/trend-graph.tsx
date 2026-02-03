import {
  allLabsAndVitals,
  egfrColorCoding,
  getBpDiaCondition,
  getBpSysCondition,
  getDynamicYDomain,
  getGfrCondition,
  getWeightCondition,
} from '@/libs/utils'
import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from './rechart'
import { format } from 'date-fns'

const CustomizedDot = ({ active, ...props }: any) => {
  const { cx, cy, stroke, fill, value, biometric, index, length } = props

  const category = useMemo(() => {
    let result = null

    if (biometric === 'egfr') {
      result = egfrColorCoding[getGfrCondition(value?.[1])]
    } else if (biometric === 'bp-s') {
      result = getBpSysCondition(value?.[1])
    } else if (biometric === 'bp-d') {
      result = getBpDiaCondition(value?.[1])
    }

    return result
  }, [biometric, value])

  if (
    typeof cx !== 'number' ||
    typeof cy !== 'number' ||
    isNaN(cx) ||
    isNaN(cy)
  ) {
    return null
  }

  const isLastOrActive = index === length - 1 || active

  if (category !== 'need-action' && isLastOrActive && category !== 'bg-rose') {
    return (
      <svg
        x={cx - 5}
        y={cy - 5}
        width={100}
        height={100}
        viewBox="0 0 1024 1024"
      >
        <circle
          cx="50"
          cy="50"
          r="35"
          stroke={active ? '#fff' : stroke}
          strokeWidth="20"
          fill={active ? fill : '#fff'}
        ></circle>
        {/* <path d="M517.12 53.248q95.232 0 179.2 36.352t145.92 98.304 98.304 145.92 36.352 179.2-36.352 179.2-98.304 145.92-145.92 98.304-179.2 36.352-179.2-36.352-145.92-98.304-98.304-145.92-36.352-179.2 36.352-179.2 98.304-145.92 145.92-98.304 179.2-36.352zM663.552 261.12q-15.36 0-28.16 6.656t-23.04 18.432-15.872 27.648-5.632 33.28q0 35.84 21.504 61.44t51.2 25.6 51.2-25.6 21.504-61.44q0-17.408-5.632-33.28t-15.872-27.648-23.04-18.432-28.16-6.656zM373.76 261.12q-29.696 0-50.388 25.088t-20.992 60.928 20.992 61.44 50.388 25.6 50.176-25.6 20.48-61.44-20.48-60.928-50.176-25.088zM520.192 602.112q-51.2 0-97.28 9.728t-82.944 27.648-62.464 41.472-35.84 51.2q-1.024 1.024-1.024 2.048-1.024 3.072-1.024 8.704t2.56 11.776 7.168 11.264 12.8 6.144q25.6-27.648 62.464-50.176 31.744-19.456 79.36-35.328t114.176-15.872q67.584 0 116.736 15.872t81.92 35.328q37.888 22.528 63.488 50.176 17.408-5.12 19.968-18.944t0.512-18.944-3.072-7.168-1.024-3.072q-26.624-55.296-100.352-88.576t-176.128-33.28z" /> */}
      </svg>
    )
  }

  if (isLastOrActive) {
    return (
      <svg
        x={cx - 5}
        y={cy - 5}
        width={100}
        height={100}
        fill="green"
        viewBox="0 0 1024 1024"
      >
        <circle
          cx="50"
          cy="50"
          r="35"
          stroke={active ? 'white' : '#FF585D'}
          strokeWidth="20"
          fill={active ? '#FF585D' : 'white'}
        ></circle>
        {/* <path d="M517.12 53.248q95.232 0 179.2 36.352t145.92 98.304 98.304 145.92 36.352 179.2-36.352 179.2-98.304 145.92-145.92 98.304-179.2 36.352-179.2-36.352-145.92-98.304-98.304-145.92-36.352-179.2 36.352-179.2 98.304-145.92 145.92-98.304 179.2-36.352zM663.552 261.12q-15.36 0-28.16 6.656t-23.04 18.432-15.872 27.648-5.632 33.28q0 35.84 21.504 61.44t51.2 25.6 51.2-25.6 21.504-61.44q0-17.408-5.632-33.28t-15.872-27.648-23.04-18.432-28.16-6.656zM373.76 261.12q-29.696 0-50.388 25.088t-20.992 60.928 20.992 61.44 50.388 25.6 50.176-25.6 20.48-61.44-20.48-60.928-50.176-25.088zM520.192 602.112q-51.2 0-97.28 9.728t-82.944 27.648-62.464 41.472-35.84 51.2q-1.024 1.024-1.024 2.048-1.024 3.072-1.024 8.704t2.56 11.776 7.168 11.264 12.8 6.144q25.6-27.648 62.464-50.176 31.744-19.456 79.36-35.328t114.176-15.872q67.584 0 116.736 15.872t81.92 35.328q37.888 22.528 63.488 50.176 17.408-5.12 19.968-18.944t0.512-18.944-3.072-7.168-1.024-3.072q-26.624-55.296-100.352-88.576t-176.128-33.28z" /> */}
      </svg>
    )
  }

  return null
}

export function BPTrendGraph({ data, width }: { data: any[]; width: number }) {
  const renderLegend = (value: string) => {
    return (
      <span className="text-neutral-secondary text-[12px]">
        {value === 'a' ? 'Systolic' : 'Diastolic'}
      </span>
    )
  }

  const renderTooltip = (value: string, entry: any) => {
    const getCondition = () => {
      if (entry === 'a') return getBpSysCondition(Number(value))
      return getBpDiaCondition(Number(value))
    }
    const condition = getCondition()
    return [
      <span
        key={'tooltip-item'}
        className="mt-4"
        style={{ color: condition === 'need-action' ? '#FF585D' : '#000' }}
      >
        {entry === 'a' ? 'SBP' : 'DBP'}: {value}
      </span>,
      null,
    ]
  }

  const allValues = data.flatMap((d) => [d.a, d.b])
  const [yMin, yMax] = getDynamicYDomain(allValues)

  return (
    <AreaChart
      width={width}
      height={250}
      data={data}
      className="!w-full ml-[4px] mt-2"
      margin={{ top: 10, right: 10, left: -10, bottom: 20 }}
    >
      <defs>
        <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#B0C4DE" stopOpacity={0.3} />
          <stop offset="95%" stopColor="#B0C4DE" stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#00C389" stopOpacity={0.3} />
          <stop offset="95%" stopColor="#00C389" stopOpacity={0.3} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="4 4" />
      <XAxis
        dataKey="date"
        tickFormatter={(date) => format(new Date(date), 'dd MMM yyyy')}
        tick={{ fontSize: 12, fill: '#616161', dy: 15 }}
        tickLine={{ stroke: '#ccc' }}
        axisLine={{ stroke: '#ccc', strokeWidth: 1 }}
      />
      <YAxis
        domain={[yMin, yMax]}
        tick={{ fontSize: 12, fill: '#616161', dx: -10 }}
        tickLine={{ stroke: '#ccc' }}
        axisLine={{ stroke: '#ccc', strokeWidth: 1 }}
      />
      <Tooltip formatter={renderTooltip} />
      <Legend
        verticalAlign="top"
        iconType="circle"
        iconSize={10}
        height={40}
        formatter={renderLegend}
      />
      <Area
        activeDot={<CustomizedDot active biometric="bp-s" />}
        type="monotone"
        dataKey="a"
        stroke="#00C389"
        fill="url(#colorA)"
        strokeWidth={2}
        dot={<CustomizedDot biometric="bp-s" length={data.length} />}
      />
      <Area
        activeDot={<CustomizedDot active biometric="bp-d" />}
        type="monotone"
        dataKey="b"
        stroke="#B0C4DE"
        strokeWidth={2}
        fill="url(#colorB)"
        dot={<CustomizedDot biometric="bp-d" length={data.length} />}
      />
    </AreaChart>
  )
}

export function EgfrTrendGraph({
  data,
  width,
}: {
  data: any[]
  width: number
}) {
  const egfrValues = data.map((d) => d.a)
  const [yMin, yMax] = getDynamicYDomain(egfrValues)

  const renderTooltip = (value: string) => {
    const condition = getGfrCondition(Number(value))
    return [
      <span
        className="mt-4"
        key={'value-item'}
        style={{
          color: ['warning2', 'need-action'].includes(condition)
            ? '#FF585D'
            : '#000',
        }}
      >
        eGFR: {value}
      </span>,
      null,
    ]
  }

  return (
    <AreaChart
      width={width}
      height={250}
      data={data}
      className="!w-full ml-[4px] mt-2"
      margin={{ top: 10, right: 10, left: -10, bottom: 20 }}
    >
      <defs>
        <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#00C389" stopOpacity={0.3} />
          <stop offset="95%" stopColor="#00C389" stopOpacity={0.3} />
        </linearGradient>
      </defs>

      <CartesianGrid strokeDasharray="4 4" />
      <XAxis
        dataKey="date"
        tickFormatter={(date) => format(new Date(date), 'dd MMM yyyy')}
        tick={{ fontSize: 12, fill: '#616161', dy: 15 }}
        tickLine={false}
        axisLine={{ stroke: '#ccc', strokeWidth: 1 }}
      />

      <YAxis
        domain={[yMin, yMax]}
        tick={{ fontSize: 12, fill: '#616161', dx: -10 }}
        tickLine={false}
        axisLine={{ stroke: '#ccc', strokeWidth: 1 }}
      />
      <Tooltip formatter={renderTooltip} />
      <Area
        activeDot={<CustomizedDot active biometric="egfr" />}
        type="monotone"
        dataKey="a"
        stroke="#00C389"
        strokeWidth={2}
        fill="url(#colorA)"
        dot={<CustomizedDot biometric="egfr" length={data.length} />}
      />
    </AreaChart>
  )
}

export function WeightTrendGraph({
  data,
  width,
}: {
  data: any[]
  width: number
}) {
  const weightValues = data.map((d) => d.a)
  const [yMin, yMax] = getDynamicYDomain(weightValues)
  const renderTooltip = (value: string, entry: any, props: any) => {
    const condition = getWeightCondition(Number(props.payload.weightDifference))
    return [
      <span
        key={'value-item'}
        className="mt-4"
        style={{
          color: ['warning1', 'warning2'].includes(condition)
            ? '#FF585D'
            : '#000',
        }}
      >
        Weight: {value}
      </span>,
      null,
    ]
  }

  return (
    <AreaChart
      width={width}
      height={250}
      data={data}
      className="!w-full ml-[4px] mt-2"
      margin={{ top: 10, right: 10, left: -10, bottom: 20 }}
    >
      <defs>
        <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#00C389" stopOpacity={0.3} />
          <stop offset="95%" stopColor="#00C389" stopOpacity={0.3} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="4 4" />
      <XAxis
        dataKey="date"
        tickFormatter={(date) => format(new Date(date), 'dd MMM  yyyy')}
        tick={{ fontSize: 12, fill: '#616161', dy: 15 }}
        tickLine={false}
        axisLine={{ stroke: '#ccc', strokeWidth: 1 }}
      />

      <YAxis
        domain={[yMin, yMax]}
        tick={{ fontSize: 12, fill: '#616161', dx: -10 }}
        tickLine={false}
        axisLine={{ stroke: '#ccc', strokeWidth: 1 }}
      />
      <Tooltip formatter={renderTooltip} />
      <Area
        activeDot={<CustomizedDot active biometric="weight" />}
        type="monotone"
        dataKey="a"
        stroke="#00C389"
        fill="url(#colorA)"
        dot={<CustomizedDot biometric="weight" length={data.length} />}
      />
    </AreaChart>
  )
}

export function GeneralTrendGraph({
  clinicalSelection,
  data,
  width,
}: {
  clinicalSelection: string
  data: any[]
  width: number
}) {
  const title =
    allLabsAndVitals.find((item) => item.id === clinicalSelection)?.name || ''
  const values = data.map((d) => d.a)
  const [yMin, yMax] = getDynamicYDomain(values)

  const renderTooltip = (value: string, entry: any, props: any) => {
    return [
      <span className="mt-4" key="value-item" style={{ color: '#000' }}>
        {title}: {value}
      </span>,
      null,
    ]
  }

  return (
    <AreaChart
      width={width}
      height={250}
      data={data}
      className="!w-full ml-[4px] mt-2 "
      margin={{ top: 10, right: 10, left: -10, bottom: 20 }}
    >
      <defs>
        <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#00C389" stopOpacity={0.3} />
          <stop offset="95%" stopColor="#00C389" stopOpacity={0.3} />
        </linearGradient>
      </defs>

      <CartesianGrid strokeDasharray="4 4" stroke="#D6D6D6" />
      <XAxis
        dataKey="date"
        tickFormatter={(date) => format(new Date(date), 'dd MMM yyyy')}
        tick={{ fontSize: 12, fill: '#616161', dy: 10 }}
        axisLine={{ stroke: '#ccc', strokeWidth: 1 }}
        tickLine={false}
      />
      <YAxis
        domain={[yMin, yMax]}
        tick={{ fontSize: 12, fill: '#616161', dx: -10 }}
        axisLine={{ stroke: '#ccc', strokeWidth: 1 }}
        tickLine={false}
      />
      <Tooltip formatter={renderTooltip} />
      <Area
        activeDot={<CustomizedDot active biometric={title} />}
        type="monotone"
        dataKey="a"
        stroke="#00C389"
        strokeWidth={2}
        fill="url(#colorA)"
        dot={
          <CustomizedDot biometric={clinicalSelection} length={data.length} />
        }
      />
    </AreaChart>
  )
}

