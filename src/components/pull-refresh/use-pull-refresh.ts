/**
 * PullRefresh 胶水层：share/core/pull-refresh 纯函数组合
 *
 * 对应 plus 的 packages/components/pull-refresh/src/index.vue 的 <script setup>。
 * 【StrictMode 纪律】手势态与 success 定时器挂 ref（跨 render 复用、卸载清理）；
 * distance 用 useState 驱动渲染；modelValue 变化经 effect 同步 success 提示。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  canPull,
  dampenPull,
  getPullRefreshAria,
  getPullRefreshClassNames,
  LH_PULL_REFRESH_HEAD_HEIGHT_DEFAULT,
  resolvePullState,
  shouldTriggerRefresh,
} from '@lh-ui/share/core/pull-refresh'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhLocale } from '../../locale'
import type { LhPullRefreshProps } from './types'

export function useLhPullRefresh(props: LhPullRefreshProps) {
  const {
    modelValue = false,
    headHeight = LH_PULL_REFRESH_HEAD_HEIGHT_DEFAULT,
    pullingText,
    loosingText,
    loadingText,
    successText,
    disabled = false,
    sx,
    onChange,
    onRefresh,
  } = props

  const { t } = useLhLocale()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [distance, setDistance] = useState(0)
  const [success, setSuccess] = useState(false)

  /** 手势态挂 ref：事件回调读 ref 拿最新值，避免闭包 stale（StrictMode 双跑安全） */
  const gestureRef = useRef({ active: false, startY: 0 })
  const modelValueRef = useRef(modelValue)
  modelValueRef.current = modelValue
  const disabledRef = useRef(disabled)
  disabledRef.current = disabled
  const headHeightRef = useRef(headHeight)
  headHeightRef.current = headHeight
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const onRefreshRef = useRef(onRefresh)
  onRefreshRef.current = onRefresh

  const state = useMemo(
    () => resolvePullState(modelValue, distance, headHeight, success),
    [modelValue, distance, headHeight, success],
  )

  const refreshClasses = useMemo(
    () => getPullRefreshClassNames(state).join(' '),
    [state],
  )

  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const refreshAria = useMemo(() => getPullRefreshAria({ state }), [state])

  /** 头部可见高度 / 内容平移（loading/success 吸附 headHeight） */
  const stuck = state === 'loading' || state === 'success'
  const headStyle = useMemo(() => {
    const d = stuck ? headHeight : distance
    return { height: `${Math.max(0, d)}px` }
  }, [stuck, headHeight, distance])

  const contentStyle = useMemo(() => {
    const d = stuck ? headHeight : distance
    return { transform: `translateY(${Math.max(0, d)}px)` }
  }, [stuck, headHeight, distance])

  const headText = useMemo(() => {
    if (state === 'loading') return loadingText || t('pullRefresh.loading', '正在刷新…')
    if (state === 'success') return successText || t('pullRefresh.success', '刷新成功')
    if (state === 'loosing') return loosingText || t('pullRefresh.loosing', '释放即可刷新')
    return pullingText || t('pullRefresh.pulling', '下拉即可刷新')
  }, [state, loadingText, successText, loosingText, pullingText, t])

  /** 向上找最近的可滚动祖先（overflowY auto / scroll），无则回落 window */
  const findScrollParent = useCallback((): HTMLElement | Window | null => {
    let node: HTMLElement | null = rootRef.current?.parentElement ?? null
    while (node && node !== document.body) {
      const overflowY = getComputedStyle(node).overflowY
      if (overflowY === 'auto' || overflowY === 'scroll') return node
      node = node.parentElement
    }
    return window
  }, [])

  const currentScrollTop = useCallback(() => {
    const parent = findScrollParent()
    if (parent === window) return window.scrollY
    return (parent as HTMLElement).scrollTop
  }, [findScrollParent])

  const onTouchStart = useCallback((event: React.TouchEvent<HTMLDivElement>) => {
    if (disabledRef.current || modelValueRef.current) return
    gestureRef.current = { active: true, startY: event.touches[0].clientY }
  }, [])

  const onTouchMove = useCallback(
    (event: React.TouchEvent<HTMLDivElement>) => {
      if (!gestureRef.current.active || disabledRef.current || modelValueRef.current) return
      if (!canPull(currentScrollTop())) {
        gestureRef.current.active = false
        setDistance(0)
        return
      }
      const delta = event.touches[0].clientY - gestureRef.current.startY
      if (delta <= 0) {
        setDistance(0)
        return
      }
      setDistance(dampenPull(delta, headHeightRef.current))
    },
    [currentScrollTop],
  )

  const onTouchEnd = useCallback(() => {
    if (!gestureRef.current.active || disabledRef.current || modelValueRef.current) return
    gestureRef.current.active = false
    setDistance((prev) => {
      if (shouldTriggerRefresh(modelValueRef.current, prev, headHeightRef.current)) {
        onChangeRef.current?.(true)
        onRefreshRef.current?.()
        return 0
      }
      return 0
    })
  }, [])

  /** 外部置 modelValue=false：进入 success 短暂提示后复位 */
  const prevModelValue = useRef(modelValue)
  useEffect(() => {
    if (!modelValue && prevModelValue.current) {
      setSuccess(true)
      const timer = setTimeout(() => setSuccess(false), 500)
      prevModelValue.current = modelValue
      return () => clearTimeout(timer)
    }
    prevModelValue.current = modelValue
  }, [modelValue])

  return {
    rootRef,
    state,
    refreshClasses,
    sxStyle,
    refreshAria,
    headStyle,
    contentStyle,
    headText,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  }
}
