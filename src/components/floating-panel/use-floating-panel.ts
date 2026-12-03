/**
 * FloatingPanel 胶水层：share/core/floating-panel 纯函数 + 指针拖拽
 *
 * 对应各端 floating-panel 组件的视图模型部分（web 端 fixed 底部面板）：
 * 锚点经 `normalizeAnchors` 按视口高度换算并升序去重；头部（或
 * `contentDraggable` 时的内容区）pointerdown 记录拖拽基准，move 期间走
 * `computeDragHeight` 跟手（叠加 --dragging 关闭高度过渡），松手经
 * `resolveSnapIndex` 吸附到最近锚点并提交档位。
 *
 * 【StrictMode 纪律】拖拽基准挂 ref；档位走 useControlled（受控优先）；
 * 视口高度用 effect 成对监听 resize；document 指针监听由 dragging 状态
 * 驱动挂摘，render 期只做幂等镜像。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import {
  anchorHeightAt,
  computeDragHeight,
  getFloatingPanelAria,
  getFloatingPanelClassNames,
  getContentDraggableClass,
  normalizeAnchors,
  resolveFloatingPanelProps,
  resolveSnapIndex,
} from '@lh-ui/share/core/floating-panel'
import type { LhFloatingPanelAnchors } from '@lh-ui/share/core/floating-panel'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import type { LhFloatingPanelProps } from './types'

/** 拖拽基准：起点指针 y + 起点面板高度 */
interface LhFloatingPanelDragBase {
  startY: number
  startHeight: number
}

