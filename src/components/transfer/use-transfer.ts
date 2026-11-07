/**
 * Transfer 胶水层：share/core/transfer 纯函数 + 受控状态 + listbox 键盘导航组合
 *
 * 对应 plus 的 packages/components/transfer/src/index.vue 的 <script setup> 部分。
 * 值语义（value = 左侧保留的键）与 plus 的 modelValue 完全一致：
 * 键在 value 中 → 该项在左栏（源），不在 → 在右栏（目标）。
 */
import { useCallback, useMemo, useRef, useState } from 'react'
import {
  filterTransferItems,
  getTransferCheckAllState,
  getTransferClassNames,
  getTransferPanelClassNames,
  moveTransferKeys,
  partitionTransferData,
  toggleTransferCheckAll,
  toggleTransferChecked,
} from '@lh-ui/share/core/transfer'
import {
  LH_KEYS,
  getNextListIndex,
  isActivationKey,
  isArrowKey,
  isEscapeKey,
  sxToStyle,
} from '@lh-ui/share/core/shared'
import type { LhTransferItem, LhTransferSide } from '@lh-ui/share/core/transfer'
import { useControlled } from '../../hooks'
import type { KeyboardEvent } from 'react'
import type { LhTransferDirection, LhTransferProps } from './types'

/** 各面板的 roving tabindex 焦点项下标（-1 表示未显式移动过，回落到锚点） */
type TransferFocusIndex = Record<LhTransferSide, number>

const INITIAL_FOCUS_INDEX: TransferFocusIndex = { left: -1, right: -1 }

