import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type {
  LhTableAlign,
  LhTableColumn as LhTableCoreColumn,
  LhTableFilterOption,
  LhTableRow,
  LhTableSortOrder,
} from '@lh-ui/share/core/table'

/**
 * Table Props（与 lh-ui-plus 的 LhTableProps 同名同义）
 *
 * plus 的具名插槽在 React 合并为 prop / 渲染函数形态：
 * - `#empty` 具名插槽 → `empty` prop（ReactNode）
 * - `<column.slot>` 作用域插槽 → `LhTableColumn.render` 渲染函数
 * - `update:filteredValues`（v-model）→ `onFilteredValuesChange` 回调
 * - 其余事件按本仓约定加 `on` 前缀：sortChange / rowClick / filterChange / columnResize
 */
export interface LhTableProps {
  /** 行数据 */
  data: LhTableRow[]
  /** 列配置 */
  columns: LhTableColumn[]
  /** 表体高度（设置后启用虚拟滚动；数字为 px） */
  height?: number | string
  /** 非虚拟模式下的最大高度 */
  maxHeight?: number | string
  /** 虚拟滚动行高（需与实际行高一致） */
  rowHeight?: number
  /** 斑马纹 */
  stripe?: boolean
  /** 单元格边框 */
  border?: boolean
  /** 尺寸 */
  size?: 'small' | 'default' | 'large'
  /** 行键字段名 */
  rowKey?: string
  /** 默认排序列 */
  defaultSortProp?: string
  /** 默认排序方向 */
  defaultSortOrder?: LhTableSortOrder
  /** 自定义排序函数 */
  sorter?: (a: LhTableRow, b: LhTableRow) => number
  /** 开启列宽拖拽（仍需列级 resizable 配合，且列须为数字 width） */
  resizable?: boolean
  /** 默认筛选状态（非受控，键为列 prop） */
  defaultFilteredValues?: Record<string, (string | number)[]>
  /** 受控筛选状态（键为列 prop） */
  filteredValues?: Record<string, (string | number)[]>
  /** 自定义空态（对齐 plus 的 #empty 插槽） */
  empty?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 排序变化时触发（换列从 asc 重新开始，同列循环 asc → desc → 取消） */
  onSortChange?: (payload: { prop: string; order: LhTableSortOrder | undefined }) => void
  /** 点击某一行时触发（Enter / Space 键盘激活同样触发） */
  onRowClick?: (row: LhTableRow, index: number) => void
  /** 筛选「确定」或「重置」提交后触发 */
  onFilterChange?: (payload: { prop: string; values: (string | number)[] }) => void
  /** 筛选状态变化时触发（对齐 plus 的 update:filteredValues） */
  onFilteredValuesChange?: (values: Record<string, (string | number)[]>) => void
  /** 列宽调整完成后触发（拖拽结束或键盘 ←/→） */
  onColumnResize?: (payload: { prop: string; width: number }) => void
}

/**
 * React 列配置：share core 的 LhTableColumn 之上叠加渲染层职责。
 *
 * plus 的 `slot: 'xxx'` + `#xxx` 作用域插槽（作用域参数 { row, column, index, value }）
 * 在 React 合并为 `render` 渲染函数；core 的 `slot` 字段保留但不消费
 * （React 无具名插槽机制，声明了 slot 而无 render 的列按普通值列渲染）。
 */
export interface LhTableColumn extends LhTableCoreColumn {
  /** 自定义单元格渲染（返回 ReactNode；缺省用 getCellValue 取格式化后的文本） */
  render?: (row: LhTableRow, value: any, index: number) => ReactNode
}

/** share core 的行 / 排序 / 对齐 / 筛选类型随组件一并导出，使用方无需直接引 core 路径 */
export type { LhTableRow, LhTableSortOrder, LhTableAlign, LhTableFilterOption }
