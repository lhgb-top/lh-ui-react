/**
 * Signature 胶水层：share/core/signature 纯函数 + canvas 2d 绘制
 *
 * 对应各端 signature 组件的视图模型部分（web 端 canvas 形态）：
 * pointer 事件归一为 `LhSignaturePoint`（layout 偏移取 canvas
 * getBoundingClientRect，scale 取物理像素 / css 像素比），逐段调
 * `drawSmoothSegment` 增量绘制；收笔去重入快照；undo 走快照出栈
 * + `redrawSnapshot` / `drawStroke` 整体重绘；空态由 `isSnapshotEmpty` 驱动。
 *
 * 【StrictMode 纪律】ctx / 快照 / 当前笔迹 / 绘制标记一律挂 ref，
 * render 期只做幂等镜像（drawing 状态驱动 document 监听的挂摘）；
 * 画布尺寸设置与重绘走 layout effect，props 变化幂等重入。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import {
  LH_SIGNATURE_DEFAULTS,
  dedupePoints,
  drawSmoothSegment,
  drawStroke,
  isSnapshotEmpty,
  pushStroke,
  redrawSnapshot,
  toSignaturePoint,
  undoStroke,
} from '@lh-ui/share/core/signature'
import type { LhSignaturePoint, LhSignatureStroke } from '@lh-ui/share/core/signature'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useIsomorphicLayoutEffect } from '../../hooks'
import type { LhSignatureProps } from './types'

/** 快照笔迹扩展：core 的 LhSignatureStroke 追加橡皮擦标记（重绘合成用） */
interface LhSignatureStrokeEntry extends LhSignatureStroke {
  /** 橡皮擦笔画（重绘 / 增量绘制均包 destination-out 合成） */
  eraser?: boolean
}

/** 空态提示文案（share locales 暂无 signature 文案位，与 qrcode 兜底同口径） */
const LH_SIGNATURE_PLACEHOLDER = '请在此处签名'

/** 无障碍名称兜底 */
const LH_SIGNATURE_ARIA_FALLBACK = '签名画布'

