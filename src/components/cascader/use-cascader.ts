/**
 * Cascader 胶水层：share/core/cascader 纯函数 + 受控状态 + 键盘导航组合
 *
 * 对应 plus 的 packages/components/cascader/src/index.vue 的 <script setup> 部分。
 * 定位（plus 手写 fixed 坐标）改由本库 useLhPopper 承接；点击外部 / 过渡由
 * Cascader.tsx 侧的 hooks 承接，本层只管状态、路径解析与语义。
 */
import { useCallback, useContext, useId, useMemo, useRef, useState } from 'react'
import {
  expandLastValue,
  findNode,
  findPathByValues,
  getChildren,
  getCascaderColumnAria,
  getCascaderItemAria,
  getCascaderTriggerAria,
  getPanelItems,
  isLeafNode,
  normalizeCascaderNodes,
  searchNodes,
} from '@lh-ui/share/core/cascader'
import {
  LH_KEYS,
  getNextListIndex,
  isActivationKey,
  isArrowKey,
  isEscapeKey,
} from '@lh-ui/share/core/shared'
import type {
  LhCascaderNode,
  LhCascaderPanelItem,
  LhCascaderSearchResult,
} from '@lh-ui/share/core/cascader'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import { LhFormItemContext } from '../form/context'
import type { KeyboardEvent } from 'react'
import type { LhCascaderProps } from './types'

/** 面板列数据（plus 的 panels computed 项） */
export interface LhCascaderPanel {
  title: string
  items: LhCascaderPanelItem[]
}

