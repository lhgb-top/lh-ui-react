/**
 * TreeSelect 胶水层：share/core/tree 纯函数 + LhTree 面板组合 + select 面板语义
 *
 * share core 没有 tree-select 模块（styles/ 有样式源、core/ 无对应目录）：
 * plus / vue2 均为「下拉触发器 + LhTree 面板」的组合件，本库按同一方式组合——
 * 面板内直接渲染本库的 LhTree（flattenTree / toggleCheckKeys / getNodeCheckState
 * 等展开与勾选联动全部由 core/tree 纯函数承担，见 ../tree/use-tree.ts），
 * 本层只补 select 的面板语义：开合、点击外部关闭、Escape 关闭、回显与值的双向映射。
 *
 * 行为以 vue2 的 useLhTreeSelect 为准（修正了 plus 的两处问题）：
 * - 多选勾选态从 value 受控回灌（plus 面板用 v-if 卸载 LhTree，重开即丢勾选）；
 * - 非叶子节点首次点击只展开不选中（plus 点父节点即选中并关闭，深层节点无法一次点达）。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { findTreeNode, isTreeNodeLeaf } from '@lh-ui/share/core/tree'
import { isEscapeKey } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import type { LhTreeSelectProps } from './types'

export function useLhTreeSelect(props: LhTreeSelectProps) {
  const {
    data = [],
    multiple = false,
    disabled = false,
    placeholder,
    onChange,
  } = props

  const { t } = useLhLocale()
  const [isOpen, setIsOpen] = useState(false)
  // 读 isOpen 的 ref：document 级 Escape 回调需要最新显隐态而不把它拉进依赖
  const isOpenRef = useRef(isOpen)
  isOpenRef.current = isOpen

  const [internalValue, setInternalValue] = useControlled<string | string[] | undefined>({
    value: props.value,
    defaultValue: props.defaultValue,
  })

  /** 展开态由本层持有并受控下传 LhTree：面板 v-if 卸载后重开仍保留展开位置（plus 同款） */
  const [expandedKeys, setExpandedKeys] = useState<string[]>([])

  // 上一轮的展开键组：树的节点点击先走展开回调再走选中回调，
  // onSelectedChange 据此区分本次点击是「展开手势」还是「选中手势」
  const prevExpandedKeysRef = useRef<string[]>([])

  /** 面板引用：popper 定位与点击外部判定共用 */
  const panelRef = useRef<HTMLDivElement | null>(null)
  /** 触发器按钮引用：面板关闭后焦点归还（combobox 约定） */
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  // 单选高亮键组（多选置空：多选高亮完全由勾选态承担，避免 --selected 与 --checked 双重复态）
  const selectedKeys = useMemo<string[]>(() => {
    if (multiple) return []
    if (internalValue == null) return []
    return Array.isArray(internalValue) ? internalValue : [internalValue]
  }, [multiple, internalValue])

  // 多选勾选键组：从 value 受控回灌（面板重开不丢勾选，vue2 同款修正）
  const checkedKeys = useMemo<string[]>(
    () => (multiple && Array.isArray(internalValue) ? internalValue : []),
    [multiple, internalValue],
  )

  /** 回显文案：值键组解析节点 label，按「、」连接（plus / vue2 同款分隔符） */
  const displayText = useMemo(() => {
    const keys = multiple ? checkedKeys : selectedKeys
    if (keys.length === 0) return ''
    const labels = keys
      .map((key) => findTreeNode(data, key)?.label)
      .filter((label): label is string => !!label)
    return labels.join('、')
  }, [multiple, checkedKeys, selectedKeys, data])

  const placeholderText = placeholder || t('select.placeholder', '请选择')
  const triggerLabel = t('treeSelect.triggerLabel', '树选择')

  const open = useCallback(() => {
    if (disabled) return
    setIsOpen(true)
  }, [disabled])

  const close = useCallback(() => setIsOpen(false), [])

  const toggle = useCallback(() => {
    if (isOpenRef.current) close()
    else open()
  }, [open, close])

  const clear = useCallback(() => {
    const next = multiple ? [] : undefined
    setInternalValue(next)
    onChange?.(next)
  }, [multiple, setInternalValue, onChange])

  /** 展开键组变化：先快照上一轮键组（供选中手势判定），再落地新键组 */
  const onExpandedChange = useCallback(
    (keys: string[]) => {
      prevExpandedKeysRef.current = expandedKeys
      setExpandedKeys(keys)
    },
    [expandedKeys],
  )

  /** 单选：选中键组回写 value 并关闭面板；非叶子首次点击只展开不选中（vue2 同款修正） */
  const onSelectedChange = useCallback(
    (keys: string[]) => {
      if (multiple) return
      const value = keys.length > 0 ? keys[keys.length - 1] : undefined
      if (value != null) {
        const node = findTreeNode(data, value)
        if (node && !isTreeNodeLeaf(node) && !prevExpandedKeysRef.current.includes(value)) return
      }
      setInternalValue(value)
      onChange?.(value)
      close()
    },
    [multiple, data, setInternalValue, onChange, close],
  )

  /** 多选：勾选键组回写 value，面板保持展开继续勾选 */
  const onCheckedChange = useCallback(
    (keys: string[]) => {
      if (!multiple) return
      setInternalValue(keys)
      onChange?.(keys)
    },
    [multiple, setInternalValue, onChange],
  )

  /** 触发器键盘：Escape 关闭（Enter / Space 走原生 button 激活，无需重复处理） */
  const handleTriggerKeydown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      if (isEscapeKey(event) && isOpenRef.current) {
        event.preventDefault()
        close()
      }
    },
    [close],
  )

  // 面板开启时 document 级 Escape 兜底：焦点在树节点上时触发器收不到 keydown
  useEffect(() => {
    if (typeof document === 'undefined') return
    const onDocumentKeydown = (event: KeyboardEvent): void => {
      if (isEscapeKey(event) && isOpenRef.current) close()
    }
    document.addEventListener('keydown', onDocumentKeydown)
    return () => document.removeEventListener('keydown', onDocumentKeydown)
  }, [close])

  // 关闭后焦点归还触发器（plus 的 watch(isOpen) 同款；跳过首挂载的初始 effect）
  const wasOpenRef = useRef(false)
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) triggerRef.current?.focus()
    wasOpenRef.current = isOpen
  }, [isOpen])

  return {
    isOpen,
    expandedKeys,
    selectedKeys,
    checkedKeys,
    displayText,
    placeholderText,
    triggerLabel,
    panelRef,
    triggerRef,
    open,
    close,
    toggle,
    clear,
    onSelectedChange,
    onCheckedChange,
    onExpandedChange,
    handleTriggerKeydown,
  }
}
