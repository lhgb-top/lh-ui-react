/**
 * NoticeBar 胶水层：share/core/notice-bar 纯函数组合 + rAF 滚动驱动
 *
 * 滚动几何全部消费 core 纯函数（拆行 / 是否溢出 / 时长换算 / 循环复制），
 * 渲染层负责测量与位移驱动：
 * - 布局测量走 useIsomorphicLayoutEffect（SSR 安全）+ resize 重测；
 * - 滚动优先 CSS 几何换算（core），位移走 rAF（share 样式未声明
 *   notice-bar keyframes，web 端以 rAF 驱动 __content 的 transform；
 *   无 rAF 环境退化为静态展示）；
 * - 多行文案逐条轮播，行切换时重置滚动起点。
 * 【StrictMode 纪律】rAF 与定时器 effect 成对清理，render 零 DOM 写入。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getNoticeBarAria,
  getNoticeBarClassNames,
  noticeLoopText,
  noticeRollDurationMs,
  resolveNoticeBarProps,
  shouldRollNotice,
  splitNoticeLines,
} from '@lh-ui/share/core/notice-bar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useIsomorphicLayoutEffect } from '../../hooks'
import { useLhLocale } from '../../locale'
import type { LhNoticeBarProps } from './types'

export function useLhNoticeBar(props: LhNoticeBarProps) {
  const { text, onClose, onReplay } = props

  const { t } = useLhLocale()

  const resolved = useMemo(
    () =>
      resolveNoticeBarProps({
        text: props.text,
        leftIcon: props.leftIcon,
        mode: props.mode,
        speed: props.speed,
        delay: props.delay,
        closeable: props.closeable,
      }),
    [props.text, props.leftIcon, props.mode, props.speed, props.delay, props.closeable],
  )

  /** 播报条目：`\n` 拆分去空行 */
  const lines = useMemo(() => splitNoticeLines(text), [text])

  const [lineIndex, setLineIndex] = useState(0)
  /** 文案变化时回到首条 */
  useEffect(() => {
    setLineIndex(0)
  }, [text])

  const [closed, setClosed] = useState(false)

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const [singleWidth, setSingleWidth] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(0)
  /** 复制后的总宽度（无缝循环的位移周期 = 总宽 / 2） */
  const [loopWidth, setLoopWidth] = useState(0)

  const currentLine = lines[Math.min(lineIndex, lines.length - 1)] ?? ''

  // ── 测量：渲染前测量单副本宽度（行变化 / resize 重测） ──────────────
  useIsomorphicLayoutEffect(() => {
    const content = contentRef.current
    const viewport = viewportRef.current
    if (!content || !viewport) return
    const w = content.scrollWidth
    const cw = viewport.clientWidth
    setSingleWidth(w)
    setViewportWidth(cw)
  }, [currentLine])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const handleResize = () => {
      const content = contentRef.current
      const viewport = viewportRef.current
      if (!content || !viewport) return
      setSingleWidth(content.scrollWidth)
      setViewportWidth(viewport.clientWidth)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  /** 是否需要滚动：mode=none 或内容未溢出均不滚 */
  const rolling = useMemo(
    () => shouldRollNotice(resolved.mode, singleWidth, viewportWidth),
    [resolved.mode, singleWidth, viewportWidth],
  )

  /** 无缝循环文本：溢出时复制为 原文 + 副本（core noticeLoopText） */
  const loopText = useMemo(
    () => (rolling ? noticeLoopText(currentLine, singleWidth, viewportWidth) : currentLine),
    [rolling, currentLine, singleWidth, viewportWidth],
  )

  // 复制渲染后重测总宽（rAF 位移周期用）
  useIsomorphicLayoutEffect(() => {
    const content = contentRef.current
    if (!content) return
    setLoopWidth(content.scrollWidth)
  }, [loopText])

  /** 一次循环时长（ms）：core 按单副本宽 + 视口宽 / 速率换算 */
  const duration = useMemo(
    () => noticeRollDurationMs(singleWidth, viewportWidth, resolved.speed),
    [singleWidth, viewportWidth, resolved.speed],
  )

  // ── rAF 位移：0 → -(loopWidth/2) 无缝循环，首播延迟 delay ──────────
  const startRef = useRef<number | null>(null)
  useEffect(() => {
    if (!rolling || closed) return
    if (typeof requestAnimationFrame !== 'function') return
    const content = contentRef.current
    if (!content) return
    // 位移周期 = 复制总宽的一半（原文 + 副本等长），与 core 的速率换算对齐
    const distance = loopWidth > 0 ? loopWidth / 2 : singleWidth
    if (distance <= 0) return

    let raf = 0
    const tick = (now: number) => {
      if (startRef.current === null) startRef.current = now
      const elapsed = now - startRef.current - resolved.delay
      // 首播延迟期间停在未来起点（0），之后无缝连续滚动
      const offset = elapsed < 0 ? 0 : -distance * ((elapsed % duration) / duration)
      content.style.transform = `translateX(${offset.toFixed(2)}px)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      // 退出滚动时还原位移，避免残留 transform 影响静态布局
      content.style.transform = ''
    }
  }, [rolling, closed, loopWidth, singleWidth, duration, resolved.delay])

  // ── 多行轮播：按行切换，间隔 = 滚动周期 + 首播延迟（不滚动时固定间隔） ──
  useEffect(() => {
    if (lines.length <= 1 || closed) return
    const interval = rolling ? duration + resolved.delay : Math.max(resolved.delay, 1500)
    const timer = setInterval(() => {
      setLineIndex((prev) => (prev + 1) % lines.length)
    }, interval)
    return () => clearInterval(timer)
  }, [lines.length, rolling, duration, resolved.delay, closed])

  const rootClasses = useMemo(
    () =>
      getNoticeBarClassNames({ mode: resolved.mode, closeable: resolved.closeable }).join(' '),
    [resolved.mode, resolved.closeable],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const ariaLabel = useMemo(() => getNoticeBarAria(props.label), [props.label])

  const closeLabel = useMemo(() => t('ariaLabels.close', '关闭'), [t])

  const announcementLabel = useMemo(() => t('ariaLabels.announcement', '公告'), [t])

  const handleClose = useCallback(() => {
    setClosed(true)
    onClose?.()
  }, [onClose])

  /** 点击内容区重播：重置滚动起点（含首播延迟）并抛 replay */
  const handleReplay = useCallback(() => {
    startRef.current = null
    onReplay?.()
  }, [onReplay])

  return {
    resolved,
    closed,
    lines,
    rootClasses,
    sxStyle,
    ariaLabel,
    viewportRef,
    contentRef,
    loopText,
    rolling,
    duration,
    closeLabel,
    announcementLabel,
    handleClose,
    handleReplay,
  }
}
