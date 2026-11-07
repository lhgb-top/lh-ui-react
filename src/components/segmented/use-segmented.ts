/**
 * Segmented 胶水层：share/core/segmented 纯函数组合
 *
 * 对应 plus 的 packages/components/segmented/src/index.vue 的 <script setup> 部分。
 * 计算规则与 plus 一致：选项规范化（字符串快捷写法 → 对象）；roving tabindex 由
 * 选中项（无选中时首个启用项）持有；方向键四向移动（跳过禁用项、首尾循环）。
 */
import { useCallback, useMemo } from 'react'
import type { KeyboardEvent } from 'react'
import { getSegmentedClassNames, normalizeSegmentedOptions } from '@lh-ui/share/core/segmented'
import type { LhSegmentedNormalized, LhSegmentedValue } from '@lh-ui/share/core/segmented'
import { getNextListIndex, LH_KEYS, sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import type { LhSegmentedProps } from './types'

export function useLhSegmented(props: LhSegmentedProps) {
  const { value, defaultValue, disabled = false, block = false, onChange } = props

  const [currentValue, setInternalValue] = useControlled<LhSegmentedValue>({
    value,
    defaultValue,
    onChange,
  })

  /** 选项规范化：字符串快捷写法 → { label, value, disabled } */
  const normalized = useMemo(() => normalizeSegmentedOptions(props.options), [props.options])

  /** 修饰类挂根元素（与 plus 的 segmentedClasses 一致） */
  const segmentedClasses = useMemo(
    () => getSegmentedClassNames({ disabled, block }),
    [disabled, block],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 选中项下标（值未匹配任何选项时 -1，与 plus 的 checkedIndex 一致） */
  const checkedIndex = useMemo(
    () => normalized.findIndex((option) => option.value === currentValue),
    [normalized, currentValue],
  )

  /** 首个启用项下标（无选中时的焦点兜底位） */
  const firstEnabledIndex = useMemo(
    () => normalized.findIndex((option) => !option.disabled),
    [normalized],
  )

  /**
   * roving tabindex：选中项（无选中时首个启用项）可 Tab 进入，其余 -1；
   * 全组无启用项时无人持有焦点位（与 plus 的 tabStops 一致）
   */
  const tabIndexOf = useCallback(
    (index: number) => {
      const active = checkedIndex === -1 ? firstEnabledIndex : checkedIndex
      return index === active ? 0 : -1
    },
    [checkedIndex, firstEnabledIndex],
  )

  /**
   * 选中一项：整组禁用或该项禁用时忽略。
   * 与 plus 的 select 一致——重选当前项也触发 onChange（无相等性守卫）。
   */
  const select = useCallback(
    (option: LhSegmentedNormalized) => {
      if (disabled || option.disabled) return
      setInternalValue(option.value)
    },
    [disabled, setInternalValue],
  )

  /** 键盘导航：四向移动（跳过禁用项、首尾循环），与 plus 的 handleKeydown 逐键对齐 */
  const handleKeydown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return
      const directions: Record<string, 1 | -1> = {
        [LH_KEYS.ArrowRight]: 1,
        [LH_KEYS.ArrowDown]: 1,
        [LH_KEYS.ArrowLeft]: -1,
        [LH_KEYS.ArrowUp]: -1,
      }
      const direction = directions[event.key]
      if (!direction) return
      event.preventDefault()
      const current = checkedIndex === -1 ? firstEnabledIndex : checkedIndex
      const next = getNextListIndex(normalized, current, direction)
      const option = normalized[next]
      if (option && !option.disabled) select(option)
    },
    [disabled, checkedIndex, firstEnabledIndex, normalized, select],
  )

  return {
    currentValue,
    segmentedClasses,
    sxStyle,
    normalized,
    checkedIndex,
    tabIndexOf,
    select,
    handleKeydown,
  }
}
