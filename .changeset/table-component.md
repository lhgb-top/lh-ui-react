---
'@lh-ui/react': minor
---

# 新增 Table 表格组件

对齐 lh-ui-plus 的 `LhTable`，消费 `@lh-ui/share` 的 `core/table` 纯函数
（列归一化 / 排序 / 筛选 / 虚拟滚动区间全部与 plus 同源）：

- Props 与 plus 同名同义：`data` / `columns` / `height` / `maxHeight` / `rowHeight` /
  `stripe` / `border` / `size` / `rowKey` / `defaultSortProp` / `defaultSortOrder` /
  `sorter` / `resizable` / `defaultFilteredValues` / `filteredValues` / `sx`
- plus 的具名插槽在 React 合并：`<column.slot>` 作用域插槽 → 列配置的
  `render(row, value, index)` 渲染函数；`#empty` 具名插槽 → `empty` prop；
  `update:filteredValues`（v-model）→ `onFilteredValuesChange` 回调（受控 /
  非受控双模式）；事件按本仓约定加 `on` 前缀（onSortChange / onRowClick /
  onFilterChange / onColumnResize）
- 能力全覆盖：排序（asc → desc → 取消循环，`aria-sort` 同步）、固定列
  （CSS sticky + 投影）、斑马纹、边框、尺寸、多级表头（children 嵌套 + colspan /
  rowspan 补齐）、列筛选（飞出面板 + 多选 / 单选 + 受控）、列宽拖拽（鼠标 +
  键盘 ←/→ ±10px，下限 40px）、虚拟滚动（height 即启用，`computeRange` 共享内核）
- DOM 语义升级为原生 `table / thead / tbody / th / td`（plus 为 div + role）：
  列头 `th` + `aria-sort` + `scope`，组列头 `colspan` / `rowspan`；类名 BEM 与 plus
  一致，样式仍取自 `@lh-ui/share/styles/table` 唯一源；虚拟滚动的 phantom/window
  div 结构等价改写为上下 spacer 行（语义 tbody 不允许 div 子级），行内
  `display` 归一化已注释说明
- 随附 docs demo（含与 `LhPagination` 的分页联动示例）+ 九语言 demo 文案、
  九份组件文档（根中文 + 八语种译本）、侧边栏「反馈组件」分组（plus 归属照搬）
  与组件单测
