/**
 * Anchor 胶水层：share/core/anchor 纯函数组合
 *
 * 对应 plus 的 packages/components/anchor/src/index.vue 的 <script setup> 部分：
 * scroll + resize 监听测量各锚点 getBoundingClientRect().top，由
 * resolveActiveAnchor 判定激活项；点击链接先抛 onLinkClick 再 scrollIntoView
 * 平滑滚动（prefers-reduced-motion 自动降级），与 plus 行为一一对应。
 *
 * React 特化：滚动回调通过镜像 ref 读最新的 items / onChange（闭包不冻结），
 * 避免监听器随数据变化拆挂重装；cleanup 完整摘除 scroll 与 resize 监听。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import {
  flattenAnchorItems,
  getAnchorClassNames,
  getAnchorLinkClassNames,
  resolveActiveAnchor,
} from '@lh-ui/share/core/anchor'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhLocale } from '../../locale'
import type { LhAnchorProps } from './types'

export function useLhAnchor(props: LhAnchorProps) {
  const { items, target, offset = 0, direction = 'vertical', smooth = true, onLinkClick } = props

  const { t } = useLhLocale()

  /** 扁平化锚点项（深度优先保持文档顺序，对应 plus 的 flatItems computed） */
  const flatItems = useMemo(() => flattenAnchorItems(items), [items])

  /** 激活锚点 id（对应 plus 的 activeId ref；初始为首项） */
  const [activeId, setActiveId] = useState(() => flatItems[0]?.id ?? '')

  // flatItems / onChange 的镜像 ref：scroll / resize 回调读最新值，
  // 数据或回调变化不必拆挂重监听（与 plus 的响应式闭包读取等价）
  const flatItemsRef = useRef(flatItems)
  const onChangeRef = useRef(props.onChange)
  const activeIdRef = useRef(activeId)

  // render 保持纯净（StrictMode 纪律）：镜像同步放 effect 内
  useEffect(() => {
    flatItemsRef.current = flatItems
  }, [flatItems])
  useEffect(() => {
    onChangeRef.current = props.onChange
  }, [props.onChange])

  /** 提交激活项（scrollToAnchor 用：与 plus 一致，点击后无条件提交并抛 change） */
  const commitActive = useCallback((id: string) => {
    activeIdRef.current = id
    setActiveId(id)
    onChangeRef.current?.(id)
  }, [])

  /** 各锚点相对视口顶部的偏移（文档顺序；目标元素缺失的项跳过） */
  const measureOffsets = useCallback((): { ids: string[]; offsets: number[] } => {
    const ids: string[] = []
    const offsets: number[] = []
    for (const item of flatItemsRef.current) {
      const el = document.getElementById(item.id)
      if (!el) continue
      ids.push(item.id)
      offsets.push(el.getBoundingClientRect().top)
    }
    return { ids, offsets }
  }, [])

  /** 滚动联动：最后一个越线（top <= offset）的锚点即激活项（core 判定） */
  const updateActive = useCallback(() => {
    const { ids, offsets } = measureOffsets()
    if (ids.length === 0) return
    const next = resolveActiveAnchor(ids, offsets, offset)
    // 与 plus 一致：仅在实际变化时提交（首帧初始值本身来自首项，直接覆盖无妨）
    if (next && next !== activeIdRef.current) commitActive(next)
  }, [measureOffsets, offset, commitActive])

  // 滚动联动监听：scroll（target 或视口）+ window resize；挂载后先同步一次
  // 初始激活态（与 plus 的 onMounted 一致）。cleanup 必须完整摘除两个监听。
  useEffect(() => {
    if (typeof window === 'undefined') return
    // 挂载时的目标必须留档：卸载时重新解析若得到不同目标（元素被替换），
    // 原目标上的监听器会泄漏
    const resolvedTarget = target
      ? typeof target === 'string'
        ? document.querySelector<HTMLElement>(target)
        : target
      : null
    const listenerTarget: HTMLElement | Window = resolvedTarget ?? window
    listenerTarget.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive)
    updateActive()
    return () => {
      listenerTarget.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [target, updateActive])

  /** 滚动到锚点（对应 plus 的 scrollToAnchor）：无条件提交激活项后平滑滚动 */
  const scrollToAnchor = useCallback(
    (id: string) => {
      const el = document.getElementById(id)
      if (!el) return
      commitActive(id)
      const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({
        behavior: smooth && !prefersReducedMotion ? 'smooth' : 'auto',
        block: 'start',
      })
    },
    [smooth, commitActive],
  )

  /** 点击锚点项：先对外抛 onLinkClick（携带原生事件与目标 id），再滚动（对应 plus 的 handleLinkClick） */
  const handleLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, id: string) => {
      onLinkClick?.(event, id)
      // 与 plus 一致：阻止默认锚点跳转，改由 scrollIntoView 接管
      event.preventDefault()
      scrollToAnchor(id)
    },
    [onLinkClick, scrollToAnchor],
  )

  /** 根类名：lh-anchor + 方向修饰 lh-anchor--vertical / --horizontal（core 计算） */
  const anchorClasses = useMemo(() => getAnchorClassNames({ direction }), [direction])

  const anchorStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 链接类名：基础 + 层级缩进 + 激活态（core 计算） */
  const getLinkClasses = useCallback(
    (id: string, level: number) => getAnchorLinkClassNames({ active: activeId === id, level }),
    [activeId],
  )

  /** nav 的 aria-label（share 语言包 anchor.label，语言切换时随重渲染更新） */
  const navLabel = t('anchor.label', '锚点导航')

  return {
    flatItems,
    activeId,
    anchorClasses,
    anchorStyle,
    getLinkClasses,
    handleLinkClick,
    navLabel,
  }
}
