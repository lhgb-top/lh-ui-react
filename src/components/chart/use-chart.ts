/**
 * Chart 胶水层：@lh-ui/share/core/chart 渲染引擎的 React 适配
 *
 * 对应 plus 的 packages/components/chart/src/index.vue 的 <script setup> 部分。
 * 引擎（createChart / setOption / destroy / on）是框架无关的纯 SVG 命令式实现，
 * 本层只做 props → options 映射、生命周期接线与 locale 文案注入。
 *
 * React 特化纪律落点：
 * - render 纯净：createChart 全部在 useEffect 内，render 期零 DOM 操作
 * - StrictMode 幂等：cleanup 调 destroy，双调用（create → destroy → create）
 *   不残留 ResizeObserver 或事件订阅
 * - locale 响应式：useLhLocale 的 version 进 engineOptions 依赖，
 *   语言切换时重算文案并 setOption 重绘（对应 plus 读 lhlocale.version.value）
 * - data 引用稳定性：data 直接进更新 effect 依赖，若父组件每次 render
 *   都传新对象字面量会触发重绘；大数据量场景建议用 useMemo 稳定引用
 */
import { useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import type { ForwardedRef } from 'react'
import { createChart } from '@lh-ui/share/core/chart'
import type { LhChartData, LhChartInstance } from '@lh-ui/share/core/chart'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhComponentTheme } from '../../hooks'
import { useLhLocale } from '../../locale'
import { useLhConfigContext } from '../config-provider'
import type { LhChartProps } from './types'

export function useLhChart(props: LhChartProps, ref: ForwardedRef<HTMLDivElement>) {
  const {
    type = 'line',
    height = 320,
    smooth = false,
    stack = false,
    round = false,
    legend = true,
    tooltip = true,
    grid = true,
    animated = true,
    precision = 2,
    innerRadius,
    loading = false,
    ariaLabel,
    data,
    onLegendChange,
  } = props

  const ctx = useLhConfigContext()
  const { componentStyle } = useLhComponentTheme('chart', props, ctx)
  const { t, version: localeVersion } = useLhLocale()

  /** 宿主容器：引擎把 svg / 图例 / 提示层全部挂到这个 div 下 */
  const containerRef = useRef<HTMLDivElement>(null)
  /** 引擎实例非响应式数据，存 ref 避免 React 代理 */
  const instanceRef = useRef<LhChartInstance | null>(null)
  /** 更新 effect 首跑跳过：初值已在挂载 effect 内 setOption，避免重复全量重建 */
  const firstRunRef = useRef(true)
  /** 图例回调最新引用：订阅只挂一次，父组件重渲染换回调身份时不漏调 */
  const legendChangeRef = useRef(onLegendChange)
  legendChangeRef.current = onLegendChange

  /**
   * ref 句柄暴露宿主容器 DOM（与 forwardRef<HTMLDivElement> 语义一致）
   *
   * handle 在挂载 commit 后创建，containerRef.current 必已赋值；
   * 卸载后保持旧引用与 React ref 语义一致（ref.current 未必恒为 null）
   */
  useImperativeHandle(ref, () => containerRef.current as HTMLDivElement, [])

  /** props → 引擎 options（locale 文案在此映射，语言切换时重算） */
  const engineOptions = useMemo(
    () => ({
      type,
      height,
      smooth,
      stack,
      round,
      legend,
      tooltip,
      grid,
      animated,
      precision,
      // innerRadius 缺省传 0：donut 的 0.6 默认值由引擎按 type 兜底
      innerRadius: innerRadius ?? 0,
      loading,
      // ariaLabel 缺省时传 undefined：引擎用「系列名 + 图表类型」兜底
      ariaLabel,
      emptyText: t('chart.empty', '暂无数据'),
      loadingText: t('chart.loading', '加载中'),
    }),
    // version 入参：语言切换后 t() 取到新语言的空态 / 加载文案（t 本身是稳定引用）
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      type,
      height,
      smooth,
      stack,
      round,
      legend,
      tooltip,
      grid,
      animated,
      precision,
      innerRadius,
      loading,
      ariaLabel,
      t,
      localeVersion,
    ],
  )

  /** 宿主样式：主题变量层级覆盖 + sx 布局 */
  const hostStyle = useMemo(
    () => ({ ...componentStyle, ...sxToStyle(props.sx ?? {}) }),
    [componentStyle, props.sx],
  )

  /**
   * labels 缺失时按最长数据序列生成索引兜底（'1'/'2'/…）
   *
   * share types 契约定明「缺失时由 UI 层按索引兜底」，引擎本身按空 labels
   * 判空态；与 wxapp 端 resolveChartLabels 同口径。
   */
  const normalizedData = useMemo<LhChartData>(() => {
    if (Array.isArray(data.labels) && data.labels.length > 0) return data
    const maxLen = data.series.reduce((acc, s) => Math.max(acc, s?.data?.length ?? 0), 0)
    if (maxLen === 0) return data
    return { ...data, labels: Array.from({ length: maxLen }, (_, i) => String(i + 1)) }
  }, [data])

  /** 首次挂载：建实例 + 初次渲染 + 订阅图例事件（cleanup 保证 StrictMode 幂等） */
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const instance = createChart(container, engineOptions)
    instance.setOption(normalizedData, engineOptions)
    instanceRef.current = instance
    const unsubscribe = instance.on('legend-change', (payload) => {
      legendChangeRef.current?.(payload.legend)
    })
    return () => {
      unsubscribe()
      instance.destroy()
      instanceRef.current = null
    }
    // 仅挂载一次：后续数据 / 配置变更走下方更新 effect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** 数据或配置变化 → setOption（引擎内部浅合并，动画不重播；首跑跳过） */
  useEffect(() => {
    if (firstRunRef.current) {
      firstRunRef.current = false
      return
    }
    instanceRef.current?.setOption(normalizedData, engineOptions)
  }, [normalizedData, engineOptions])

  return { containerRef, hostStyle }
}
