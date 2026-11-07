/**
 * VirtualList 胶水层：share/core/virtual-list 纯函数组合
 *
 * 对应 plus 的 packages/components/virtual-list/src/index.vue 的 <script setup> 部分：
 * 组件自身只在滚动时更新 scrollTop（区间计算全部交给 core 纯函数）；视口高度挂载时
 * 测量一次，ResizeObserver（可用时）+ window resize 兜底跟随。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  buildVirtualItems,
  computeVirtualRange,
  findVirtualRange,
  getVirtualListClassNames,
  LH_VIRTUAL_ITEM_SIZE,
  LH_VIRTUAL_OVERSCAN,
} from '@lh-ui/share/core/virtual-list'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { CSSProperties } from 'react'
import type { LhVirtualListProps } from './types'

export function useLhVirtualList<T>(props: LhVirtualListProps<T>) {
  const { data, height, itemHeight, itemSize, overscan = LH_VIRTUAL_OVERSCAN, sx } = props

  /** 根元素 ref（scroll 监听与视口测量都挂在它身上，对应 plus 的 rootRef） */
  const rootRef = useRef<HTMLDivElement | null>(null)
  /** 当前滚动距离（唯一随滚动变化的内部态，切片由 core 纯函数派生） */
  const [scrollTop, setScrollTop] = useState(0)
  /** 容器视口高（clientHeight，挂载测量 + resize 跟随） */
  const [viewportHeight, setViewportHeight] = useState(0)

  /** 动态高度模式：按 itemSize 预计算每项偏移（对应 plus 的 dynamicItems computed） */
  const dynamicItems = useMemo(() => {
    if (!itemSize) return null
    const sizes = data.map((_, index) => itemSize(index) ?? 0)
    return buildVirtualItems(data.length, sizes)
  }, [data, itemSize])

  /**
   * 可视区间：动态模式二分查找（findVirtualRange），定高模式共享内核直接计算
   * （computeVirtualRange 是 computeRange 的兼容别名，与 Table 同源）；
   * itemHeight 缺省回退 40——与 plus 的字面量同值（即 core 的默认估算项高）。
   */
  const range = useMemo(() => {
    if (dynamicItems) {
      return findVirtualRange(dynamicItems.items, scrollTop, viewportHeight, overscan)
    }
    return computeVirtualRange(
      scrollTop,
      viewportHeight,
      itemHeight ?? LH_VIRTUAL_ITEM_SIZE,
      data.length,
      overscan,
    )
  }, [dynamicItems, scrollTop, viewportHeight, overscan, itemHeight, data.length])

  /** 渲染窗口切片：[start, end) 区间的全量下标（key 与 renderItem 都用全量下标） */
  const visibleIndexes = useMemo(
    () => Array.from({ length: Math.max(0, range.end - range.start) }, (_, i) => range.start + i),
    [range.start, range.end],
  )

  /** 项高样式：动态模式取预计算 size，定高模式取 itemHeight（同 plus 的 itemStyle） */
  const getItemStyle = useCallback(
    (index: number): CSSProperties => {
      if (!dynamicItems) {
        return itemHeight ? { height: `${itemHeight}px` } : {}
      }
      const item = dynamicItems.items[index]
      return item ? { height: `${item.size}px` } : {}
    },
    [dynamicItems, itemHeight],
  )

  // scroll 监听：scroll 事件不冒泡，直接挂根元素即可（cleanup 完整移除）
  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof window === 'undefined') return
    const onScroll = () => setScrollTop(el.scrollTop)
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
    }
  }, [])

  // 视口测量：挂载时取一次 clientHeight，ResizeObserver（可用时）+ window resize 兜底；
  // 监听器闭包直接读元素，无过期态问题（cleanup 完整移除）
  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof window === 'undefined') return
    const measure = () => setViewportHeight(el.clientHeight)
    measure()
    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(measure)
      observer.observe(el)
    }
    window.addEventListener('resize', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  /** 根类名：lh-virtual-list（core 计算） */
  const listClasses = useMemo(() => getVirtualListClassNames(), [])

  /** 容器样式：height（数字转 px）+ 可滚动 + sx */
  const listStyle = useMemo<CSSProperties>(
    () => ({
      height: typeof height === 'number' ? `${height}px` : height,
      overflow: 'auto',
      ...sxToStyle(sx ?? {}),
    }),
    [height, sx],
  )

  return { rootRef, range, visibleIndexes, getItemStyle, listClasses, listStyle }
}