export function useLhSignature(props: LhSignatureProps) {
  const {
    penColor,
    lineWidth = LH_SIGNATURE_DEFAULTS.lineWidth,
    backgroundColor,
    disabled = LH_SIGNATURE_DEFAULTS.disabled,
    guideline = LH_SIGNATURE_DEFAULTS.guideline,
    height = LH_SIGNATURE_DEFAULTS.height,
    eraser = LH_SIGNATURE_DEFAULTS.eraser,
    onStart,
    onSigning,
    onEnd,
  } = props

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  /** 笔迹快照（undo 栈的最小单元） */
  const strokesRef = useRef<LhSignatureStrokeEntry[]>([])
  /** 当前进行中的笔迹点序列（未入快照） */
  const currentRef = useRef<LhSignaturePoint[] | null>(null)
  const drawingRef = useRef(false)

  /** 绘制中：驱动 document 指针监听的挂摘 */
  const [drawing, setDrawing] = useState(false)
  /** 空态：__placeholder 条件渲染 */
  const [blank, setBlank] = useState(true)

  // 回调走 ref 免闭包 stale（document 监听器内读最新实例）
  const cbRef = useRef({ onStart, onSigning, onEnd })
  cbRef.current = { onStart, onSigning, onEnd }

  /**
   * 整体重绘：底层（清空 + 底色 + 辅助线，走 core 的 redrawSnapshot 空快照）
   * + 逐笔笔迹（橡皮擦笔画包 destination-out 合成）。
   * 幂等：StrictMode 双调用与 props 变化重入都得到同一幅画。
   */
  const repaint = useCallback(() => {
    const ctx = ctxRef.current
    const canvas = canvasRef.current
    if (!ctx || !canvas) return
    redrawSnapshot(
      ctx,
      canvas.width,
      canvas.height,
      { strokes: [] },
      {
        lineWidth,
        color: penColor,
        backgroundColor,
        guideline,
      },
    )
    for (const stroke of strokesRef.current) {
      if (stroke.eraser) {
        ctx.save()
        ctx.globalCompositeOperation = 'destination-out'
      }
      drawStroke({ ctx, lineWidth, color: penColor }, { points: stroke.points })
      if (stroke.eraser) ctx.restore()
    }
  }, [lineWidth, penColor, backgroundColor, guideline])

  /** 重设画布物理像素（css 宽 × dpr，高 = height × dpr）并取 ctx、整体重绘 */
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof window === 'undefined') return
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.max(Math.round(canvas.clientWidth * dpr), 1)
    canvas.height = Math.max(Math.round(height * dpr), 1)
    ctxRef.current = canvas.getContext('2d')
    repaint()
  }, [height, repaint])

  // 挂载 / height 变化：重设画布物理像素并重绘（幂等，StrictMode 双调用安全）
  useIsomorphicLayoutEffect(() => {
    setupCanvas()
  }, [setupCanvas])

  // 绘制参数变化（penColor / lineWidth / backgroundColor / guideline）：仅重绘
  useIsomorphicLayoutEffect(() => {
    repaint()
  }, [repaint])

  // 视口变化：画布 css 宽随根容器宽度变化，重设物理像素并重绘
  useEffect(() => {
    if (typeof window === 'undefined') return
    const onResize = () => setupCanvas()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [setupCanvas])

  /**
   * 事件坐标 → 画布坐标：layout 偏移取 canvas getBoundingClientRect，
   * scale = 画布物理像素 / css 像素（jsdom 无布局时退化为 1）。
   */
  const toPoint = useCallback((event: { clientX: number; clientY: number }): LhSignaturePoint => {
    const canvas = canvasRef.current
    const rect = canvas?.getBoundingClientRect()
    const scale = canvas && rect && rect.width > 0 ? canvas.width / rect.width : 1
    return toSignaturePoint(event.clientX, event.clientY, rect?.left ?? 0, rect?.top ?? 0, scale)
  }, [])

  /** 增量段绘制（橡皮擦模式包 destination-out 合成；ctx 缺失跳过） */
  const drawSegment = useCallback(
    (ctx: CanvasRenderingContext2D | null, prev: LhSignaturePoint, curr: LhSignaturePoint) => {
      if (!ctx) return
      if (eraser) {
        ctx.save()
        ctx.globalCompositeOperation = 'destination-out'
      }
      drawSmoothSegment({ ctx, lineWidth, color: penColor }, prev, curr)
      if (eraser) ctx.restore()
    },
    [eraser, lineWidth, penColor],
  )

  /**
   * 整笔绘制（落笔单点圆点 / 重绘统一口径，橡皮擦包合成）。
   * core 的 drawStroke 内部 save/restore 包裹本函数设置的合成模式，
   * 绘制期间 destination-out 全程生效，调用结束后恢复 source-over。
   */
  const paintStroke = useCallback(
    (points: LhSignaturePoint[]) => {
      const ctx = ctxRef.current
      if (!ctx || points.length === 0) return
      if (eraser) {
        ctx.save()
        ctx.globalCompositeOperation = 'destination-out'
      }
      drawStroke({ ctx, lineWidth, color: penColor }, { points })
      if (eraser) ctx.restore()
    },
    [eraser, lineWidth, penColor],
  )

  /** 收笔：当前笔迹去重后入快照，触发 onEnd（重复调用安全） */
  const finishStroke = useCallback(() => {
    if (!drawingRef.current) return
    drawingRef.current = false
    setDrawing(false)
    const points = currentRef.current
    currentRef.current = null
    if (!points || points.length === 0) return
    const entry: LhSignatureStrokeEntry = {
      points: dedupePoints(points),
      eraser: eraser || undefined,
    }
    // pushStroke 返回新数组（不可变约定）；橡皮擦扩展标记需断言回入口类型
    const next = pushStroke({ strokes: strokesRef.current }, entry)
    strokesRef.current = next.strokes as LhSignatureStrokeEntry[]
    setBlank(isSnapshotEmpty({ strokes: strokesRef.current }))
    cbRef.current.onEnd?.()
  }, [eraser])

  // 拖拽期间监听 document 指针事件（指针移出画布仍跟手，与 slider 同款接线）
  useEffect(() => {
    if (!drawing) return
    const onMove = (event: PointerEvent) => {
      if (!drawingRef.current) return
      const points = currentRef.current
      if (!points || points.length === 0) return
      const point = toPoint(event)
      const prev = points[points.length - 1]
      points.push(point)
      drawSegment(ctxRef.current, prev, point)
      cbRef.current.onSigning?.(point)
    }
    const onUp = () => finishStroke()
    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onUp)
    document.addEventListener('pointercancel', onUp)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointercancel', onUp)
    }
  }, [drawing, toPoint, drawSegment, finishStroke])

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (disabled || drawingRef.current) return
      event.preventDefault()
      const point = toPoint(event)
      currentRef.current = [point]
      drawingRef.current = true
      setDrawing(true)
      // 落笔即绘一个圆点（drawStroke 单点路径），保证轻点也留痕
      paintStroke([point])
      onStart?.(point)
      // 指针捕获：拖出画布仍持续接收事件（jsdom 无此 API，守卫跳过）
      const target = event.currentTarget
      if (typeof target.setPointerCapture === 'function') {
        target.setPointerCapture(event.pointerId)
      }
    },
    [disabled, toPoint, paintStroke, onStart],
  )

  const onPointerLeave = useCallback(() => {
    // 已启用指针捕获时 pointerleave 在收笔之后触发，drawing 已 false，此处为 no-op；
    // 未捕获环境（如 jsdom）下移出画布即收笔，避免笔迹悬挂。
    finishStroke()
  }, [finishStroke])

  // ── 命令式 API（useImperativeHandle 消费） ─────────────────────────
  const clear = useCallback(() => {
    strokesRef.current = []
    currentRef.current = null
    drawingRef.current = false
    setDrawing(false)
    setBlank(true)
    repaint()
  }, [repaint])

  const undo = useCallback(() => {
    if (strokesRef.current.length === 0) return
    const prev = undoStroke({ strokes: strokesRef.current })
    strokesRef.current = prev.strokes as LhSignatureStrokeEntry[]
    setBlank(isSnapshotEmpty({ strokes: strokesRef.current }))
    repaint()
  }, [repaint])

  const isEmpty = useCallback(() => isSnapshotEmpty({ strokes: strokesRef.current }), [])

  const toDataURL = useCallback((type?: string, quality?: number) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    return canvas.toDataURL(type, quality)
  }, [])

  // ── 视图派生 ──────────────────────────────────────────────────────
  const rootClasses = useMemo(() => {
    const classes = ['lh-signature']
    if (disabled) classes.push('lh-signature--disabled')
    if (eraser) classes.push('lh-signature--eraser')
    return classes.join(' ')
  }, [disabled, eraser])

  const rootStyle = useMemo(() => ({ height, ...sxToStyle(props.sx ?? {}) }), [height, props.sx])

  const ariaLabel = useMemo(() => props.label ?? LH_SIGNATURE_ARIA_FALLBACK, [props.label])

  return {
    /** DOM refs */
    canvasRef,
    /** 类名 / 样式 / 无障碍 */
    rootClasses,
    rootStyle,
    ariaLabel,
    /** 空态 */
    blank,
    placeholder: LH_SIGNATURE_PLACEHOLDER,
    /** 事件（canvas 挂载） */
    onPointerDown,
    onPointerLeave,
    /** 命令式 API */
    toDataURL,
    clear,
    undo,
    isEmpty,
  }
}
