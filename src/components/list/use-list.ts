/**
 * List 胶水层：share/core/list 纯函数组合
 *
 * 对应 plus 的 packages/components/list/src/index.vue 的 <script setup> 部分。
 * 【StrictMode 纪律】滚动监听 effect 建立 / cleanup 完整摘除；检查统一走 rAF
 * 排队去重（checkSoon：已排队不重排，cleanup 取消）——挂载立即检查与 props
 * 补查在 StrictMode 双跑（setup→cleanup→setup）下合并为单次回调，load 不双发。
 * state / offset / onLoad 等可变态 commit 时同步镜像到 ref，回调免闭包 stale。
 */
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Children } from 'react'
import {
  getListAria,
  getListClassNames,
  resolveListShowEmpty,
  resolveListState,
  shouldListLoadMore,
} from '@lh-ui/share/core/list'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhLocale } from '../../locale'
import type { LhListProps } from './types'

export function useLhList(props: LhListProps) {
  const {
    loading = false,
    finished = false,
    error = false,
    offset = 100,
    immediateCheck = true,
    emptyText,
    ariaLabel,
    sx,
    children,
    onLoad,
    onErrorChange,
  } = props

  const { t } = useLhLocale()

  const rootRef = useRef<HTMLDivElement | null>(null)

  /** 状态机（core 归一：error > loading > finished > idle） */
  const state = useMemo(
    () => resolveListState({ loading, finished, error }),
    [loading, finished, error],
  )

  const listClasses = useMemo(() => getListClassNames(state).join(' '), [state])

  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const listAria = useMemo(() => getListAria({ label: ariaLabel, state }), [ariaLabel, state])

  /** 内容有无：默认 children 非空（空态判定用；toArray 过滤 null / false 空洞） */
  const hasContent = useMemo(() => Children.toArray(children).length > 0, [children])

  const showEmpty = useMemo(
    () => resolveListShowEmpty(state, emptyText, hasContent),
    [state, emptyText, hasContent],
  )

  const finishedText = useMemo(() => t('list.finished', '没有更多了'), [t])
  const errorText = useMemo(() => t('list.error', '加载失败，点击重试'), [t])

  // ── 触底检查（最近滚动容器 / window 兜底；core shouldListLoadMore 驱动） ──
  // 可变态挂 ref：滚动回调读 ref 拿最新值，避免闭包 stale（StrictMode 双跑安全）
  const stateRef = useRef(state)
  stateRef.current = state
  const offsetRef = useRef(offset)
  offsetRef.current = offset
  const onLoadRef = useRef(onLoad)
  onLoadRef.current = onLoad

  /** 容器度量（window 时取文档滚动指标） */
  const containerRects = useCallback((): {
    scrollTop: number
    clientHeight: number
    scrollHeight: number
  } | null => {
    const el = rootRef.current
    if (!el || typeof window === 'undefined') return null
    const parent = findScrollParent(el)
    if (parent === window) {
      const doc = document.scrollingElement ?? document.documentElement
      return {
        scrollTop: window.scrollY,
        clientHeight: window.innerHeight,
        scrollHeight: doc.scrollHeight,
      }
    }
    const c = parent as HTMLElement
    return { scrollTop: c.scrollTop, clientHeight: c.clientHeight, scrollHeight: c.scrollHeight }
  }, [])

  /** 触底检查：空闲态 + 触底 → 发 load（loading / finished / error 不重入） */
  const check = useCallback(() => {
    const rects = containerRects()
    if (!rects) return
    if (shouldListLoadMore(stateRef.current, rects, offsetRef.current)) onLoadRef.current?.()
  }, [containerRects])

  /** rAF 排队去重的检查入口：同帧多次排队合并为一次（StrictMode 双跑安全） */
  const rafIdRef = useRef(0)
  const checkSoon = useCallback(() => {
    if (rafIdRef.current) return
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = 0
      check()
    })
  }, [check])

  /** error 重试：清零受控标记并直接重发 load（使用方拉数据后自行改 loading） */
  const retry = useCallback(() => {
    onErrorChange?.(false)
    onLoadRef.current?.()
  }, [onErrorChange])

  // 滚动监听 + 挂载立即检查（effect 幂等，cleanup 完整摘除；immediateCheck 走 rAF 去重）
  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof window === 'undefined') return
    const scrollParent = findScrollParent(el)
    if (!scrollParent) return
    const onScroll = () => checkSoon()
    scrollParent.addEventListener('scroll', onScroll, { passive: true })
    if (immediateCheck) checkSoon()
    return () => {
      scrollParent.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = 0
    }
    // immediateCheck 以挂载时值为准（与 plus 的 onMounted 口径一致），checkSoon 稳定
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // loading 结束 / error 清零后补一次检查（数据未满一屏的场景，对齐 plus 的 watch）。
  // React effect 无「跳过挂载帧」语义：用签名比较实现——挂载帧只记录（挂载检查由
  // immediateCheck 专属负责），签名变化才补查；StrictMode 双跑下两次 setup 签名
  // 相同同样跳过，不会假触发。
  const watchSignatureRef = useRef<string | null>(null)
  useEffect(() => {
    const signature = `${loading}|${error}|${offset}`
    const prev = watchSignatureRef.current
    watchSignatureRef.current = signature
    if (prev === null || prev === signature) return
    checkSoon()
  }, [loading, error, offset, checkSoon])

  return {
    rootRef,
    state,
    listClasses,
    sxStyle,
    listAria,
    showEmpty,
    finishedText,
    errorText,
    retry,
  }
}

/** 向上找最近的可滚动祖先（overflowY auto / scroll），无则回落 window */
function findScrollParent(node: HTMLElement | null): HTMLElement | Window | null {
  let cur: HTMLElement | null = node?.parentElement ?? null
  while (cur && cur !== document.body) {
    const overflowY = getComputedStyle(cur).overflowY
    if (overflowY === 'auto' || overflowY === 'scroll') return cur
    cur = cur.parentElement
  }
  return typeof window === 'undefined' ? null : window
}