export function useLhCascader(props: LhCascaderProps) {
  const {
    options = [],
    disabled = false,
    readonly = false,
    clearable = true,
    showAllLevels = true,
    checkStrictly = false,
    emitPath = true,
    multiple = false,
    cascading = true,
    // 与 share core 的路径拼接默认分隔符一致（core cascader logic 的 join(' / ')）
    separator = ' / ',
    collapseTags = false,
    filterable = false,
    placeholder,
    ariaLabel,
    value,
    defaultValue,
    onChange,
    onClear,
  } = props

  const formItem = useContext(LhFormItemContext)
  const { t } = useLhLocale()
  const [isOpen, setIsOpen] = useState(false)
  // 读 isOpen 的 ref：键盘回调里需要拿到最新显隐态而不把它拉进依赖
  const isOpenRef = useRef(isOpen)
  isOpenRef.current = isOpen
  const panelId = useId()

  // Escape 关闭后把焦点还给输入框会再次触发 focus，此时不能重开面板
  const suppressOpenOnFocusRef = useRef(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const [internalValue, setInternalValue] = useControlled<(string | number)[]>({
    value,
    defaultValue,
  })
  const valueList = useMemo(() => internalValue ?? [], [internalValue])

  // itemConfig 字段别名归一化：路径解析、搜索、面板渲染统一消费标准结构
  const resolvedOptions = useMemo(
    () => normalizeCascaderNodes(options, props.itemConfig ?? {}),
    [options, props.itemConfig],
  )

  // 每列一个「展开值路径」：expandedValues[i + 1] 的末位即第 i 列中被展开的节点
  const [expandedValues, setExpandedValues] = useState<(string | number)[][]>([[]])

  // 多选已选路径（由 value 派生：绑定值只存末级值，展示需要完整路径）
  const multiSelected = useMemo<(string | number)[][]>(() => {
    if (!multiple) return []
    if (!valueList.length) return []
    return valueList.map((v) => expandLastValue(resolvedOptions, v) ?? [v])
  }, [multiple, valueList, resolvedOptions])

  // 过滤态：关键字 + 输入框回显（受控 input）
  const [filterKeyword, setFilterKeyword] = useState('')
  const [inputValue, setInputValue] = useState('')

  // roving tabindex：每列只有一个 option 可 Tab 进入（列下标 → 焦点项下标）
  const [columnFocusIndex, setColumnFocusIndex] = useState<Record<number, number>>({})

  const panelRef = useRef<HTMLDivElement | null>(null)

  const open = useCallback(() => {
    if (disabled || readonly) return
    setIsOpen(true)
  }, [disabled, readonly])

  const close = useCallback(() => setIsOpen(false), [])

  const toggle = useCallback(() => {
    if (isOpen) close()
    else open()
  }, [isOpen, open, close])

  /** 点击容器：只读 / 禁用直接忽略；可过滤时聚焦输入框（展开由 focus 接管） */
  const handleClick = useCallback(() => {
    if (disabled || readonly) return
    if (filterable) inputRef.current?.focus()
    open()
  }, [disabled, readonly, filterable, open])

  /** 输入框聚焦即展开（plus 同款行为），Escape 关闭后的回焦不重开 */
  const handleFocus = useCallback(() => {
    if (disabled || readonly) return
    if (suppressOpenOnFocusRef.current) return
    open()
  }, [disabled, readonly, open])

  /** 关闭面板并把焦点还给触发器输入框（combobox 的 Escape 约定） */
  const closeAndReturnFocus = useCallback(() => {
    setIsOpen(false)
    suppressOpenOnFocusRef.current = true
    inputRef.current?.focus()
    // focus 事件同步派发后解除抑制，之后的正常聚焦仍可展开面板
    setTimeout(() => {
      suppressOpenOnFocusRef.current = false
    }, 0)
  }, [])

  const clear = useCallback(() => {
    setInternalValue([])
    onChange?.([], null)
    onClear?.()
    setFilterKeyword('')
    setInputValue('')
    setIsOpen(false)
    setExpandedValues([[]])
  }, [setInternalValue, onChange, onClear])

  const handleClear = useCallback(
    (e: { stopPropagation: () => void }) => {
      e.stopPropagation()
      clear()
    },
    [clear],
  )

  const onInput = useCallback((e: { target: { value: string } }) => {
    const next = e.target.value
    setFilterKeyword(next.trim())
    setInputValue(next)
  }, [])

  /** Backspace 多选回退：输入框为空时移除最后一个已选项 */
  const handleBackspace = useCallback(() => {
    if (!multiple || !multiSelected.length) return
    if (inputValue) return
    const next = multiSelected.slice(0, -1)
    const lastValues = next.map((v) => v[v.length - 1])
    setInternalValue(lastValues)
    onChange?.(lastValues, null)
  }, [multiple, multiSelected, inputValue, setInternalValue, onChange])

  /** 在第 panelIndex 列展开指定路径（收起更深的列） */
  const expandAt = useCallback((panelIndex: number, path: (string | number)[]) => {
    setExpandedValues((prev) => [...prev.slice(0, panelIndex + 1), path])
  }, [])

  /** 单选选中叶节点后关闭面板；返回值告诉键盘层是否发生了关闭 */
  const selectNode = useCallback(
    (fullPath: (string | number)[]): boolean => {
      if (multiple) {
        const exists = multiSelected.some((v) => v.join(',') === fullPath.join(','))
        if (!exists) {
          const next = [...multiSelected, fullPath]
          const lastValues = next.map((v) => v[v.length - 1])
          setInternalValue(lastValues)
          // 多选逐条追加没有唯一命中节点，plus 同款约定路径回传 null
          onChange?.(lastValues, null)
        }
        // 多选选中后面板保持展开（plus 同款），继续勾选
        return false
      }
      const values = emitPath ? fullPath : [fullPath[fullPath.length - 1]]
      const pathResult = findPathByValues(resolvedOptions, fullPath)
      setInternalValue(values)
      onChange?.(values, pathResult?.nodes ?? null)
      setIsOpen(false)
      setFilterKeyword('')
      setInputValue('')
      return true
    },
    [multiple, multiSelected, emitPath, resolvedOptions, setInternalValue, onChange],
  )

  const onItemClick = useCallback(
    (panelIndex: number, item: LhCascaderPanelItem): boolean => {
      if (item.isDisabled) return false

      const currentPath = expandedValues[panelIndex] || []

      const nodeFound = findNode(resolvedOptions, item.value)
      const node: LhCascaderNode = nodeFound?.node ?? { value: '', label: '' }
      const leaf = isLeafNode(node)

      if (item.hasChildren && !leaf && !item.isExpanded && !checkStrictly) {
        // 展开显示子级（替换该列的展开路径，收起更深的列）
        expandAt(panelIndex, [...currentPath, item.value])
        return false
      }
      // checkStrictly 下任意节点可选中；普通模式下已展开的父节点再点即选中
      return selectNode([...currentPath, item.value])
    },
    [expandedValues, resolvedOptions, checkStrictly, expandAt, selectNode],
  )

  /** 悬停展开（cascading 模式）：替换该列展开路径，收起更深的列 */
  const onItemHover = useCallback(
    (panelIndex: number, item: LhCascaderPanelItem) => {
      if (!cascading) return
      const currentPath = expandedValues[panelIndex] || []
      expandAt(panelIndex, [...currentPath, item.value])
    },
    [cascading, expandedValues, expandAt],
  )

  const selectSearchResult = useCallback(
    (result: LhCascaderSearchResult) => {
      const values = result.path
      if (multiple) {
        const exists = multiSelected.some((v) => v.join(',') === values.join(','))
        if (!exists) {
          const next = [...multiSelected, values]
          const lastValues = next.map((v) => v[v.length - 1])
          setInternalValue(lastValues)
          onChange?.(lastValues, null)
        }
      } else {
        const emitted = emitPath ? values : [values[values.length - 1]]
        setInternalValue(emitted)
        onChange?.(emitted, result.nodes)
      }
      setFilterKeyword('')
      setInputValue('')
      setIsOpen(false)
    },
    [multiple, multiSelected, emitPath, setInternalValue, onChange],
  )

  /** 第 panelIndex 列中处于展开链上的项（active 态判定） */
  const isPanelActive = useCallback(
    (panelIndex: number, itemValue: string | number): boolean => {
      const nextPath = expandedValues[panelIndex + 1] || []
      return nextPath.length > 0 && nextPath[nextPath.length - 1] === itemValue
    },
    [expandedValues],
  )

  /** 传入路径是否为当前选中路径 */
  const isSelected = useCallback(
    (pathValues: (string | number)[]): boolean => {
      if (multiple) {
        return multiSelected.some((v) => v.join(',') === pathValues.join(','))
      }
      if (!valueList.length) return false
      // emitPath=false 时绑定的是末级值，还原成完整路径再比较
      const current = emitPath
        ? valueList
        : (expandLastValue(resolvedOptions, valueList[0]) ?? valueList)
      return JSON.stringify(current) === JSON.stringify(pathValues)
    },
    [multiple, multiSelected, valueList, emitPath, resolvedOptions],
  )

  // Computed panels：与 plus 的 panels computed 逐步对应
  const panels = useMemo<LhCascaderPanel[]>(() => {
    const result: LhCascaderPanel[] = []
    let currentNodes: LhCascaderNode[] = resolvedOptions

    for (let i = 0; i < expandedValues.length && currentNodes.length; i++) {
      const items = getPanelItems(currentNodes, new Set(expandedValues[i + 1] || []))
      result.push({ title: '', items })

      // expandedValues[i + 1] 是第 i 列中被展开节点的完整值路径，
      // 其末位节点即第 i + 1 列的数据源
      const nextPath = expandedValues[i + 1] || []
      if (nextPath.length) {
        const node = findNode(currentNodes, nextPath[nextPath.length - 1])
        currentNodes = node ? getChildren(node.node) : []
      } else {
        break
      }
    }

    return result
  }, [resolvedOptions, expandedValues])

  const searchResults = useMemo(
    () => (filterKeyword ? searchNodes(resolvedOptions, filterKeyword) : []),
    [resolvedOptions, filterKeyword],
  )

  // —— roving tabindex ——

  const resolveColumnFocus = useCallback(
    (panelIndex: number): number => {
      const items = panels[panelIndex]?.items ?? []
      const explicit = columnFocusIndex[panelIndex]
      if (explicit !== undefined && explicit >= 0 && explicit < items.length) return explicit
      const expandedIdx = items.findIndex((it) => isPanelActive(panelIndex, it.value))
      return expandedIdx >= 0 ? expandedIdx : 0
    },
    [panels, columnFocusIndex, isPanelActive],
  )

  const itemTabIndex = useCallback(
    (panelIndex: number, index: number): number =>
      index === resolveColumnFocus(panelIndex) ? 0 : -1,
    [resolveColumnFocus],
  )

  /** 把焦点移到指定列的可 Tab 项（无函数 ref，靠类名查询 DOM） */
  const focusColumnItem = useCallback((panelIndex: number): void => {
    // React 无 nextTick：roving tabindex 已随状态写入 DOM，焦点查询排到
    // 渲染 commit 之后的宏任务（与 plus 的 nextTick 等价）
    setTimeout(() => {
      const columns = panelRef.current?.querySelectorAll<HTMLElement>(
        '.lh-cascader-panel__column',
      )
      columns?.[panelIndex]
        ?.querySelector<HTMLElement>('.lh-cascader-panel__item[tabindex="0"]')
        ?.focus()
    }, 0)
  }, [])

  /**
   * 列项键盘导航（listbox 模式），对齐 plus 的 onItemKeydown：
   * - 上下方向键在列内移动（跳过禁用项，不循环）
   * - 左右方向键跨列：右键展开 / 进入下一列，左键回上一列
   * - Enter / Space 等价点击；Escape 关闭并把焦点还给输入框
   */
  const onItemKeydown = useCallback(
    (event: KeyboardEvent<HTMLElement>, panelIndex: number, index: number): void => {
      if (disabled) return
      if (isEscapeKey(event)) {
        event.preventDefault()
        closeAndReturnFocus()
        return
      }
      if (isActivationKey(event)) {
        event.preventDefault()
        const item = panels[panelIndex]?.items[index]
        if (!item) return
        const closed = onItemClick(panelIndex, item)
        // 选中叶节点会关闭面板（单选）：焦点还给触发器（suppressOpenOnFocus 防重开）。
        // React 状态异步更新，读返回值而非 isOpenRef（Vue ref 同步可见，这里不等价）
        if (closed) {
          closeAndReturnFocus()
          return
        }
        // 展开新列时焦点落到进入侧
        focusColumnItem(panelIndex + 1 < panels.length ? panelIndex + 1 : panelIndex)
        return
      }
      if (!isArrowKey(event)) return
      event.preventDefault()

      if (event.key === LH_KEYS.ArrowRight) {
        const item = panels[panelIndex]?.items[index]
        // 有子节点且未展开：右键先展开（等价首次点击）
        if (item?.hasChildren && !item.isExpanded && !checkStrictly) {
          onItemClick(panelIndex, item)
          focusColumnItem(panelIndex + 1)
          return
        }
        // 已展开或 checkStrictly 下无子：尝试进入下一列
        if (panelIndex + 1 < panels.length) focusColumnItem(panelIndex + 1)
        return
      }
      if (event.key === LH_KEYS.ArrowLeft) {
        if (panelIndex > 0) focusColumnItem(panelIndex - 1)
        return
      }

      // 上下方向键：列内移动
      const items = panels[panelIndex]?.items ?? []
      const next = getNextListIndex(items, index, event.key === LH_KEYS.ArrowDown ? 1 : -1, {
        loop: false,
        isDisabled: (it) => !!it.isDisabled,
      })
      if (next !== index) {
        setColumnFocusIndex((prev) => ({ ...prev, [panelIndex]: next }))
        focusColumnItem(panelIndex)
      }
    },
    [disabled, panels, checkStrictly, onItemClick, closeAndReturnFocus, focusColumnItem],
  )

  /**
   * 触发器（combobox）键盘，对齐 plus 的 onTriggerKeydown：
   * Backspace 多选回退、ArrowDown/ArrowUp 进入面板、Escape 关闭
   */
  const onTriggerKeydown = useCallback(
    (event: KeyboardEvent<HTMLElement>): void => {
      if (disabled || readonly) return
      if (event.key === LH_KEYS.Backspace) {
        handleBackspace()
        return
      }
      if (isEscapeKey(event)) {
        if (isOpenRef.current) {
          event.preventDefault()
          closeAndReturnFocus()
        }
        return
      }
      if (!isArrowKey(event)) return
      event.preventDefault()
      // 过滤态无级联列，不抢焦
      if (filterable && filterKeyword) return
      if (!isOpenRef.current) open()
      const dir = event.key === LH_KEYS.ArrowDown || event.key === LH_KEYS.ArrowRight ? 1 : -1
      const panelIndex = dir > 0 ? 0 : panels.length - 1
      if (panels[panelIndex]) focusColumnItem(panelIndex)
    },
    [
      disabled,
      readonly,
      handleBackspace,
      closeAndReturnFocus,
      filterable,
      filterKeyword,
      open,
      panels,
      focusColumnItem,
    ],
  )

  // —— 展示派生 ——

  /** 按值解析节点路径；emitPath=false 时绑定的是末级值，从叶值还原完整路径 */
  const resolvePathNodes = useCallback(
    (values: (string | number)[]): LhCascaderNode[] | null => {
      const direct = findPathByValues(resolvedOptions, values)
      if (direct) return direct.nodes
      if (values.length === 1) {
        const expanded = expandLastValue(resolvedOptions, values[0])
        if (expanded) return findPathByValues(resolvedOptions, expanded)?.nodes ?? null
      }
      return null
    },
    [resolvedOptions],
  )

  const displayValue = useMemo(() => {
    // 过滤模式下使用用户输入
    if (filterKeyword) return inputValue
    // 多选不显示在输入框（用标签显示）
    if (multiple) return ''
    // 单选显示选中路径的标签
    if (valueList.length) {
      const nodes = resolvePathNodes(valueList)
      if (nodes) {
        return showAllLevels
          ? nodes.map((n) => n.label).join(separator)
          : nodes[nodes.length - 1].label
      }
    }
    return ''
  }, [filterKeyword, inputValue, multiple, valueList, resolvePathNodes, showAllLevels, separator])

  const displayPlaceholder = placeholder || t('cascader.placeholder', '请选择')

  const showClear =
    clearable &&
    !disabled &&
    !readonly &&
    ((multiple && multiSelected.length > 0) || (!multiple && valueList.length > 0))

  const showTags = multiple && multiSelected.length > 0

  const visibleTags = useMemo(() => {
    const tags = multiSelected.map((path) => {
      const result = findPathByValues(resolvedOptions, path)
      return result?.nodes.map((n) => n.label).join(separator) || String(path[path.length - 1])
    })
    if (collapseTags) return tags.slice(0, 1)
    return tags
  }, [multiSelected, resolvedOptions, separator, collapseTags])

  /** 各列 listbox 的 aria-label（第 N 级，走 locale 插值） */
  const columnLabel = useCallback(
    (panelIndex: number) => t('cascader.columnLabel', { n: panelIndex + 1 }),
    [t],
  )

  const triggerAria = useMemo(
    () => getCascaderTriggerAria(isOpen, panelId),
    [isOpen, panelId],
  )

  return {
    options: resolvedOptions,
    isOpen,
    panelId,
    filterKeyword,
    valueList,
    multiSelected,
    panels,
    separator,
    searchResults,
    disabled,
    readonly,
    ariaLabel,
    inputRef,
    panelRef,
    inputValue,
    displayValue,
    displayPlaceholder,
    showClear,
    showTags,
    visibleTags,
    columnLabel,
    triggerAria,
    ariaInvalid: formItem.errorMessage ? true : undefined,
    isSelected,
    isPanelActive,
    itemTabIndex,
    getColumnAria: (level: number) => getCascaderColumnAria(undefined, level),
    getItemAria: (item: { selected: boolean; expanded: boolean; disabled: boolean; hasChildren: boolean }) =>
      getCascaderItemAria(item),
    open,
    close,
    toggle,
    clear,
    handleClick,
    handleFocus,
    handleClear,
    onInput,
    onItemClick,
    onItemHover,
    onItemKeydown,
    onTriggerKeydown,
    selectSearchResult,
  }
}
