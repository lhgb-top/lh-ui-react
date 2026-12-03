/**
 * Tabbar 胶水层：share/core/tabbar 纯函数组合
 *
 * 对应各端 tabbar 组件的视图模型部分：激活下标钳制、角标格式化、
 * 占位与安全区判定、类名与无障碍标签。切换语义抛 select 与
 * update:modelValue（受控 useState 范式，useControlled 承载）。
 * 【StrictMode 纪律】无 DOM 副作用；setIndex 仅改值 + 抛事件。
 */
import { useCallback, useMemo } from 'react'
import {
  clampTabbarIndex,
  formatTabbarBadge,
  getTabbarClassNames,
  getTabbarItemAria,
  getTabbarItemClassNames,
  normalizeTabbarItems,
  resolveTabbarProps,
  tabbarPlaceholderHeight,
} from '@lh-ui/share/core/tabbar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import type { LhTabbarProps } from './types'

/** 占位高度常量：与 share 样式的 $lh-tabbar-height（50px）对齐 */
export const TABBAR_HEIGHT = 50

export function useLhTabbar(props: LhTabbarProps) {
  const { modelValue, items, onSelect, 'onUpdate:modelValue': onUpdateModelValue } = props

  const resolved = useMemo(
    () => resolveTabbarProps({ fixed: props.fixed, placeholder: props.placeholder, safeAreaInsetBottom: props.safeAreaInsetBottom }),
    [props.fixed, props.placeholder, props.safeAreaInsetBottom],
  )

  const normalizedItems = useMemo(() => normalizeTabbarItems(items), [items])

  /** 受控 / 非受控激活下标：modelValue 为受控值，未传时内部态从 0 起步 */
  const [index, setIndex] = useControlled<number>({
    value: modelValue,
    // 仅非受控时给默认值（受控 + defaultValue 混用会触发 useControlled 告警）
    defaultValue: modelValue === undefined ? 0 : undefined,
    onChange: onUpdateModelValue,
  })

  /** 越界 / 非整数下标钳制到有效区间（空列表归零） */
  const activeIndex = useMemo(
    () => clampTabbarIndex(index, normalizedItems.length),
    [index, normalizedItems.length],
  )

  const rootClasses = useMemo(
    () =>
      getTabbarClassNames({
        fixed: resolved.fixed,
        safeAreaInsetBottom: resolved.safeAreaInsetBottom,
      }).join(' '),
    [resolved.fixed, resolved.safeAreaInsetBottom],
  )

  /** 占位高度：非 fixed 或 placeholder=false → 0 */
  const placeholderHeight = useMemo(
    () => tabbarPlaceholderHeight(resolved.fixed, resolved.placeholder, TABBAR_HEIGHT),
    [resolved.fixed, resolved.placeholder],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 项级视图模型：类名 / 角标 / 无障碍标签（激活态图标切换） */
  const itemViewModels = useMemo(
    () =>
      normalizedItems.map((item, i) => ({
        index: i,
        active: i === activeIndex,
        ariaLabel: getTabbarItemAria(item, i, i === activeIndex),
        badgeText: formatTabbarBadge(item.badge, item.dot),
        classNames: getTabbarItemClassNames({
          active: i === activeIndex,
          disabled: item.disabled,
        }).join(' '),
        iconName: (i === activeIndex && item.activeIcon) || item.icon,
      })),
    [normalizedItems, activeIndex],
  )

  /** 选中某项：禁用项不触发；抛 select + update:modelValue */
  const handleSelect = useCallback(
    (next: number) => {
      const item = normalizedItems[next]
      if (!item || item.disabled) return
      setIndex(next)
      onSelect?.(next)
    },
    [normalizedItems, setIndex, onSelect],
  )

  return {
    resolved,
    items: normalizedItems,
    activeIndex,
    rootClasses,
    placeholderHeight,
    sxStyle,
    itemViewModels,
    handleSelect,
  }
}
