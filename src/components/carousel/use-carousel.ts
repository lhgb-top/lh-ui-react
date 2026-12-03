/**
 * Carousel 胶水层：share/core/carousel 页序数学 + pointer 手势 + autoplay
 *
 * 对应 plus 的 packages/components/carousel/src/index.vue 的 <script setup> 部分。
 * 【StrictMode 纪律】autoplay interval 挂 ref、effect 建立 / cleanup 完整摘除；
 * 手势可变态（dragStart / pointerId / dragging）挂 ref（事件回调读 ref 免闭包 stale）。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import {
  getCarouselAria,
  getCarouselClassNames,
  nextPageIndex,
  normalizePageIndex,
  resolveSwipeTarget,
  stepAutoplay,
} from '@lh-ui/share/core/carousel'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import type { LhCarouselProps } from './types'

export function useLhCarousel(props: LhCarouselProps) {
  const {
    autoplay = 0,
    loop = true,
    indicator = 'dots',
    indicatorPosition = 'bottom',
    height = 200,
    disabled = false,
    ariaLabel,
    sx,
    onChange,
  } = props

  const count = props.items?.length ?? 0

  const [current, setCurrent] = useControlled<number>({
    value: props.value,
    defaultValue: normalizePageIndex(props.value ?? 0, count, loop),
    onChange,
  })

  // 可变态统一挂 ref（事件回调免闭包 stale；StrictMode 下 render 期写 ref 为幂等镜像）
  const currentRef = useRef(current)
  currentRef.current = current ?? 0
  const countRef = useRef(count)
  countRef.current = count
  const draggingRef = useRef(false)

  const [dragging, setDragging] = useState(false)
  const [dragX, setDragX] = useState(0)
  const dragStartXRef = useRef(0)
  const dragStartAtRef = useRef(0)
  const pointerIdRef = useRef<number | undefined>(undefined)
  const rootRef = useRef<HTMLDivElement | null>(null)

  const carouselClasses = useMemo(
    () => getCarouselClassNames({ indicator, indicatorPosition, disabled }).join(' '),
    [indicator, indicatorPosition, disabled],
  )

  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const carouselAria = useMemo(
    () => getCarouselAria({ label: ariaLabel, current: current ?? 0, count }),
    [ariaLabel, current, count],
  )

  const commit = useCallback(
    (index: number) => {
      if (index === currentRef.current) return
      // 同步镜像：同批多 tick（autoplay 连续触发 / 手势快滑）下 ref 不能等
      // render，否则会重复提交同一目标页（plus / vue2 为同步赋值口径）
      currentRef.current = index
      setCurrent(index)
    },
    [setCurrent],
  )

  const goTo = useCallback(
    (index: number) => {
      if (disabled) return
      commit(normalizePageIndex(index, countRef.current, loop))
    },
    [disabled, commit, loop],
  )

  const go = useCallback(
    (direction: 1 | -1) => {
      if (disabled || countRef.current === 0) return
      const target = nextPageIndex(currentRef.current, countRef.current, loop, direction)
      if (target !== null) commit(target)
    },
    [disabled, commit, loop],
  )

  // ── 自动轮播（墙钟间隔；hover / 拖拽暂停） ──────────────────────────
  const autoplayRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearAutoplay = useCallback(() => {
    if (autoplayRef.current !== null) {
      clearInterval(autoplayRef.current)
      autoplayRef.current = null
    }
  }, [])

  const startAutoplay = useCallback(() => {
    if (autoplayRef.current !== null || disabled || !autoplay || countRef.current <= 1) return
    autoplayRef.current = setInterval(() => {
      if (draggingRef.current) return
      const target = stepAutoplay(currentRef.current, countRef.current, loop)
      if (target === null) {
        clearAutoplay()
        return
      }
      commit(target)
    }, autoplay)
  }, [disabled, autoplay, loop, commit, clearAutoplay])

  // ── 手势（pointer 统一鼠标 / 触摸） ────────────────────────────────
  const onPointerDown = useCallback(
    (event: PointerEvent) => {
      if (disabled || countRef.current <= 1) return
      pointerIdRef.current = event.pointerId
      dragStartXRef.current = event.clientX
      dragStartAtRef.current = Date.now()
      draggingRef.current = true
      setDragging(true)
      setDragX(0)
      clearAutoplay()
    },
    [disabled, clearAutoplay],
  )

  const onPointerMove = useCallback((event: PointerEvent) => {
    if (!draggingRef.current || event.pointerId !== pointerIdRef.current) return
    setDragX(event.clientX - dragStartXRef.current)
  }, [])

  const onPointerUp = useCallback(
    (event: PointerEvent) => {
      if (!draggingRef.current || event.pointerId !== pointerIdRef.current) return
      const width = rootRef.current?.clientWidth || height
      const target = resolveSwipeTarget(
        currentRef.current,
        event.clientX - dragStartXRef.current,
        width,
        Date.now() - dragStartAtRef.current,
        loop,
        countRef.current,
      )
      pointerIdRef.current = undefined
      draggingRef.current = false
      setDragging(false)
      setDragX(0)
      commit(target)
      startAutoplay()
    },
    [commit, height, loop, startAutoplay],
  )

  const onKeydown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        go(-1)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        go(1)
      }
    },
    [go],
  )

  // 挂载启动 / 卸载摘除。挂载单跑（deps 引用 startAutoplay 每次提交后变化会导致
  // interval 重启抖动：非 loop 停止后再被重启重复触发）；autostart 前置条件在
  // startAutoplay 内部判定，props 变化由下一次交互（pointerup / goTo）重入。
  useEffect(() => {
    startAutoplay()
    return () => {
      clearAutoplay()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const trackStyle = useMemo(
    () => ({
      transform: `translateX(calc(${-(current ?? 0) * 100}% + ${(dragX / Math.max(count, 1)) * 100}%))`,
    }),
    [current, dragX, count],
  )

  return {
    count,
    current: current ?? 0,
    carouselClasses,
    sxStyle,
    carouselAria,
    dragging,
    trackStyle,
    rootRef,
    goTo,
    go,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onKeydown,
    pauseAutoplay: clearAutoplay,
    resumeAutoplay: startAutoplay,
  }
}
