import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhTreeNode } from '@lh-ui/share/core/tree'

/**
 * Tree Props（与 lh-ui-plus 的 LhTreeProps 同名同义）
 *
 * plus 的三个 `update:expandedKeys / update:selectedKeys / update:checkedKeys`
 * 受控 v-model 分别映射为 React 惯例的受控 prop + default 值 + 变化回调三件套：
 * `expandedKeys` / `defaultExpandedKeys` / `onExpandedKeysChange`、
 * `selectedKeys` / `defaultSelectedKeys` / `onSelectedKeysChange`、
 * `checkedKeys` / `defaultCheckedKeys` / `onCheckedKeysChange`。
 * 传受控键组即受控，只传 default 键组走非受控内部态。
 *
 * plus 的 `#node` / `#empty` 作用域插槽合并为 `renderNode` / `renderEmpty` 渲染函数
 * （与 Calendar 的 renderHeader / renderCell 同惯例）。
 */
export interface LhTreeProps {
  /** 树数据 */
  data: LhTreeNode[]
  /** 显示勾选框 */
  showCheckbox?: boolean
  /** 多选（点击节点切换选中而非替换） */
  multiple?: boolean
  /** 点击非叶子节点时展开/收起（默认开启，与 plus 显式缺省一致） */
  expandOnClickNode?: boolean
  /** 默认展开的键（非受控） */
  defaultExpandedKeys?: string[]
  /** 受控展开的键（对应 plus 的 v-model:expanded-keys） */
  expandedKeys?: string[]
  /** 默认选中的键（非受控） */
  defaultSelectedKeys?: string[]
  /** 受控选中的键（对应 plus 的 v-model:selected-keys） */
  selectedKeys?: string[]
  /** 默认勾选的键（非受控） */
  defaultCheckedKeys?: string[]
  /** 受控勾选的键（对应 plus 的 v-model:checked-keys） */
  checkedKeys?: string[]
  /** 父子勾选不联动（勾选只作用于节点自身，无级联与半选） */
  checkStrictly?: boolean
  /** 懒加载模式：展开未加载的非叶子节点时调用 load */
  lazy?: boolean
  /** 懒加载回调：resolve 提交子节点并展开，reject（或抛错）取消 */
  load?: (
    node: LhTreeNode,
    resolve: (children: LhTreeNode[]) => void,
    reject: (reason?: unknown) => void,
  ) => void
  /** 整体禁用 */
  disabled?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /**
   * 自定义节点渲染（对应 plus 的 #node 作用域插槽）。
   * 返回 null 时回退默认标签渲染。
   */
  renderNode?: (scope: {
    node: LhTreeNode
    level: number
    expanded: boolean
    selected: boolean
  }) => ReactNode
  /** 自定义空数据渲染（对应 plus 的 #empty 插槽） */
  renderEmpty?: () => ReactNode
  /** 展开键组变化时触发（对应 plus 的 update:expandedKeys） */
  onExpandedKeysChange?: (keys: string[]) => void
  /** 选中键组变化时触发（对应 plus 的 update:selectedKeys） */
  onSelectedKeysChange?: (keys: string[]) => void
  /** 勾选键组变化时触发（对应 plus 的 update:checkedKeys） */
  onCheckedKeysChange?: (keys: string[]) => void
  /** 节点被点击选中 / 切换选中后触发（对应 plus 的 select 事件） */
  onSelect?: (key: string, node: LhTreeNode) => void
  /** 勾选变化后触发（对应 plus 的 check 事件） */
  onCheck?: (keys: string[], node: LhTreeNode) => void
  /** 节点展开 / 收起后触发（对应 plus 的 expand 事件） */
  onExpand?: (key: string, expanded: boolean) => void
  /** 懒加载子节点返回后触发（对应 plus 的 nodeLoad 事件） */
  onNodeLoad?: (node: LhTreeNode, children: LhTreeNode[]) => void
}

export type { LhTreeNode, LhTreeCheckState, LhFlatTreeNode } from '@lh-ui/share/core/tree'
