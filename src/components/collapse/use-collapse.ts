/**
 * Collapse 胶水层：share/core/collapse 纯函数组合
 *
 * 对应 plus 的 packages/components/collapse/src/index.vue 的 <script setup> 部分：
 * - 展开键组经 normalizeActiveKeys 归一为数组（单值 / 数组 / undefined 三态入参）
 * - toggle 走 toggleCollapseKey（accordion 单开、再次点击允许零开）
 * - 受控 / 非受控经 useControlled 桥接（plus 的 modelValue 受控判据一致：传值即受控）
 *
 * 与 plus 的差异（React 特化）：onChange 统一为一个回调，常规模式回调键数组、
 * 手风琴模式回调单值（对齐 plus 的 change 事件语义）。
 */
import { createContext, useCallback, useContext, useMemo } from 'react'
import { normalizeActiveKeys, toggleCollapseKey } from '@lh-ui/share/core/collapse'
import type { LhCollapseKey } from '@lh-ui/share/core/collapse'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import type { LhCollapseContextValue, LhCollapseProps } from './types'

/** 父级向 Item 下发的上下文（对齐 plus 的 LH_COLLAPSE_CONTEXT_KEY 注入） */
export const LhCollapseContext = createContext<LhCollapseContextValue | null>(null)

export function useLhCollapse(props: LhCollapseProps) {
  const { accordion = false, onChange } = props

  const [activeKeys, setActiveKeys] = useControlled<LhCollapseKey[]>({
    value: props.value !== undefined ? normalizeActiveKeys(props.value) : undefined,
    defaultValue: normalizeActiveKeys(props.defaultValue),
    // 手风琴回调单值（全收起为 undefined），常规回调整组数组——对齐 plus 的 change
    onChange: onChange
      ? (keys) => onChange(accordion ? (keys[0] ?? undefined) : [...keys])
      : undefined,
  })

  const toggle = useCallback(
    (key: LhCollapseKey) => {
      setActiveKeys(toggleCollapseKey(activeKeys, key, accordion))
    },
    [activeKeys, accordion, setActiveKeys],
  )

  const contextValue = useMemo<LhCollapseContextValue>(
    () => ({ activeKeys, toggle }),
    [activeKeys, toggle],
  )

  const collapseClasses = useMemo(() => {
    const classes = ['lh-collapse']
    if (accordion) classes.push('lh-collapse--accordion')
    return classes
  }, [accordion])

  const collapseStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  return {
    activeKeys,
    contextValue,
    collapseClasses,
    collapseStyle,
  }
}

/** 供 CollapseItem 消费：脱离 LhCollapse 单用时返回 null（展开态视为始终收起） */
export function useLhCollapseItem() {
  return useContext(LhCollapseContext)
}
