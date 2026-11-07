/**
 * Tree 胶水层：share/core/tree 纯函数组合
 *
 * 对应 plus 的 packages/components/tree/src/index.vue 的 <script setup> 部分：
 * - 拍平（flattenTree）、勾选联动（toggleCheckKeys）、半选（getNodeCheckState）、
 *   懒加载合并（mergeLoadedChildren / isNodeLoadable）全部复用 core 纯函数
 * - 受控 / 非受控经 useControlled 桥接（plus 的受控判据一致：传键组即受控）
 * - 键盘导航走 moveTreeFocus（APG tree pattern），DOM focus 由本层负责
 *
 * 与 plus 的差异（React 特化）：三个 v-model 拆为受控 prop + default 值 +
 * onXxxChange 回调三件套；#node / #empty 插槽变为 renderNode / renderEmpty。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import {
  findTreeNode,
  flattenTree,
  getNodeCheckState,
  getTreeClassNames,
  getTreeNodeClassNames,
  isNodeLoadable,
  mergeLoadedChildren,
  moveTreeFocus,
  toggleCheckKeys,
} from '@lh-ui/share/core/tree'
import type { LhFlatTreeNode, LhTreeNode } from '@lh-ui/share/core/tree'
import { LH_KEYS, sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import type { LhTreeProps } from './types'

/** 扁平节点 + 勾选态 + 展开选中标记（渲染用，对应 plus 的 flatNodes computed） */
export interface LhTreeFlatItem extends LhFlatTreeNode {
  checkState: 'checked' | 'indeterminate' | 'unchecked'
  /** 是否处于展开态（aria-expanded 与箭头方向共用） */
  expanded: boolean
  /** 是否处于选中态（aria-selected 与 --selected 修饰符共用） */
  selected: boolean
  /** 是否懒加载中（箭头旋转态） */
  loading: boolean
}

