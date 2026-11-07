/**
 * Backtop 胶水层：share/core/backtop 纯函数组合
 *
 * 对应 plus 的 packages/components/backtop/src/index.vue 的 <script setup> 部分。
 * 计算规则与 plus 一致：滚动距离 >= visibilityHeight 才可见；点击先抛 onClick
 * 再回顶；scrollend 原生事件优先，旧浏览器退回 scroll + 固定阈值防抖。
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  backToTop,
  getBackTopClassNames,
  getScrollTop,
  isBackTopVisible,
  LH_BACKTOP_SCROLLEND_DELAY,
  resolveScrollTarget,
  supportsScrollEnd,
} from '@lh-ui/share/core/backtop'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhLocale } from '../../locale'
import type { MouseEvent } from 'react'
import type { LhBacktopProps } from './types'

export function useLhBacktop(props: LhBacktopProps) {
  const {
    target,
    visibilityHeight = 200, // 与 core 的 LH_BACKTOP_VISIBILITY_HEIGHT_DEFAULT 保持一致
    right = 40,
    bottom = 40,
    smooth = true,
    onScrollend,
    onClick,
  } = props

  const { t } = useLhLocale()

  /** 可见性状态（对应 plus 的 visible ref） */
  const [visible, setVisible] = useState(false)

  // 滚动可见性监听：滚动距离达到阈值即出现（cleanup 必须摘除监听）
  useEffect(() => {
    // SSR / 非 DOM 环境守卫：无 window 时不挂监听（保持初始不可见）
    if (typeof window === 'undefined') return
    // 挂载时的目标必须留档：卸载时重新解析若得到不同目标（元素被替换），
    // 原目标上的监听器会泄漏
    const listenerTarget = resolveScrollTarget(target)
    const handleScroll = () => {
      setVisible(isBackTopVisible(getScrollTop(listenerTarget), visibilityHeight))
    }
    listenerTarget.addEventListener('scroll', handleScroll, { passive: true })
    // 与 plus 一致：挂载后先同步一次初始可见性
    handleScroll()
    return () => listenerTarget.removeEventListener('scroll', handleScroll)
  }, [target, visibilityHeight])

  // 滚动停止事件：原生 scrollend 优先，旧浏览器退回 scroll + 防抖
  useEffect(() => {
    if (typeof window === 'undefined') return
    const listenerTarget = resolveScrollTarget(target)
    let timer: ReturnType<typeof setTimeout> | null = null

    /** 滚动停止：携带当前滚动距离抛出（锚点联动 / 数据懒加载等场景消费） */
    const emitScrollEnd = () => onScrollend?.(getScrollTop(listenerTarget))

    let eventName: 'scrollend' | 'scroll'
    let handler: () => void
    if (supportsScrollEnd(listenerTarget)) {
      eventName = 'scrollend'
      handler = emitScrollEnd
    } else {
      eventName = 'scroll'
      handler = () => {
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => {
          timer = null
          emitScrollEnd()
        }, LH_BACKTOP_SCROLLEND_DELAY)
      }
    }
    listenerTarget.addEventListener(eventName, handler, { passive: true })
    return () => {
      listenerTarget.removeEventListener(eventName, handler)
      if (timer) clearTimeout(timer)
    }
  }, [target, onScrollend])

  /** 点击：先抛业务回调，再执行回顶滚动（与 plus 的 handleClick 顺序一致） */
  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event)
      backToTop(resolveScrollTarget(target), smooth)
    },
    [onClick, target, smooth],
  )

  const backtopClasses = useMemo(() => getBackTopClassNames({ visible }), [visible])

  const backtopStyle = useMemo(
    () => ({
      right: `${right}px`,
      bottom: `${bottom}px`,
      ...sxToStyle(props.sx ?? {}),
    }),
    [right, bottom, props.sx],
  )

  /** 纯图标形态必须命名（share 语言包 backtop.label，语言切换时随重渲染更新） */
  const ariaLabel = t('backtop.label', '返回顶部')

  return {
    visible,
    backtopClasses,
    backtopStyle,
    handleClick,
    ariaLabel,
  }
}