export function useLhTransfer(props: LhTransferProps) {
  const { data = [], disabled = false, sx, value, defaultValue, onChange } = props

  // 受控 / 非受控统一管理；onChange 带方向参数，不交给 useControlled 托管（见 move）
  const [sourceKeys, setSourceKeys] = useControlled<Array<string | number>>({
    value,
    defaultValue: defaultValue ?? [],
  })
  const [checkedKeys, setCheckedKeys] = useState<Array<string | number>>([])
  const [leftQuery, setLeftQuery] = useState('')
  const [rightQuery, setRightQuery] = useState('')
  const [focusIndex, setFocusIndex] = useState<TransferFocusIndex>(INITIAL_FOCUS_INDEX)

  const rootRef = useRef<HTMLDivElement | null>(null)

  // —— 派生数据（与 plus 的 computed 逐一对应） ——
  const partitioned = useMemo(() => partitionTransferData(data, sourceKeys), [data, sourceKeys])
  const leftItems = partitioned.left
  const rightItems = partitioned.right

  const filteredLeft = useMemo(
    () => filterTransferItems(leftItems, leftQuery),
    [leftItems, leftQuery],
  )
  const filteredRight = useMemo(
    () => filterTransferItems(rightItems, rightQuery),
    [rightItems, rightQuery],
  )

  const leftAllState = useMemo(
    () => getTransferCheckAllState(checkedKeys, leftItems),
    [checkedKeys, leftItems],
  )
  const rightAllState = useMemo(
    () => getTransferCheckAllState(checkedKeys, rightItems),
    [checkedKeys, rightItems],
  )

  const leftCheckedCount = useMemo(
    () => leftItems.filter((item) => checkedKeys.includes(item.key) && !item.disabled).length,
    [leftItems, checkedKeys],
  )
  const rightCheckedCount = useMemo(
    () => rightItems.filter((item) => checkedKeys.includes(item.key) && !item.disabled).length,
    [rightItems, checkedKeys],
  )

  const rootClasses = useMemo(() => getTransferClassNames({ disabled }).join(' '), [disabled])
  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const panelClass = useCallback(
    (side: LhTransferSide) => getTransferPanelClassNames(side).join(' '),
    [],
  )

  /** 某侧面板当前渲染的列表（过滤后） */
  const listItems = useCallback(
    (side: LhTransferSide): LhTransferItem[] => (side === 'left' ? filteredLeft : filteredRight),
    [filteredLeft, filteredRight],
  )

  // —— 勾选交互 ——

  const toggleItem = useCallback(
    (item: LhTransferItem): void => {
      if (disabled || item.disabled) return
      setCheckedKeys((prev) => toggleTransferChecked(prev, item.key))
    },
    [disabled],
  )

  const checkAll = useCallback(
    (side: LhTransferSide): void => {
      if (disabled) return
      const items = side === 'left' ? leftItems : rightItems
      setCheckedKeys((prev) => toggleTransferCheckAll(prev, items))
    },
    [disabled, leftItems, rightItems],
  )

  /**
   * 迁移：core 的 moveTransferKeys 返回新的源侧键列表。
   * onChange 在此手动调用以携带方向参数（useControlled 的 onChange 只收值）。
   */
  const move = useCallback(
    (direction: LhTransferDirection): void => {
      if (disabled) return
      const next = moveTransferKeys(sourceKeys, data, checkedKeys, direction)
      setSourceKeys(next)
      onChange?.(next, direction)
      setCheckedKeys([])
    },
    [disabled, sourceKeys, data, checkedKeys, setSourceKeys, onChange],
  )

  // —— roving tabindex（与 plus 的 focusIndex / resolveFocus / itemTabIndex 对应） ——

  /** 锚点：最近勾选项位置（findIndex 取首个勾选项），没有则首项 */
  const anchorIndex = useCallback(
    (side: LhTransferSide): number => {
      const items = listItems(side)
      const lastChecked = items.findIndex((item) => checkedKeys.includes(item.key))
      return lastChecked >= 0 ? lastChecked : 0
    },
    [listItems, checkedKeys],
  )

  const resolveFocusIndex = useCallback(
    (side: LhTransferSide): number => {
      const items = listItems(side)
      const idx = focusIndex[side]
      if (idx >= 0 && idx < items.length) return idx
      // 锚点项被禁用时（如 disabled 项排在最前）回落到首个可用项，保证每列总有 tab 落点
      if (items[anchorIndex(side)]?.disabled) {
        return getNextListIndex(items, -1, 'first', {
          loop: false,
          isDisabled: (item) => !!item.disabled,
        })
      }
      return anchorIndex(side)
    },
    [listItems, focusIndex, anchorIndex],
  )

  const itemTabIndex = useCallback(
    (side: LhTransferSide, index: number): number => (index === resolveFocusIndex(side) ? 0 : -1),
    [resolveFocusIndex],
  )

  const resetFocus = useCallback((side: LhTransferSide): void => {
    setFocusIndex((prev) => ({ ...prev, [side]: -1 }))
  }, [])

  /** 把焦点移到目标面板的可 Tab 项（无函数 ref，靠类名查询 DOM） */
  const focusPanel = useCallback((side: LhTransferSide): void => {
    // React 状态异步更新：resetFocus 写入的 tabindex 要等渲染 commit，
    // 查询排到宏任务（与 plus 的 nextTick 等价）
    setTimeout(() => {
      const panel = rootRef.current?.querySelector(
        side === 'left' ? '.lh-transfer-panel--left' : '.lh-transfer-panel--right',
      )
      panel?.querySelector<HTMLElement>('.lh-transfer-panel__item[tabindex="0"]')?.focus()
    }, 0)
  }, [])

  /**
   * 列表项键盘导航（listbox 模式），逐键对齐 plus 的 onItemKeydown：
   * - 上下方向键在过滤后的列表内移动焦点（跳过禁用项，不循环）
   * - Enter / Space 勾选当前项（与点击等价）
   * - 左右方向键在两面板间跳焦：左列表右移到右列表，右列表左移回左列表
   * - Escape 重置焦点（回到锚点）
   */
  const onItemKeydown = useCallback(
    (event: KeyboardEvent<HTMLElement>, side: LhTransferSide, index: number): void => {
      if (disabled) return
      if (isEscapeKey(event)) {
        event.preventDefault()
        resetFocus(side)
        return
      }
      if (isActivationKey(event)) {
        event.preventDefault()
        const item = listItems(side)[index]
        if (item) toggleItem(item)
        return
      }
      if (!isArrowKey(event)) return
      event.preventDefault()

      // 左右方向键跨面板跳焦
      if (event.key === LH_KEYS.ArrowRight && side === 'left') {
        resetFocus('left')
        focusPanel('right')
        return
      }
      if (event.key === LH_KEYS.ArrowLeft && side === 'right') {
        resetFocus('right')
        focusPanel('left')
        return
      }

      // 上下方向键：列表内移动（纵向）
      const isDown = event.key === LH_KEYS.ArrowDown
      const next = getNextListIndex(listItems(side), index, isDown ? 1 : -1, {
        loop: false,
        isDisabled: (item) => !!item.disabled,
      })
      if (next !== index) setFocusIndex((prev) => ({ ...prev, [side]: next }))
    },
    [disabled, listItems, toggleItem, resetFocus, focusPanel],
  )

  return {
    disabled,
    sourceKeys,
    checkedKeys,
    leftItems,
    rightItems,
    filteredLeft,
    filteredRight,
    leftAllState,
    rightAllState,
    leftCheckedCount,
    rightCheckedCount,
    leftQuery,
    rightQuery,
    rootClasses,
    sxStyle,
    panelClass,
    rootRef,
    setLeftQuery,
    setRightQuery,
    toggleItem,
    checkAll,
    move,
    itemTabIndex,
    onItemKeydown,
  }
}
