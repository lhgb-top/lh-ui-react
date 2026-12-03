/**
 * IndexBar 胶水层：share/core/index-bar 纯函数组合
 *
 * 对应 plus 的 packages/components/index-bar/src/index.vue 的 <script setup>。
 * 【StrictMode 纪律】DOM ref 读 ref 拿最新值；active 用 useState 驱动渲染；
 * 触摸态挂 ref（跨 render 复用、卸载清理）。
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type TouchEvent as ReactTouchEvent,
} from 'react'
import {
  getIndexBarAria,
  getIndexBarItemClassNames,
  hitIndexBar,
  isActiveIndex,
  LH_INDEX_BAR_STICKY_OFFSET_DEFAULT,
  normalizeIndexList,
  resolveActiveIndex,
  type LhIndexBarGroupOffset,
} from '@lh-ui/share/core/index-bar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhIndexBarProps } from './types'

export function useLhIndexBar(props: LhIndexBarProps) {
  const {
    indexList,
    sticky = true,
    stickyOffsetTop = LH_INDEX_BAR_STICKY_OFFSET_DEFAULT,
    highlightColor,
    onSelect,
  } = props

  const contentRef = useRef<HTMLDivElement | null>(null)
  const sidebarRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState('')
  const [toastVisible, setToastVisible] = useState(false)
  const [toastIndex, setToastIndex] = useState('')

  /** 回调挂 ref：事件回调读 ref 拿最新值，避免闭包 stale（StrictMode 双跑安全） */
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect
  const stickyOffsetTopRef = useRef(stickyOffsetTop)
  stickyOffsetTopRef.current = stickyOffsetTop

  const list = useMemo(() => normalizeIndexList(indexList), [indexList])

  const barClasses = useMemo(
    () => ['lh-index-bar', ...(sticky ? ['lh-index-bar--sticky'] : [])].join(' '),
    [sticky],
  )
  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])
  const barAria = useMemo(
    () => ({ role: 'navigation', 'aria-label': getIndexBarAria() }),
    [],
  )

  /** 测量各分组锚点相对滚动内容顶部的偏移（按 offset 升序） */
  const measureGroups = useCallback((): LhIndexBarGroupOffset[] => {
    const content = contentRef.current
    if (!content) return []
    const cRect = content.getBoundingClientRect()
    const groups: LhIndexBarGroupOffset[] = []
    content.querySelectorAll<HTMLElement>('[data-lh-index-anchor]').forEach((el) => {
      const key = el.getAttribute('data-lh-index-anchor') || ''
      if (!key) return
      groups.push({
        index: key,
        offset: el.getBoundingClientRect().top - cRect.top + content.scrollTop,
      })
    })
    return groups.sort((a, b) => a.offset - b.offset)
  }, [])

  const syncActive = useCallback(() => {
    const content = contentRef.current
    if (!content) return
    setActive(resolveActiveIndex(measureGroups(), content.scrollTop, stickyOffsetTopRef.current))
  }, [measureGroups])

  const onScroll = useCallback(() => {
    syncActive()
  }, [syncActive])

  /** 滚动到指定索引的分组锚点 */
  const scrollToIndex = useCallback(
    (key: string) => {
      const content = contentRef.current
      if (!content) return
      const target = measureGroups().find((g) => g.index === key)
      if (target) content.scrollTop = target.offset
      setActive(key)
    },
    [measureGroups],
  )

  /** 索引项点击 */
  const onSelectIndex = useCallback(
    (key: string) => {
      scrollToIndex(key)
      onSelectRef.current?.(key)
    },
    [scrollToIndex],
  )

  /** 触摸换算（start/move 共用：返回命中索引或 null） */
  const hitFromTouch = useCallback(
    (event: ReactTouchEvent): string | null => {
      const sidebar = sidebarRef.current
      const touch = event.touches[0]
      if (!sidebar || !touch) return null
      return hitIndexBar(list, touch.clientY, sidebar.getBoundingClientRect())
    },
    [list],
  )

  const onTouchStart = useCallback(
    (event: React.TouchEvent) => {
      const hit = hitFromTouch(event)
      if (hit === null) return
      setToastVisible(true)
      setToastIndex(hit)
      scrollToIndex(hit)
      onSelectRef.current?.(hit)
    },
    [hitFromTouch, scrollToIndex],
  )

  const onTouchMove = useCallback(
    (event: React.TouchEvent) => {
      const hit = hitFromTouch(event)
      if (hit === null) return
      setToastIndex((prev) => {
        if (prev === hit) return prev
        scrollToIndex(hit)
        onSelectRef.current?.(hit)
        return hit
      })
    },
    [hitFromTouch, scrollToIndex],
  )

  const onTouchEnd = useCallback(() => {
    setToastVisible(false)
  }, [])

  /** indexList 变化后重算激活项（内容区布局变化由使用方触发 syncActive） */
  useEffect(() => {
    syncActive()
  }, [syncActive, list])

  /** 索引项类名（命中激活修饰） */
  const getItemClasses = useCallback(
    (key: string) => getIndexBarItemClassNames(isActiveIndex(active, key)).join(' '),
    [active],
  )

  /** 索引项内联样式（自定义高亮色） */
  const getItemStyle = useCallback(
    (key: string): CSSProperties => {
      if (highlightColor && isActiveIndex(active, key)) return { color: highlightColor }
      return {}
    },
    [highlightColor, active],
  )

  return {
    list,
    active,
    barClasses,
    sxStyle,
    barAria,
    toastVisible,
    toastIndex,
    contentRef,
    sidebarRef,
    getItemClasses,
    getItemStyle,
    onScroll,
    onSelectIndex,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    syncActive,
    scrollToIndex,
  }
}
