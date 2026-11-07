/**
 * Descriptions 胶水层：share/core/descriptions 纯函数组合
 *
 * 对应 plus 的 packages/components/descriptions/src/index.vue 的 <script setup> 部分：
 * - 条目收集：plus 的 items 数组 prop 在 React 特化为 LhDescriptionsItem 子组件，
 *   经 React.Children 收集（toArray 拍平 Fragment、丢弃条件渲染的空值）
 * - 分行归一化走 buildDescriptionRows（span 缺省 1 / 非法按 1 / 超剩余列宽钳制 /
 *   满行换行 / 末行 filler 补位），与 plus 完全同源
 * - 类名走 getDescriptionsClassNames（lh-descriptions，border 追加 --border 修饰）
 * - labelBasis / contentBasis 与 plus 的两个布局函数一一对应
 */
import { Children, Fragment, isValidElement, useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import { buildDescriptionRows, getDescriptionsClassNames } from '@lh-ui/share/core/descriptions'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { LhDescriptionsItem } from './DescriptionsItem'
import type {
  LhDescriptionsCell,
  LhDescriptionsItemProps,
  LhDescriptionsProps,
  LhDescriptionsRow,
} from './types'

/**
 * 收集子级中的 LhDescriptionsItem 描述符
 *
 * Children.forEach 只遍历直接子级：Fragment 包裹的条目须递归展开；
 * 条件渲染的 null / false / undefined 会被 forEach 语义自动跳过。
 * 非 LhDescriptionsItem 的子元素静默忽略（行布局必须整行计算，
 * 不支持的子级无法参与跨列归一化）。
 */
function collectItemCells(children: ReactNode): LhDescriptionsCell[] {
  const cells: LhDescriptionsCell[] = []
  const walk = (nodes: ReactNode) => {
    Children.forEach(nodes, (child) => {
      if (!isValidElement(child)) return
      if (child.type === Fragment) {
        walk(child.props.children)
        return
      }
      if (child.type !== LhDescriptionsItem) return
      const { label, span, children: content } = child.props as LhDescriptionsItemProps
      cells.push({ label, content, span })
    })
  }
  walk(children)
  return cells
}

export function useLhDescriptions(props: LhDescriptionsProps) {
  const { children, column = 3, border = false } = props

  /** 条目描述符（渲染顺序即声明顺序，与 plus 的 items 数组一致） */
  const cells = useMemo(() => collectItemCells(children), [children])

  /**
   * 分行归一化：core 只消费 span 做布局计算，cells 里的 item 原样带回；
   * 返回类型还原为 React 描述符形态（content 为渲染层职责，core 类型不感知）。
   */
  const rows = useMemo(
    () => buildDescriptionRows(cells, column) as LhDescriptionsRow[],
    [cells, column],
  )

  /** 根元素类名（lh-descriptions，border 时追加 --border） */
  const descriptionsClasses = useMemo(
    () => getDescriptionsClassNames({ column, border }),
    [column, border],
  )

  /** sx 快速布局属性：转内联样式作用于根元素 */
  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** label 占单元格宽度的百分比（与 plus 的 labelBasis 一致） */
  const labelBasis = useCallback(() => 100 / (column * 2), [column])

  /** 内容区占行宽的百分比（span 跨列减去自身 label 份额，与 plus 一致） */
  const contentBasis = useCallback((span: number) => (span * 100) / column - 100 / (column * 2), [
    column,
  ])

  return {
    rows,
    descriptionsClasses,
    sxStyle,
    labelBasis,
    contentBasis,
  }
}
