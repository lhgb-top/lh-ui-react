/**
 * Chart 统计图组件（薄渲染层）
 *
 * 与 plus 的 chart 模板一一对应：宿主 div + 引擎接管内部 DOM。
 * 图表全部视觉元素（svg / 图例 / 提示层 / 空态 / 加载遮罩）由
 * @lh-ui/share/core/chart 的渲染引擎构建，样式来自 share/styles/chart，
 * 本组件只提供容器与主题 / sx 样式。
 */
import { forwardRef } from 'react'
import { useLhChart } from './use-chart'
import type { LhChartProps } from './types'

export const LhChart = forwardRef<HTMLDivElement, LhChartProps>((props, ref) => {
  const { containerRef, hostStyle } = useLhChart(props, ref)

  return <div ref={containerRef} className="lh-chart-host" style={hostStyle} />
})

LhChart.displayName = 'LhChart'
