/**
 * Affix 胶水层：share/core/affix 纯函数组合
 *
 * 对应 plus 的 packages/components/affix/src/index.vue 的 <script setup> 部分：
 * IntersectionObserver 检测占位越界（jsdom 等无 IO 环境自动回退 scroll 监听），
 * 叠加 scroll（target 或视口）与 window resize 监听兜底；翻转瞬间捕获占位尺寸
 * ——固定后内容脱离文档流，占位以捕获高度撑住、固定元素以捕获宽度等宽。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getAffixClassNames, getAffixFixedStyle, isAffixFixed } from '@lh-ui/share/core/affix'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { CSSProperties } from 'react'
import type { LhAffixProps } from './types'

/** 固定态层级：与 plus 同一 CSS 变量出口（主题可覆盖，回退 900） */
const AFFIX_Z_INDEX = 'var(--lh-affix-z-index, 900)'

export function useLhAffix(props: LhAffixProps) {
  const { offsetTop = 0, offsetBottom = 0, target, onChange } = props

  /** 占位元素 ref（越界判定与尺寸捕获都挂在它身上，对应 plus 的 placeholderRef） */
  const placeholderRef = useRef<HTMLDivElement | null>(null)
  /** 固定态（对应 plus 的 fixed ref） */
  const [fixed, setFixed] = useState(false)
  /** 翻转瞬间捕获的占位尺寸：高度撑住占位防跳动、宽度传给固定元素等宽 */
  const [placeholderSize, setPlaceholderSize] = useState({ width: 0, height: 0 })

  // fixed / onChange 的镜像 ref：scroll / resize / IO 回调读最新值，
  // 避免监听器闭包读到过期状态；onChange 变化也不必拆挂重监听
  const fixedRef = useRef(false)
  const onChangeRef = useRef(onChange)

  // render 保持纯净（StrictMode 纪律）：镜像同步放 effect 内
  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  /** 越界判定 → 翻转固定态（IntersectionObserver 回调 / scroll / resize 共用） */
  const updateFixed = useCallback(() => {
    const el = placeholderRef.current
    if (!el || typeof window === 'undefined') return
    const rect = el.getBoundingClientRect()
    const next = isAffixFixed(
      { top: rect.top, bottom: rect.bottom },
      offsetTop,
      offsetBottom,
      window.innerHeight,
    )
    if (next === fixedRef.current) return
    // 固定样式生效前捕获占位尺寸（翻转发生在事件回调内，此刻 DOM 尚未打补丁）
    setPlaceholderSize({ width: el.offsetWidth, height: el.offsetHeight })
    fixedRef.current = next
    setFixed(next)
    onChangeRef.current?.(next)
  }, [offsetTop, offsetBottom])

  // 监听挂载：IO + scroll + resize + 挂载后同步一次初始态（cleanup 必须完整移除）
  useEffect(() => {
    const el = placeholderRef.current
    if (!el || typeof window === 'undefined') return

    // IntersectionObserver 检测占位越界；无 IO 环境回退 scroll 监听兜底
    let observer: IntersectionObserver | null = null
    if (typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver(() => updateFixed(), { threshold: 0 })
      observer.observe(el)
    }

    // 挂载时的目标必须留档：卸载时重新解析若得到不同目标（元素被替换），
    // 原目标上的监听器会泄漏
    const resolvedTarget = target
      ? typeof target === 'string'
        ? document.querySelector<HTMLElement>(target)
        : target
      : null
    const listenerTarget: HTMLElement | Window = resolvedTarget ?? window
    listenerTarget.addEventListener('scroll', updateFixed, { passive: true })
    window.addEventListener('resize', updateFixed)
    // 挂载后先同步一次初始固定态（与 plus 一致）
    updateFixed()

    return () => {
      observer?.disconnect()
      listenerTarget.removeEventListener('scroll', updateFixed)
      window.removeEventListener('resize', updateFixed)
    }
  }, [target, updateFixed])

  /** 根类名：lh-affix + 固定态修饰 lh-affix--fixed（core 计算） */
  const affixClasses = useMemo(() => getAffixClassNames({ fixed }), [fixed])

  /** 固定元素样式：fixed 定位 + 偏移 + 层级 + 等宽占位宽度 + sx */
  const affixStyle = useMemo(() => {
    if (!fixed) return sxToStyle(props.sx ?? {})
    return {
      ...getAffixFixedStyle(offsetTop, offsetBottom),
      zIndex: AFFIX_Z_INDEX,
      width: `${placeholderSize.width}px`,
      ...sxToStyle(props.sx ?? {}),
    }
  }, [fixed, offsetTop, offsetBottom, placeholderSize, props.sx])

  /** 占位样式：固定时以捕获高度撑住文档流防跳动（对应 plus 的 placeholderStyle） */
  const placeholderStyle = useMemo<CSSProperties | undefined>(() => {
    if (!fixed) return undefined
    return { height: `${placeholderSize.height}px` }
  }, [fixed, placeholderSize])

  return { placeholderRef, fixed, affixClasses, affixStyle, placeholderStyle }
}
