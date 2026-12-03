/**
 * ActionSheet 胶水层：share/core/action-sheet 纯函数 + 弹层栈 + 滚动锁
 *
 * 对应各端 action-sheet 组件的视图模型部分（items 分组归一、禁用语义、
 * 显隐与遮罩关闭判定、类名与无障碍）。显隐受控化（同 dialog 口径）：
 * modelValue 驱动，关闭路径只调 setVisible（经 onUpdate:modelValue 回写），
 * 弹层栈 / 滚动锁 / Esc 响应复用本仓 overlay 体系。
 * 【StrictMode 纪律】effect 成对挂摘（栈注册 / 滚动锁 / Esc 监听），
 * render 零副作用。
 */
import { useCallback, useEffect, useMemo } from 'react'
import {
  canCloseActionSheet,
  getActionSheetAria,
  getActionSheetClassNames,
  getActionSheetItemClassNames,
  groupActionSheetItems,
  isActionSheetItemEnabled,
  normalizeActionSheetItems,
  resolveActionSheetProps,
  showActionSheetCancel,
} from '@lh-ui/share/core/action-sheet'
import { isEscapeKey, lockScrollTarget, unlockScrollTarget, sxToStyle } from '@lh-ui/share/core/shared'
import { useLhOverlayStack } from '../../hooks'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import type { LhActionSheetItem } from './types'
import type { LhActionSheetProps } from './types'

export function useLhActionSheet(props: LhActionSheetProps) {
  const {
    items,
    title,
    cancelText,
    onSelect,
    onCancel,
    'onUpdate:modelValue': onUpdateModelValue,
  } = props

  const { t } = useLhLocale()
  const { register, unregister, isTopmost } = useLhOverlayStack()

  const resolved = useMemo(
    () =>
      resolveActionSheetProps({
        closeOnClickMask: props.closeOnClickMask,
        safeAreaInsetBottom: props.safeAreaInsetBottom,
      }),
    [props.closeOnClickMask, props.safeAreaInsetBottom],
  )

  /** 受控 / 非受控显隐：modelValue 为受控值，未传时内部态默认隐藏 */
  const [visible, setVisible] = useControlled<boolean>({
    value: props.modelValue,
    // 仅非受控时给默认值（受控 + defaultValue 混用会触发 useControlled 告警）
    defaultValue: props.modelValue === undefined ? false : undefined,
    onChange: onUpdateModelValue,
  })

  const normalizedItems = useMemo(() => normalizeActionSheetItems(items), [items])

  /**
   * 分组视图模型：相邻同 group 划分一组（组间分隔线由 SCSS 的
   * `__group + __group` 承载），保留项在原列表中的全局下标供 select 抛出。
   */
  const groups = useMemo(() => {
    const flat = groupActionSheetItems(normalizedItems)
    let cursor = 0
    return flat.map((group) =>
      group.map((item) => {
        const index = cursor++
        return {
          index,
          item,
          classNames: getActionSheetItemClassNames(item).join(' '),
          enabled: isActionSheetItemEnabled(item),
        }
      }),
    )
  }, [normalizedItems])

  const rootClasses = useMemo(
    () =>
      getActionSheetClassNames({
        visible,
        safeAreaInsetBottom: resolved.safeAreaInsetBottom,
      }).join(' '),
    [visible, resolved.safeAreaInsetBottom],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const ariaLabel = useMemo(() => getActionSheetAria(title ?? props.label), [title, props.label])

  /** 取消按钮：显式空串隐藏，文案未传从 locales 取 */
  const cancelLabel = useMemo(
    () => cancelText ?? t('ariaLabels.cancel', '取消'),
    [cancelText, t],
  )
  const showCancel = useMemo(() => showActionSheetCancel(cancelText), [cancelText])

  // ── 关闭路径：遮罩点击仅 closeOnClickMask 时允许；Esc 恒允许（对齐 dialog） ──
  const close = useCallback(
    (reason: 'maskClick' | 'escape') => {
      if (!canCloseActionSheet({ closeOnClickMask: resolved.closeOnClickMask }, reason)) return
      setVisible(false)
    },
    [resolved.closeOnClickMask, setVisible],
  )

  const handleMaskClick = useCallback(() => close('maskClick'), [close])

  /** 项点击：禁用项不触发 select；启用项抛 select 并自动关闭 */
  const handleItemClick = useCallback(
    (index: number, item: LhActionSheetItem) => {
      if (!isActionSheetItemEnabled(item)) return
      setVisible(false)
      onSelect?.(index, item)
    },
    [setVisible, onSelect],
  )

  /** 取消按钮：抛 cancel 并关闭 */
  const handleCancelClick = useCallback(() => {
    setVisible(false)
    onCancel?.()
  }, [setVisible, onCancel])

  // ── 打开：注册弹层栈 + 锁滚动；关闭或卸载时清理（同 dialog） ──────────
  useEffect(() => {
    if (!visible) return
    register()
    if (typeof document !== 'undefined') lockScrollTarget(document.body)
    return () => {
      unregister()
      if (typeof document !== 'undefined') unlockScrollTarget(document.body)
    }
  }, [visible, register, unregister])

  // ── Esc：仅栈顶实例响应（多弹层叠加时一次按键只关最上层） ───────────
  useEffect(() => {
    if (typeof document === 'undefined') return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!visible || !isTopmost()) return
      if (isEscapeKey(e)) close('escape')
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [visible, isTopmost, close])

  return {
    visible,
    resolved,
    groups,
    rootClasses,
    sxStyle,
    ariaLabel,
    cancelLabel,
    showCancel,
    close,
    handleMaskClick,
    handleItemClick,
    handleCancelClick,
  }
}