export function useLhTree(props: LhTreeProps) {
  const {
    showCheckbox = false,
    multiple = false,
    // plus 对「默认启用」语义显式声明缺省值，React 侧同参
    expandOnClickNode = true,
    checkStrictly = false,
    lazy = false,
    disabled = false,
    onExpandedKeysChange,
    onSelectedKeysChange,
    onCheckedKeysChange,
    onSelect,
    onCheck,
    onExpand,
    onNodeLoad,
    load,
  } = props

  const { t } = useLhLocale()

  /** 展开态（受控 / 内部双模） */
  const [expandedKeys, setExpandedKeys] = useControlled<string[]>({
    value: props.expandedKeys,
    defaultValue: props.defaultExpandedKeys ?? [],
    onChange: onExpandedKeysChange,
  })

  /** 选中态 */
  const [selectedKeys, setSelectedKeys] = useControlled<string[]>({
    value: props.selectedKeys,
    defaultValue: props.defaultSelectedKeys ?? [],
    onChange: onSelectedKeysChange,
  })

  /** 勾选态 */
  const [checkedKeys, setCheckedKeys] = useControlled<string[]>({
    value: props.checkedKeys,
    defaultValue: props.defaultCheckedKeys ?? [],
    onChange: onCheckedKeysChange,
  })

  /** ============ 懒加载 ============ */
  const [loadedMap, setLoadedMap] = useState<Record<string, LhTreeNode[]>>({})
  const [loadingKeys, setLoadingKeys] = useState<string[]>([])

  const mergedData = useMemo(
    () => mergeLoadedChildren(props.data, loadedMap),
    [props.data, loadedMap],
  )

  /** 懒加载模式下展示树需要把已加载节点视为非叶子（子树已挂载则自然展开） */
  const flatNodes = useMemo<LhTreeFlatItem[]>(
    () =>
      flattenTree(mergedData, expandedKeys).map((item) => ({
        ...item,
        checkState: getNodeCheckState(item.node, checkedKeys, checkStrictly),
        expanded: expandedKeys.includes(item.key),
        selected: selectedKeys.includes(item.key),
        loading: loadingKeys.includes(item.key),
      })),
    [mergedData, expandedKeys, selectedKeys, checkedKeys, checkStrictly, loadingKeys],
  )

  const [focusedKey, setFocusedKey] = useState<string | null>(null)

  /** 键盘焦点查询限定在组件根内：同页多棵树（key 相同很常见）时不会落到别的实例 */
  const treeRef = useRef<HTMLDivElement | null>(null)

  /** 最新展开键组镜像：懒加载 resolve 是异步回调，闭包里的 expandedKeys 已过期 */
  const expandedKeysRef = useRef(expandedKeys)
  expandedKeysRef.current = expandedKeys

  /** roving tabindex：焦点键有效且未禁用时为焦点键，否则回首个可用项 */
  const tabbableKey = useMemo(() => {
    if (
      focusedKey &&
      flatNodes.some((item) => item.key === focusedKey && !item.node.disabled)
    ) {
      return focusedKey
    }
    const first = flatNodes.find((item) => !item.node.disabled)
    return first?.key ?? null
  }, [focusedKey, flatNodes])

  /**
   * 发起懒加载：置 loading → 调 load 回调；resolve 写入 loadedMap 并展开，
   * reject / 同步异常取消 loading 且不展开。
   * resolve 里读 expandedKeysRef 取最新展开键组（异步回调期间组件可能已重渲染）。
   */
  const requestLoad = useCallback(
    (node: LhTreeNode) => {
      if (!load || loadingKeys.includes(node.key)) return
      setLoadingKeys((prev) => (prev.includes(node.key) ? prev : [...prev, node.key]))
      const settle = (): void => {
        setLoadingKeys((prev) => prev.filter((k) => k !== node.key))
      }
      const resolve = (children: LhTreeNode[]): void => {
        settle()
        setLoadedMap((prev) => ({ ...prev, [node.key]: children }))
        if (!expandedKeysRef.current.includes(node.key)) {
          const next = [...expandedKeysRef.current, node.key]
          setExpandedKeys(next)
          onExpand?.(node.key, true)
        }
        onNodeLoad?.(node, children)
      }
      const reject = (): void => settle()
      try {
        load(node, resolve, reject)
      } catch {
        settle()
      }
    },
    [load, loadingKeys, setExpandedKeys, onExpand, onNodeLoad],
  )

  const toggleExpand = useCallback(
    (key: string) => {
      if (disabled) return
      // 懒加载：未加载的可加载节点先请求，加载成功后在 resolve 里展开
      const target = findTreeNode(mergedData, key)
      if (target && isNodeLoadable(target, lazy, Object.keys(loadedMap))) {
        requestLoad(target)
        return
      }
      const next = expandedKeys.includes(key)
        ? expandedKeys.filter((k) => k !== key)
        : [...expandedKeys, key]
      setExpandedKeys(next)
      onExpand?.(key, next.includes(key))
    },
    [disabled, mergedData, lazy, loadedMap, expandedKeys, setExpandedKeys, onExpand, requestLoad],
  )

  const toggleSelect = useCallback(
    (key: string, node: LhTreeNode) => {
      if (disabled || node.disabled) return
      const next = multiple
        ? selectedKeys.includes(key)
          ? selectedKeys.filter((k) => k !== key)
          : [...selectedKeys, key]
        : [key]
      setSelectedKeys(next)
      onSelect?.(key, node)
    },
    [disabled, multiple, selectedKeys, setSelectedKeys, onSelect],
  )

  const toggleCheck = useCallback(
    (key: string) => {
      if (disabled) return
      const next = toggleCheckKeys(mergedData, checkedKeys, key, { checkStrictly })
      setCheckedKeys(next)
      const node = flatNodes.find((item) => item.key === key)?.node
      if (node) onCheck?.(next, node)
    },
    [disabled, mergedData, checkedKeys, checkStrictly, setCheckedKeys, flatNodes, onCheck],
  )

  const handleNodeClick = useCallback(
    (item: LhTreeFlatItem) => {
      if (disabled || item.node.disabled) return
      setFocusedKey(item.key)
      if (!item.isLeaf && expandOnClickNode) {
        toggleExpand(item.key)
      }
      toggleSelect(item.key, item.node)
    },
    [disabled, expandOnClickNode, toggleExpand, toggleSelect],
  )

  /** 把 DOM 焦点移到指定键的节点（key 为 null 时忽略，如列表为空 / 全禁用） */
  const focusNode = useCallback((key: string | null): void => {
    if (!key) return
    setFocusedKey(key)
    const el = treeRef.current?.querySelector<HTMLElement>(`[data-tree-key="${key}"]`)
    el?.focus()
  }, [])

  const handleKeydown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>): void => {
      if (disabled) return
      const visible = flatNodes
      const current = focusedKey ?? tabbableKey

      const actions: Record<string, () => void> = {
        [LH_KEYS.ArrowDown]: () => focusNode(moveTreeFocus(visible, current, 1)),
        [LH_KEYS.ArrowUp]: () => focusNode(moveTreeFocus(visible, current, -1)),
        [LH_KEYS.Home]: () =>
          focusNode(visible.find((item) => !item.node.disabled)?.key ?? null),
        [LH_KEYS.End]: () =>
          focusNode([...visible].reverse().find((item) => !item.node.disabled)?.key ?? null),
        [LH_KEYS.ArrowRight]: () => {
          const item = visible.find((node) => node.key === current)
          if (!item) return
          if (!item.isLeaf && !item.expanded) toggleExpand(item.key)
          else if (!item.isLeaf) focusNode(moveTreeFocus(visible, current, 1))
        },
        [LH_KEYS.ArrowLeft]: () => {
          const item = visible.find((node) => node.key === current)
          if (!item) return
          if (!item.isLeaf && item.expanded) toggleExpand(item.key)
          else if (item.parentKey) focusNode(item.parentKey)
        },
        [LH_KEYS.Enter]: () => {
          const item = visible.find((node) => node.key === current)
          if (item) handleNodeClick(item)
        },
        [LH_KEYS.Space]: () => {
          const item = visible.find((node) => node.key === current)
          if (!item) return
          if (showCheckbox) toggleCheck(item.key)
          else handleNodeClick(item)
        },
      }

      const action = actions[event.key]
      if (!action) return
      event.preventDefault()
      action()
    },
    [
      disabled,
      flatNodes,
      focusedKey,
      tabbableKey,
      showCheckbox,
      focusNode,
      toggleExpand,
      handleNodeClick,
      toggleCheck,
    ],
  )

  // 数据变化时清掉懒加载缓存与已不存在的焦点键（对齐 plus 的 data watch）
  useEffect(() => {
    setLoadedMap({})
    setLoadingKeys([])
  }, [props.data])

  useEffect(() => {
    if (focusedKey && !flatNodes.some((item) => item.key === focusedKey)) {
      setFocusedKey(null)
    }
  }, [flatNodes, focusedKey])

  const treeClasses = useMemo(() => getTreeClassNames({ showCheckbox }), [showCheckbox])

  const treeStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 单个节点的类名（BEM 修饰符与 plus 的 nodeClasses 一致） */
  const nodeClasses = useCallback(
    (item: LhTreeFlatItem): string[] => {
      const classes = getTreeNodeClassNames({
        expanded: item.expanded,
        selected: item.selected,
        disabled: !!item.node.disabled,
        leaf: item.isLeaf,
      })
      if (item.key === focusedKey) classes.push('lh-tree-node--focused')
      return classes
    },
    [focusedKey],
  )

  const emptyText = t('tree.empty', '暂无数据')

  return {
    treeRef,
    flatNodes,
    focusedKey,
    tabbableKey,
    treeClasses,
    treeStyle,
    nodeClasses,
    emptyText,
    toggleExpand,
    toggleCheck,
    handleNodeClick,
    handleKeydown,
  }
}
