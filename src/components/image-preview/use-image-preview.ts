/**
 * ImagePreview 胶水层：share/core/image-preview 纯函数 + 手势 + 键盘
 *
 * 对应各端 image-preview 的视图模型部分（web 端自绘形态：portal + 手势）。
 * 【StrictMode 纪律】可变态（指针表 / 拖拽基准 / pinch 快照）一律挂 ref，
 * render 期只做幂等镜像；wheel 监听走 effect 成对挂摘且 passive: false
 * （React onWheel 默认被动，无法 preventDefault 阻断页面滚动）。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import {
  clampPan,
  clampScale,
  getImagePreviewAria,
  getImagePreviewClassNames,
  getImagePreviewIndexText,
  getNextIndex,
  getPrevIndex,
  isPreviewOpen,
  resolveImagePreviewIndex,
  resolveImagePreviewProps,
  LH_IMAGE_PREVIEW_CLOSED,
} from '@lh-ui/share/core/image-preview'
import { LH_KEYS, sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import type { LhImagePreviewProps } from './types'

/** 水平滑动翻页阈值（px，scale==1 时生效） */
const SWIPE_THRESHOLD = 50
/** 滚轮缩放因子（deltaY → 指数因子， deltaY * FACTOR 进 exp） */
const WHEEL_ZOOM_FACTOR = 0.0015

interface PinchSnapshot {
  /** 双指起始距离 */
  distance: number
  /** 起始缩放 */
  scale: number
  /** 双指起始中点 */
  midX: number
  midY: number
  /** 起始平移 */
  panX: number
  panY: number
}

interface GestureState {
  /** 活动指针表（pointerId → 坐标，pinch 缩放用） */
  pointers: Map<number | undefined, { x: number; y: number }>
  /** 单指拖拽指针 id（与 pinch 互斥） */
  dragPointerId: number | undefined
  /** 拖拽基准：按下坐标 + 起始平移 */
  startX: number
  startY: number
  startPanX: number
  startPanY: number
  /** pinch 起始快照（null = 非双指态） */
  pinch: PinchSnapshot | null
}

