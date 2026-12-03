/**
 * Chart 组件 Props（与 plus 的 LhChartProps 同名同义同构）
 *
 * 新增组件规范：类型从子路径 @lh-ui/share/core/chart 引 core 类型，
 * 从 @lh-ui/share/core/shared 引共享类型，永不走根 barrel。
 */
import type { LhChartType, LhChartData, LhChartLegendItem } from '@lh-ui/share/core/chart'
import type { LhSxProps } from '@lh-ui/share/core/shared'

export interface LhChartProps {
  /** 图表类型，默认 'line' */
  type?: LhChartType
  /** 图表数据（类目标签 + 数据系列；pie / donut 取首个系列） */
  data: LhChartData
  /** 画布高度 px，默认 320 */
  height?: number
  /** 折线 / 面积平滑（单调三次贝塞尔，防过冲） */
  smooth?: boolean
  /** 堆叠（仅 bar / area 生效；负值按 0 计入） */
  stack?: boolean
  /** 柱圆角（仅 bar 生效） */
  round?: boolean
  /** 显示图例（可点击显隐系列），默认 true */
  legend?: boolean
  /** 显示悬浮提示层，默认 true */
  tooltip?: boolean
  /** 显示网格线与坐标轴标签，默认 true */
  grid?: boolean
  /** 入场动画（仅首次渲染），默认 true */
  animated?: boolean
  /** 数值小数位上限，默认 2 */
  precision?: number
  /** 饼图内半径比例（0-0.95；donut 默认 0.6，pie 默认 0，由引擎按 type 兜底） */
  innerRadius?: number
  /** 加载遮罩 */
  loading?: boolean
  /** 无障碍可达名称（缺省时由引擎用「系列名 + 图表类型」兜底） */
  ariaLabel?: string
  /** 图例显隐变化（引擎 legend-change 事件转发；非受控，显隐状态在引擎内部维护） */
  onLegendChange?: (legend: LhChartLegendItem[]) => void
  /** 组件级主题变量（覆盖 ConfigProvider 与全局，键自动加 --lh- 前缀） */
  themeVars?: Record<string, string>
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhChartType, LhChartData, LhChartLegendItem }
