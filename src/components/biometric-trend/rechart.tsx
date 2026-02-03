import type {
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

const LegendImpl: typeof Legend =
  require('recharts/es6/component/Legend').Legend
const AreaChartImpl: typeof AreaChart =
  require('recharts/es6/chart/AreaChart').AreaChart
const CartesianGridImpl: typeof CartesianGrid =
  require('recharts/es6/cartesian/CartesianGrid').CartesianGrid
const AreaImpl: typeof Area = require('recharts/es6/cartesian/Area').Area
const XAxisImpl: typeof XAxis = require('recharts/es6/cartesian/XAxis').XAxis
const YAxisImpl: typeof YAxis = require('recharts/es6/cartesian/YAxis').YAxis
const TooltipImpl: typeof Tooltip =
  require('recharts/es6/component/Tooltip').Tooltip

export {
  LegendImpl as Legend,
  AreaChartImpl as AreaChart,
  AreaImpl as Area,
  XAxisImpl as XAxis,
  YAxisImpl as YAxis,
  TooltipImpl as Tooltip,
  CartesianGridImpl as CartesianGrid,
}