export function useLhImagePreview(props: LhImagePreviewProps) {
  const {
    images,
    modelValue,
    loop,
    showIndex,
    swipeDuration,
    closeOnPressOverlay,
    showClose,
    minZoom,
    maxZoom,
    onClose,
  } = props

  /** 契约归一：默认值 + 空图片过滤 */
  const resolved = useMemo(
    () =>
      resolveImagePreviewProps({
        images,
        modelValue,
        loop,
        showIndex,
        swipeDuration,
        closeOnPressOverlay,
        showClose,
        minZoom,
        maxZoom,
      }),
    [
      images,
      modelValue,
      loop,
      showIndex,
      swipeDuration,
      closeOnPressOverlay,
      showClose,
      minZoom,
      maxZoom,
    ],
  )

  const total = resolved.images.length

  /**
   * 受控 / 非受控下标：modelValue 为受控值（-1 = 关闭），
   * 未传时内部态从 LH_IMAGE_PREVIEW_CLOSED 起步（命令式 open 可用）。
   */
  const [current, setCurrent] = useControlled<number>({
    value: modelValue,
    // 仅非受控时给内部态起步值（避免与受控 value 混用告警）
    defaultValue: modelValue === undefined ? LH_IMAGE_PREVIEW_CLOSED : undefined,
    onChange: props.onIndexChange,
  })

  // 可变态镜像（事件回调读 ref 免闭包 stale；render 期写 ref 为幂等镜像）
  const currentRef = useRef(current)
  currentRef.current = current
  const totalRef = useRef(total)
  totalRef.current = total
  const loopRef = useRef(resolved.loop)
  loopRef.current = resolved.loop

  const visible = isPreviewOpen(current, total)
  const visibleRef = useRef(visible)
  visibleRef.current = visible

  /** 展示下标：越界值经 resolveImagePreviewIndex 归一（关闭态 -1） */
  const displayIndex = useMemo(
    () => (visible ? resolveImagePreviewIndex(current, total, resolved.loop) : LH_IMAGE_PREVIEW_CLOSED),
    [visible, current, total, resolved.loop],
  )

  const rootRef = useRef<HTMLDivElement | null>(null)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)

  const [scale, setScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  /** 打开过一次后保持图片挂载（关闭淡出时仍有图，未打开不预加载） */
  const [hasOpened, setHasOpened] = useState(false)

  const scaleRef = useRef(scale)
  scaleRef.current = scale
  const panRef = useRef(pan)
  panRef.current = pan

  const gesture = useRef<GestureState>({
    pointers: new Map(),
    dragPointerId: undefined,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    pinch: null,
  })

  // ── 下标提交流（变更才触发 onIndexChange） ────────────────────────
  const commit = useCallback(
    (index: number) => {
      if (index === currentRef.current) return
      currentRef.current = index
      setCurrent(index)
    },
    [setCurrent],
  )

  const open = useCallback(
    (index = 0) => {
      commit(resolveImagePreviewIndex(index, totalRef.current, loopRef.current))
    },
    [commit],
  )

  const requestClose = useCallback(() => {
    if (currentRef.current === LH_IMAGE_PREVIEW_CLOSED) return
    currentRef.current = LH_IMAGE_PREVIEW_CLOSED
    setCurrent(LH_IMAGE_PREVIEW_CLOSED)
    onClose?.()
  }, [setCurrent, onClose])

  const goTo = useCallback(
    (index: number) => {
      if (index === LH_IMAGE_PREVIEW_CLOSED) return
      commit(index)
    },
    [commit],
  )

  const goPrev = useCallback(() => {
    goTo(getPrevIndex(currentRef.current, totalRef.current, loopRef.current))
  }, [goTo])

  const goNext = useCallback(() => {
    goTo(getNextIndex(currentRef.current, totalRef.current, loopRef.current))
  }, [goTo])

  // ── 缩放 / 平移复位：下标变化即复位视图 ─────────────────────────
  useEffect(() => {
    setScale(1)
    setPan({ x: 0, y: 0 })
    setDragging(false)
    const g = gesture.current
    g.pointers.clear()
    g.dragPointerId = undefined
    g.pinch = null
  }, [displayIndex])

  // ── 打开即聚焦根元素（键盘 ←/→/Esc 的落点） ─────────────────────
  useEffect(() => {
    if (visible) {
      setHasOpened(true)
      rootRef.current?.focus({ preventScroll: true })
    }
  }, [visible])

  // ── 滚轮缩放（非被动监听，才能 preventDefault 阻断页面滚动） ──────
  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const onWheel = (event: WheelEvent) => {
      if (!visibleRef.current) return
      event.preventDefault()
      setScale((current) =>
        clampScale(
          current * Math.exp(-event.deltaY * WHEEL_ZOOM_FACTOR),
          resolved.minZoom,
          resolved.maxZoom,
        ),
      )
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [resolved.minZoom, resolved.maxZoom])

  // ── 手势（pointer 统一鼠标 / 触摸 / 双指） ────────────────────────
  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!visibleRef.current) return
      const g = gesture.current
      g.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (g.pointers.size === 2) {
        // 双指缩放：快照距离 / 中点 / 缩放 / 平移，move 期间按比例换算
        const points = Array.from(g.pointers.values())
        const [p1, p2] = points
        g.dragPointerId = undefined
        g.pinch = {
          distance: Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1,
          scale: scaleRef.current,
          midX: (p1.x + p2.x) / 2,
          midY: (p1.y + p2.y) / 2,
          panX: panRef.current.x,
          panY: panRef.current.y,
        }
        setDragging(true)
        return
      }
      if (g.pointers.size === 1) {
        g.dragPointerId = event.pointerId
        g.startX = event.clientX
        g.startY = event.clientY
        g.startPanX = panRef.current.x
        g.startPanY = panRef.current.y
        setDragging(true)
        // 指针捕获：拖出元素后仍持续接收事件（jsdom 无此 API，守卫跳过）
        const target = event.currentTarget
        if (typeof target.setPointerCapture === 'function') {
          target.setPointerCapture(event.pointerId)
        }
      }
    },
    [],
  )

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!visibleRef.current) return
      const g = gesture.current
      const point = g.pointers.get(event.pointerId)
      if (!point) return
      point.x = event.clientX
      point.y = event.clientY
      if (g.pinch && g.pointers.size >= 2) {
        const points = Array.from(g.pointers.values())
        const [p1, p2] = points
        const distance = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1
        setScale(
          clampScale(g.pinch.scale * (distance / g.pinch.distance), resolved.minZoom, resolved.maxZoom),
        )
        setPan({
          x: g.pinch.panX + ((p1.x + p2.x) / 2 - g.pinch.midX),
          y: g.pinch.panY + ((p1.y + p2.y) / 2 - g.pinch.midY),
        })
        return
      }
      if (event.pointerId !== g.dragPointerId) return
      // 拖拽期间不平移边界钳制（即时跟手，松手时再钳）
      setPan({
        x: g.startPanX + (event.clientX - g.startX),
        y: g.startPanY + (event.clientY - g.startY),
      })
    },
    [resolved.minZoom, resolved.maxZoom],
  )

  const onPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!visibleRef.current) return
      const g = gesture.current
      g.pointers.delete(event.pointerId)
      // 双指有一根抬起：退出缩放，余下单指接管拖拽（基准重置为当前平移）
      if (g.pinch) {
        g.pinch = null
        g.dragPointerId = undefined
        const remaining = Array.from(g.pointers.entries())[0]
        if (remaining) {
          const [id, p] = remaining
          g.dragPointerId = id
          g.startX = p.x
          g.startY = p.y
          g.startPanX = panRef.current.x
          g.startPanY = panRef.current.y
        } else {
          setDragging(false)
        }
        return
      }
      if (event.pointerId !== g.dragPointerId) return
      g.dragPointerId = undefined
      setDragging(false)
      const dx = event.clientX - g.startX
      const dy = event.clientY - g.startY
      if (scaleRef.current > 1) {
        // 放大态：松手钳制平移边界（jsdom 无布局时退化为归零）
        const image = imageRef.current
        const wrapper = wrapperRef.current
        setPan(
          clampPan(
            g.startPanX + dx,
            g.startPanY + dy,
            scaleRef.current,
            {
              width: image?.offsetWidth ?? 0,
              height: image?.offsetHeight ?? 0,
            },
            {
              width: wrapper?.clientWidth ?? 0,
              height: wrapper?.clientHeight ?? 0,
            },
          ),
        )
        return
      }
      // 未放大：水平滑动超阈值翻页，否则回位
      if (dx <= -SWIPE_THRESHOLD) {
        goNext()
      } else if (dx >= SWIPE_THRESHOLD) {
        goPrev()
      } else {
        setPan({ x: 0, y: 0 })
      }
    },
    [goNext, goPrev],
  )

  // ── 键盘：←/→ 翻页、Esc 关闭（visible 时 keydown 落在聚焦的根上） ──
  const onKeydown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (!visibleRef.current) return
      if (event.key === LH_KEYS.Escape) {
        event.preventDefault()
        requestClose()
        return
      }
      if (event.key === LH_KEYS.ArrowLeft) {
        event.preventDefault()
        goPrev()
        return
      }
      if (event.key === LH_KEYS.ArrowRight) {
        event.preventDefault()
        goNext()
      }
    },
    [requestClose, goPrev, goNext],
  )

  // ── 遮罩点击 ─────────────────────────────────────────────────────
  const onOverlayClick = useCallback(() => {
    if (resolved.closeOnPressOverlay) requestClose()
  }, [resolved.closeOnPressOverlay, requestClose])

  const rootClasses = useMemo(
    () => getImagePreviewClassNames({ visible }).join(' '),
    [visible],
  )

  const indexText = useMemo(
    () => getImagePreviewIndexText(displayIndex, total),
    [displayIndex, total],
  )

  const ariaLabel = useMemo(
    () => getImagePreviewAria(props.label, displayIndex, total),
    [props.label, displayIndex, total],
  )

  const prevIndex = useMemo(
    () => getPrevIndex(displayIndex, total, resolved.loop),
    [displayIndex, total, resolved.loop],
  )

  const nextIndex = useMemo(
    () => getNextIndex(displayIndex, total, resolved.loop),
    [displayIndex, total, resolved.loop],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 图片 transform：拖拽中禁用过渡（跟手），否则按 swipeDuration 过渡 */
  const imageStyle = useMemo(
    () => ({
      transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
      transition: dragging ? 'none' : `transform ${resolved.swipeDuration}ms ease`,
    }),
    [pan.x, pan.y, scale, dragging, resolved.swipeDuration],
  )

  return {
    /** 契约归一结果 */
    resolved,
    total,
    /** 当前展示下标（-1 = 关闭） */
    displayIndex,
    visible,
    hasOpened,
    /** 当前图片地址 */
    src: displayIndex === LH_IMAGE_PREVIEW_CLOSED ? undefined : resolved.images[displayIndex],
    /** 类名 / 样式 / 文案 */
    rootClasses,
    sxStyle,
    indexText,
    ariaLabel,
    imageStyle,
    /** 翻页按钮可见性（-1 隐藏） */
    prevIndex,
    nextIndex,
    /** DOM refs */
    rootRef,
    wrapperRef,
    imageRef,
    /** 行为 */
    open,
    close: requestClose,
    goPrev,
    goNext,
    onOverlayClick,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onKeydown,
  }
}