export function useLhFloatingPanel(props: LhFloatingPanelProps) {
  const {
    anchors,
    modelValue,
    contentDraggable,
    safeAreaInsetBottom,
    disabled,
    onIndexChange,
    onHeightChange,
    label,
  } = props

  /** 契约归一：contentDraggable / safeAreaInsetBottom / disabled 默认值 */
  const resolved = useMemo(
    () => resolveFloatingPanelProps({ contentDraggable, safeAreaInsetBottom, disabled }),
    [contentDraggable, safeAreaInsetBottom, disabled],
  )

  // 视口高度：百分比锚点的换算基准（jsdom 默认 768）；resize 时成对刷新
  const [viewportHeight, setViewportHeight] = useState(() =>
    typeof window === 'undefined' ? 0 : window.innerHeight,
  )
  useEffect(() => {
    if (typeof window === 'undefined') return
    const onResize = () => setViewportHeight(window.innerHeight)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  /** 锚点归一：百分比换算 px + 升序去重（空列表回退默认 [60, '40%']） */
  const anchorSet: LhFloatingPanelAnchors = useMemo(
    () => normalizeAnchors(anchors, viewportHeight),
    [anchors, viewportHeight],
  )

  /**
   * 受控 / 非受控档位：modelValue 为受控值，未传时内部态从 0 起步
   * （最低锚点档，与各端默认对齐）。
   */
  const [index, setIndex] = useControlled<number>({
    value: modelValue,
    // 仅非受控时给内部态起步值（避免与受控 value 混用告警）
    defaultValue: modelValue === undefined ? 0 : undefined,
    onChange: onIndexChange,
  })

  /** 档位钳制到锚点区间（越界 modelValue 收敛到首 / 末档） */
  const safeIndex = useMemo(() => {
    const max = Math.max(anchorSet.px.length - 1, 0)
    return Math.min(Math.max(index, 0), max)
  }, [index, anchorSet.px.length])

  /** 拖拽中的跟手高度（null = 未拖拽，取当前档位锚点高度） */
  const [dragHeight, setDragHeight] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)

  const height = dragHeight ?? anchorHeightAt(safeIndex, anchorSet.px)

  // 可变态镜像（document 监听器 / 拖拽基准读 ref 免闭包 stale）
  const dragRef = useRef<LhFloatingPanelDragBase | null>(null)
  const heightRef = useRef(height)
  heightRef.current = height
  const dragHeightRef = useRef<number | null>(dragHeight)
  dragHeightRef.current = dragHeight
  const indexRef = useRef(safeIndex)
  indexRef.current = safeIndex
  const anchorPxRef = useRef<number[]>(anchorSet.px)
  anchorPxRef.current = anchorSet.px
  const onHeightChangeRef = useRef(onHeightChange)
  onHeightChangeRef.current = onHeightChange

  /** 起拖：记录指针基准，头部与内容区共用 */
  const onDragStart = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (resolved.disabled) return
      // 仅主键 / 触摸 / 笔起拖（右键等非主键交给浏览器上下文）
      if (event.button !== undefined && event.button !== 0) return
      event.preventDefault()
      dragRef.current = { startY: event.clientY, startHeight: heightRef.current }
      setDragging(true)
      // 指针捕获：拖出面板仍持续接收事件（jsdom 无此 API，守卫跳过）
      const target = event.currentTarget
      if (typeof target.setPointerCapture === 'function') {
        target.setPointerCapture(event.pointerId)
      }
    },
    [resolved.disabled],
  )

  /** 跟手：松手前的高度一律走 computeDragHeight 钳制到锚点区间 */
  const onDragMove = useCallback((event: PointerEvent) => {
    const drag = dragRef.current
    if (!drag) return
    const next = computeDragHeight(
      drag.startHeight,
      drag.startY,
      event.clientY,
      anchorPxRef.current,
    )
    setDragHeight(next)
    onHeightChangeRef.current?.(next)
  }, [])

  /** 松手吸附：最近锚点档位，提交档位并回灌终值高度 */
  const onDragEnd = useCallback(() => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag) return
    setDragging(false)
    const fromHeight = dragHeightRef.current ?? drag.startHeight
    const snapIndex = resolveSnapIndex(fromHeight, anchorPxRef.current)
    setDragHeight(null)
    // 受控优先：档位真正变化才提交（onIndexChange 由 useControlled 转发）
    if (snapIndex !== indexRef.current) {
      setIndex(snapIndex)
    }
    onHeightChangeRef.current?.(anchorHeightAt(snapIndex, anchorPxRef.current))
  }, [setIndex])

  // 拖拽期间监听 document 指针事件（指针移出面板仍跟手，与 slider 同款接线）
  useEffect(() => {
    if (!dragging) return
    document.addEventListener('pointermove', onDragMove)
    document.addEventListener('pointerup', onDragEnd)
    document.addEventListener('pointercancel', onDragEnd)
    return () => {
      document.removeEventListener('pointermove', onDragMove)
      document.removeEventListener('pointerup', onDragEnd)
      document.removeEventListener('pointercancel', onDragEnd)
    }
  }, [dragging, onDragMove, onDragEnd])

  /** 类名：core 的根类 + 安全区 / 内容拖拽 / 拖拽中修饰 */
  const rootClasses = useMemo(() => {
    const classes = getFloatingPanelClassNames({ disabled: resolved.disabled })
    if (resolved.safeAreaInsetBottom) classes.push('lh-floating-panel--safe-area')
    if (dragging) classes.push('lh-floating-panel--dragging')
    const contentDragClass = getContentDraggableClass(resolved.contentDraggable)
    if (contentDragClass) classes.push(contentDragClass)
    return classes.join(' ')
  }, [resolved.disabled, resolved.safeAreaInsetBottom, resolved.contentDraggable, dragging])

  /** 根内联样式：高度由档位 / 跟手值承载（SCSS 的过渡在非拖拽态生效） */
  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])
  const rootStyle = useMemo(() => ({ height, ...sxStyle }), [height, sxStyle])

  const ariaLabel = useMemo(
    () => getFloatingPanelAria(label, safeIndex, anchorSet.px.length),
    [label, safeIndex, anchorSet.px.length],
  )

  return {
    /** 契约归一结果 */
    resolved,
    /** 锚点（px 升序 + 原始声明） */
    anchors: anchorSet,
    /** 当前档位（越界值钳制后的展示口径） */
    index: safeIndex,
    /** 当前高度 px */
    height,
    /** 类名 / 样式 / 无障碍 */
    rootClasses,
    rootStyle,
    ariaLabel,
    /** 起拖处理器（挂头部；内容区按 contentDraggable 挂） */
    onDragStart,
  }
}
