import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { LhTable } from '@/components/table'
import type { LhTableColumn, LhTableRow } from '@/components/table'

/** 测试数据（与文档示例同源） */
const rows: LhTableRow[] = [
  { id: 1, name: '苏晚', age: 28, role: '前端', city: '苏州' },
  { id: 2, name: '沈砚', age: 34, role: '架构', city: '杭州' },
  { id: 3, name: '陆离', age: 31, role: '设计', city: '北京' },
]

const cols: LhTableColumn[] = [
  { prop: 'name', label: '名称', width: 140 },
  { prop: 'role', label: '职责' },
  { prop: 'city', label: '城市', width: 120 },
]

function getBodyRows(container: HTMLElement) {
  return container.querySelectorAll('tbody.lh-table__body tr.lh-table__row')
}

function getBodyTexts(container: HTMLElement) {
  return Array.from(getBodyRows(container)).map(
    (row) => row.querySelector('td.lh-table__cell')?.textContent,
  )
}

describe('LhTable', () => {
  it('渲染语义 table/thead/tbody/th/td 结构与 BEM 类名', () => {
    const { container } = render(<LhTable data={rows} columns={cols} />)
    const table = container.querySelector('table.lh-table')!
    expect(table).not.toBeNull()
    expect(table.querySelector('thead.lh-table__header')).not.toBeNull()
    expect(table.querySelector('tbody.lh-table__body')).not.toBeNull()
    // 表头 th 与表体 td 均带 lh-table__cell
    const ths = table.querySelectorAll('th.lh-table__cell')
    expect(ths).toHaveLength(3)
    expect(table.querySelectorAll('td.lh-table__cell')).toHaveLength(rows.length * 3)
    expect(ths[0].textContent).toBe('名称')
    // aria 规模声明
    expect(table.getAttribute('aria-rowcount')).toBe('3')
    expect(table.getAttribute('aria-colcount')).toBe('3')
  })

  it('stripe / border / size 修饰类齐全', () => {
    const { container } = render(<LhTable data={rows} columns={cols} stripe border size="small" />)
    const table = container.querySelector('.lh-table')!
    expect(table.className).toContain('lh-table--stripe')
    expect(table.className).toContain('lh-table--border')
    expect(table.className).toContain('lh-table--small')
  })

  it('width 缺省列以 1fr 均分（网格模板由 getGridTemplate 生成）', () => {
    const { container } = render(<LhTable data={rows} columns={cols} />)
    const header = container.querySelector<HTMLElement>('.lh-table__header')!
    expect(header.style.gridTemplateColumns).toBe('140px minmax(0, 1fr) 120px')
  })

  it('formatter 与 render 的优先级：render > formatter > 原始值', () => {
    const { container } = render(
      <LhTable
        data={rows}
        columns={[
          { prop: 'name', label: '名称', formatter: (row) => `《${row.name}》` },
          { prop: 'role', label: '职责', render: (_row, value) => <b>{String(value)}!</b> },
          { prop: 'city', label: '城市' },
        ]}
      />,
    )
    const firstRow = getBodyRows(container)[0]
    expect(firstRow.querySelectorAll('td')[0].textContent).toBe('《苏晚》')
    expect(firstRow.querySelectorAll('td')[1].querySelector('b')).not.toBeNull()
    expect(firstRow.querySelectorAll('td')[2].textContent).toBe('苏州')
  })

  it('排序：同列循环 asc → desc → 取消，aria-sort 与行序随之变化', () => {
    const onSortChange = vi.fn()
    const columns: LhTableColumn[] = [
      { prop: 'name', label: '名称' },
      { prop: 'age', label: '年龄', sortable: true },
    ]
    const { container } = render(
      <LhTable data={rows} columns={columns} onSortChange={onSortChange} />,
    )
    // 第二列（age）才是可排序列
    const th = container.querySelectorAll('th')[1]!
    expect(th.getAttribute('aria-sort')).toBe('none')

    const trigger = th.querySelector('.lh-table__sort-trigger')!
    // asc：28 → 31 → 34
    fireEvent.click(trigger)
    expect(getBodyTexts(container)).toEqual(['苏晚', '陆离', '沈砚'])
    expect(th.getAttribute('aria-sort')).toBe('ascending')
    expect(onSortChange).toHaveBeenLastCalledWith({ prop: 'age', order: 'asc' })

    // desc
    fireEvent.click(trigger)
    expect(getBodyTexts(container)).toEqual(['沈砚', '陆离', '苏晚'])
    expect(th.getAttribute('aria-sort')).toBe('descending')

    // 取消排序，恢复原顺序
    fireEvent.click(trigger)
    expect(getBodyTexts(container)).toEqual(['苏晚', '沈砚', '陆离'])
    expect(th.getAttribute('aria-sort')).toBe('none')
    expect(onSortChange).toHaveBeenLastCalledWith({ prop: 'age', order: undefined })
  })

  it('defaultSortProp / defaultSortOrder 生效，sorter 优先于默认比较', () => {
    // sorter 是 Table 级契约（与 share core / plus 一致，无列级 sorter）
    const columns: LhTableColumn[] = [
      { prop: 'name', label: '名称' },
      { prop: 'age', label: '年龄', sortable: true },
    ]
    const { container } = render(
      <LhTable
        data={rows}
        columns={columns}
        defaultSortProp="age"
        defaultSortOrder="asc"
        sorter={(a, b) => b.age - a.age}
      />,
    )
    // sorter 反向比较，asc 方向乘 +1 → 34 → 31 → 28
    expect(getBodyTexts(container)).toEqual(['沈砚', '陆离', '苏晚'])
  })

  it('固定列输出 sticky 类名与偏移样式', () => {
    const columns: LhTableColumn[] = [
      { prop: 'name', label: '名称', width: 140, fixed: 'left' },
      { prop: 'role', label: '职责' },
      { prop: 'city', label: '城市', width: 120, fixed: 'right' },
    ]
    const { container } = render(<LhTable data={rows} columns={columns} />)
    const firstHeaderCell = container.querySelector<HTMLElement>('.lh-table__header th')!
    expect(firstHeaderCell.className).toContain('lh-table__cell--fixed-left')
    expect(firstHeaderCell.className).toContain('lh-table__cell--fixed-left-last')
    expect(firstHeaderCell.style.left).toBe('0px')
    const bodyFirstCell = getBodyRows(container)[0].querySelector<HTMLElement>('td')!
    expect(bodyFirstCell.className).toContain('lh-table__cell--fixed-left')
    expect(bodyFirstCell.style.left).toBe('0px')
  })

  it('多级表头：组列 colspan 与叶子列 rowspan 补齐，表体按叶子列渲染', () => {
    const columns: LhTableColumn[] = [
      { prop: 'name', label: '名称', width: 140 },
      {
        // 分组列也声明 prop（与 plus 多级表头先例一致；组列 prop 不参与渲染）
        prop: 'info',
        label: '项目信息',
        children: [
          { prop: 'role', label: '职责' },
          { prop: 'city', label: '城市', width: 120 },
        ],
      },
      { prop: 'age', label: '年龄', sortable: true },
    ]
    const { container } = render(<LhTable data={rows} columns={columns} />)
    const ths = container.querySelectorAll('th')
    expect(ths).toHaveLength(5)
    const groupTh = Array.from(ths).find((th) => th.textContent === '项目信息')!
    expect(groupTh.getAttribute('colspan')).toBe('2')
    expect(groupTh.getAttribute('scope')).toBe('colgroup')
    // 叶子列向下补齐到最大深度（2 层）
    const leafTh = Array.from(ths).find((th) => th.textContent === '名称')!
    expect(leafTh.getAttribute('rowspan')).toBe('2')
    // aria-colcount 按叶子列数：name + role + city + age = 4
    expect(container.querySelector('.lh-table')!.getAttribute('aria-colcount')).toBe('4')
  })

  it('空数据渲染空态行，empty 插槽可自定义', () => {
    const { container, rerender } = render(<LhTable data={[]} columns={cols} />)
    const emptyRow = container.querySelector('tr.lh-table__empty')!
    expect(emptyRow.textContent).toBe('暂无数据')
    expect(emptyRow.querySelector('td')!.getAttribute('colspan')).toBe('3')

    rerender(<LhTable data={[]} columns={cols} empty={<span>自定义空态</span>} />)
    expect(container.querySelector('tr.lh-table__empty')!.textContent).toBe('自定义空态')
  })

  it('rowClick：点击与 Enter / Space 键盘激活均触发', () => {
    const onRowClick = vi.fn()
    const { container } = render(<LhTable data={rows} columns={cols} onRowClick={onRowClick} />)
    const row = getBodyRows(container)[1] as HTMLElement
    fireEvent.click(row)
    expect(onRowClick).toHaveBeenCalledWith(rows[1], 1)
    fireEvent.keyDown(row, { key: 'Enter' })
    expect(onRowClick).toHaveBeenCalledTimes(2)
    fireEvent.keyDown(row, { key: ' ' })
    expect(onRowClick).toHaveBeenCalledTimes(3)
    expect(onRowClick).toHaveBeenLastCalledWith(rows[1], 1)
  })

  it('rowKey 指定行键，缺键行回退下标', () => {
    const noIdRows = [{ name: '无键行' }]
    const { container } = render(<LhTable data={noIdRows} columns={cols} rowKey="id" />)
    // id 缺失 → rowKeyOf 回退行下标 0
    expect(getBodyRows(container)[0].getAttribute('class')).toContain('lh-table__row')
  })

  it('虚拟滚动：height 设置后只渲染可视窗口行（含上下缓冲），spacer 占出总高', () => {
    const bigRows = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, name: `行 ${i + 1}` }))
    const columns: LhTableColumn[] = [{ prop: 'name', label: '名称' }]
    const { container } = render(
      <LhTable data={bigRows} columns={columns} height={240} rowHeight={48} />,
    )
    const table = container.querySelector('.lh-table')!
    expect(table.className).toContain('lh-table--virtual')
    // jsdom 视口高 0：渲染 0 可见行 + 上下各 3 行缓冲
    expect(getBodyRows(container)).toHaveLength(6)
    // 上 spacer 高 0 不渲染，下 spacer = (100 - 6) * 48
    const spacers = container.querySelectorAll('tbody tr[aria-hidden="true"]')
    expect(spacers).toHaveLength(1)
    expect(spacers[0].getAttribute('style')).toContain(`height: ${(100 - 6) * 48}px`)
  })

  it('虚拟滚动：滚动更新窗口（scrollTop 进入切片）', () => {
    const bigRows = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, name: `行 ${i + 1}` }))
    const columns: LhTableColumn[] = [{ prop: 'name', label: '名称' }]
    const { container } = render(
      <LhTable data={bigRows} columns={columns} height={240} rowHeight={48} />,
    )
    const body = container.querySelector<HTMLElement>('tbody.lh-table__body')!
    // 滚到第 10 行
    Object.defineProperty(body, 'scrollTop', { value: 10 * 48, configurable: true })
    fireEvent.scroll(body)
    // start = max(0, 10 - 3) = 7，首行即第 8 行
    expect(getBodyTexts(container)[0]).toBe('行 8')
  })

  it('筛选：打开面板 → 勾选 → 确定 → 行被过滤', () => {
    const onFilterChange = vi.fn()
    const columns: LhTableColumn[] = [
      { prop: 'name', label: '名称', width: 140 },
      {
        prop: 'role',
        label: '职责',
        filters: [
          { text: '架构', value: '架构' },
          { text: '前端', value: '前端' },
          { text: '设计', value: '设计' },
        ],
      },
    ]
    const { container } = render(
      <LhTable data={rows} columns={columns} onFilterChange={onFilterChange} />,
    )

    // 打开筛选面板（面板飞出到 body）
    fireEvent.click(container.querySelector('.lh-table__filter-trigger')!)
    const panel = document.body.querySelector('.lh-table__filter-panel')!
    expect(panel).not.toBeNull()
    expect(panel.getAttribute('role')).toBe('group')

    // 勾选「架构」并确定
    const option = Array.from(panel.querySelectorAll('.lh-table__filter-option')).find(
      (el) => el.textContent === '架构',
    )!
    fireEvent.click(option.querySelector('input')!)
    fireEvent.click(panel.querySelector('.lh-table__filter-btn--primary')!)
    expect(getBodyTexts(container)).toEqual(['沈砚'])
    expect(onFilterChange).toHaveBeenCalledWith({ prop: 'role', values: ['架构'] })
  })

  it('筛选：重置清空当前列筛选', () => {
    const columns: LhTableColumn[] = [
      {
        prop: 'role',
        label: '职责',
        filters: [
          { text: '架构', value: '架构' },
          { text: '前端', value: '前端' },
        ],
      },
    ]
    const { container } = render(
      <LhTable data={rows} columns={columns} defaultFilteredValues={{ role: ['架构'] }} />,
    )
    // 默认筛选生效：只剩「架构」（本用例仅一列，getBodyTexts 取即 role 值）
    expect(getBodyTexts(container)).toEqual(['架构'])

    // 打开面板点「重置」（非 primary 按钮）→ 恢复全量
    fireEvent.click(container.querySelector('.lh-table__filter-trigger')!)
    const panel = document.body.querySelector('.lh-table__filter-panel')!
    fireEvent.click(panel.querySelector('.lh-table__filter-btn')!)
    expect(getBodyTexts(container)).toEqual(['前端', '架构', '设计'])
  })

  it('受控筛选：filteredValues + onFilteredValuesChange 双向联动', () => {
    const onFilteredValuesChange = vi.fn()
    const columns: LhTableColumn[] = [
      {
        prop: 'role',
        label: '职责',
        filters: [
          { text: '架构', value: '架构' },
          { text: '前端', value: '前端' },
        ],
      },
    ]
    const { container } = render(
      <LhTable
        data={rows}
        columns={columns}
        filteredValues={{ role: ['架构'] }}
        onFilteredValuesChange={onFilteredValuesChange}
      />,
    )
    // 受控初值即过滤：只剩「架构」（本用例仅一列，getBodyTexts 取即 role 值）
    expect(getBodyTexts(container)).toEqual(['架构'])
    // 面板图标处于激活态
    expect(
      container.querySelector('.lh-table__filter-icon')!.className,
    ).toContain('lh-table__filter-icon--active')
    // 触发确定后回调收到当前草稿
    fireEvent.click(container.querySelector('.lh-table__filter-trigger')!)
    const panel = document.body.querySelector('.lh-table__filter-panel')!
    fireEvent.click(panel.querySelector('.lh-table__filter-btn--primary')!)
    expect(onFilteredValuesChange).toHaveBeenCalledWith({ role: ['架构'] })
  })

  it('列宽拖拽：mousedown → mousemove 更新网格模板，mouseup 触发 columnResize', () => {
    const onColumnResize = vi.fn()
    const columns: LhTableColumn[] = [
      { prop: 'name', label: '名称', width: 140, resizable: true },
      { prop: 'role', label: '职责' },
    ]
    const { container } = render(
      <LhTable data={rows} columns={columns} resizable onColumnResize={onColumnResize} />,
    )
    const handle = container.querySelector('.lh-table__resize-handle')!
    expect(handle.getAttribute('role')).toBe('separator')

    fireEvent.mouseDown(handle, { clientX: 0 })
    fireEvent.mouseMove(document, { clientX: 40 })
    const header = container.querySelector<HTMLElement>('.lh-table__header')!
    expect(header.style.gridTemplateColumns).toContain('180px')
    fireEvent.mouseUp(document)
    expect(onColumnResize).toHaveBeenCalledWith({ prop: 'name', width: 180 })
  })

  it('列宽手柄键盘 ←/→ 每次 ±10px 并触发 columnResize', () => {
    const onColumnResize = vi.fn()
    const columns: LhTableColumn[] = [
      { prop: 'name', label: '名称', width: 140, resizable: true },
      { prop: 'role', label: '职责' },
    ]
    const { container } = render(
      <LhTable data={rows} columns={columns} resizable onColumnResize={onColumnResize} />,
    )
    const handle = container.querySelector('.lh-table__resize-handle')!
    fireEvent.keyDown(handle, { key: 'ArrowRight' })
    expect(onColumnResize).toHaveBeenLastCalledWith({ prop: 'name', width: 150 })
    fireEvent.keyDown(handle, { key: 'ArrowLeft' })
    expect(onColumnResize).toHaveBeenLastCalledWith({ prop: 'name', width: 140 })
  })

  it('maxHeight 归一化无单位数字并落表体行内样式', () => {
    const { container } = render(<LhTable data={rows} columns={cols} maxHeight={200} />)
    const body = container.querySelector<HTMLElement>('tbody.lh-table__body')!
    expect(body.style.maxHeight).toBe('200px')
  })

  it('sx 落根元素行内样式', () => {
    const { container } = render(<LhTable data={rows} columns={cols} sx={{ m: '8px' }} />)
    expect(container.querySelector('.lh-table')).toHaveStyle({ margin: '8px' })
  })

  it('ref 转发到根 table 元素', () => {
    const ref = createRef<HTMLTableElement>()
    const { container } = render(<LhTable ref={ref} data={rows} columns={cols} />)
    expect(ref.current).toBe(container.querySelector('table.lh-table'))
  })
})
