import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LhDatePicker } from '../../src/components/date-picker'

/** zh-CN 语言包的星期短名（dayAriaLabel 的后缀，与 datepicker.weeks 一致） */
const WEEK_NAMES = ['日', '一', '二', '三', '四', '五', '六'] as const

/** 当前月 15 日的 gridcell 可达名（格式对齐 plus：`${y}年${m}月${d}日 ${week}`） */
function day15Label(): string {
  const now = new Date()
  const target = new Date(now.getFullYear(), now.getMonth(), 15)
  return `${target.getFullYear()}年${target.getMonth() + 1}月15日 ${WEEK_NAMES[target.getDay()]}`
}

/** 当前月的面板标题（`${y}年 ${m}月`，对齐 plus 模板） */
function monthTitle(offset = 0): string {
  const now = new Date()
  const anchor = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  return `${anchor.getFullYear()}年 ${anchor.getMonth() + 1}月`
}

async function openPanel() {
  fireEvent.click(screen.getByRole('combobox'))
  return screen.findByRole('dialog')
}

describe('LhDatePicker', () => {
  it('渲染 combobox 触发器，占位文案由 format 结合语言包推导', () => {
    render(<LhDatePicker />)
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveClass('lh-date-picker__input')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(screen.getByPlaceholderText('年-月-日')).toBeInTheDocument()
  })

  it('受控 Date 值按 format 展示，数组值按分隔符展示区间', () => {
    // 区间值由「值 + separator 子元素 + 值」拼接，RTL getByText 只匹配元素自身直接文本，
    // 故取 .lh-date-picker__value 用 textContent 整体断言（DOM 结构与 plus 对齐）
    const { container } = render(
      <div>
        <LhDatePicker value={new Date(2026, 0, 5)} />
        <LhDatePicker value={[new Date(2026, 0, 5), new Date(2026, 1, 8)]} />
      </div>,
    )
    const values = container.querySelectorAll('.lh-date-picker__value')
    expect(values).toHaveLength(2)
    expect(values[0].textContent).toBe('2026-01-05')
    expect(values[1].textContent).toBe('2026-01-05~2026-02-08')
  })

  it('点击触发器展开 dialog 面板并标记 aria-expanded', async () => {
    render(<LhDatePicker />)
    const panel = await openPanel()
    expect(panel).toHaveClass('lh-date-picker__panel')
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true')
    // 日历网格 + 表头 + 底部快捷操作
    expect(panel.querySelector('.lh-date-picker-panel__days')).not.toBeNull()
    expect(panel.querySelectorAll('.lh-date-picker-panel__weekday')).toHaveLength(7)
    expect(panel.querySelector('.lh-date-picker-panel__footer')).not.toBeNull()
  })

  it('日期格 aria 标记：今天 aria-current、选中值 aria-selected', async () => {
    // 用当前月 15 日作默认值，保证面板锚定的月份里同时含「选中日」与「今天」
    // （写死历史月份会让今天格落在面板之外，跨月后断言自动失效）
    const now = new Date()
    render(<LhDatePicker defaultValue={new Date(now.getFullYear(), now.getMonth(), 15)} />)
    // 有值时打开面板锚定到选中值所在月
    fireEvent.click(screen.getByRole('combobox'))
    await screen.findByRole('dialog')

    const cells = [...document.querySelectorAll('[role="gridcell"]')]
    const selected = cells.find((c) => c.getAttribute('aria-selected') === 'true')
    // 打开时 tempSelection 回填为当前值 → 2026-10-15 标记选中
    expect(selected).not.toBeUndefined()
    expect(selected?.textContent).toBe('15')
    const today = cells.find((c) => c.getAttribute('aria-current') === 'date')
    expect(today).not.toBeUndefined()
  })

  it('点选日期后确认：onChange 收到该日期并收起面板', async () => {
    const onChange = vi.fn()
    render(<LhDatePicker onChange={onChange} />)
    await openPanel()

    fireEvent.click(screen.getByRole('gridcell', { name: day15Label() }))
    expect(screen.getByRole('gridcell', { name: day15Label() })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    fireEvent.click(screen.getByRole('button', { name: '确定' }))

    const now = new Date()
    expect(onChange).toHaveBeenCalledWith(new Date(now.getFullYear(), now.getMonth(), 15))
    await waitFor(() =>
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false'),
    )
  })

  it('「今天」按钮跳到今天所在月份并暂选今天', async () => {
    const onChange = vi.fn()
    render(<LhDatePicker onChange={onChange} />)
    await openPanel()

    // 先翻到上个月，再点「今天」应跳回来
    fireEvent.click(screen.getByRole('button', { name: '上一月' }))
    expect(screen.getByText(monthTitle(-1))).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '今天' }))
    expect(screen.getByText(monthTitle())).toBeInTheDocument()

    const today = new Date()
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    // plus 的「今天」携带当前时刻，这里只按日期部分断言
    expect(onChange).toHaveBeenCalledOnce()
    const picked = onChange.mock.calls[0][0] as Date
    expect(picked.getFullYear()).toBe(today.getFullYear())
    expect(picked.getMonth()).toBe(today.getMonth())
    expect(picked.getDate()).toBe(today.getDate())
  })

  it('上下月按钮翻页更新标题，点标题下钻到月份网格', async () => {
    render(<LhDatePicker />)
    await openPanel()
    expect(screen.getByText(monthTitle())).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '下一月' }))
    expect(screen.getByText(monthTitle(1))).toBeInTheDocument()

    fireEvent.click(screen.getByText(monthTitle(1)))
    // 点标题下钻到月份网格（3 列 12 格）
    const monthGrid = document.querySelector('.lh-date-picker-panel__month-grid')
    expect(monthGrid).not.toBeNull()
    expect(monthGrid?.querySelectorAll('[role="gridcell"]')).toHaveLength(12)
  })

  it('月份模式：点击月份格即选中并触发 onChange', async () => {
    const onChange = vi.fn()
    render(<LhDatePicker mode="month" onChange={onChange} />)
    await openPanel()

    const monthGrid = document.querySelector('.lh-date-picker-panel__month-grid')
    expect(monthGrid).not.toBeNull()
    const cell = [...(monthGrid?.querySelectorAll('[role="gridcell"]') ?? [])].find(
      (c) => c.textContent === '3月',
    )
    fireEvent.click(cell!)
    const now = new Date()
    expect(onChange).toHaveBeenCalledWith(new Date(now.getFullYear(), 2, 1))
  })

  it('触发器键盘：Enter 打开，Escape 关闭', async () => {
    render(<LhDatePicker />)
    const trigger = screen.getByRole('combobox')
    fireEvent.keyDown(trigger, { key: 'Enter' })
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    fireEvent.keyDown(trigger, { key: 'Escape' })
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
  })

  it('日期格键盘：ArrowRight 移动 roving tabindex，Enter 选中', async () => {
    render(<LhDatePicker />)
    await openPanel()
    const cells = [...document.querySelectorAll('[role="gridcell"]')] as HTMLElement[]
    const todayIdx = cells.findIndex((c) => c.getAttribute('aria-current') === 'date')
    expect(todayIdx).toBeGreaterThanOrEqual(0)
    // 初始锚点在今天
    expect(cells[todayIdx].tabIndex).toBe(0)

    fireEvent.keyDown(cells[todayIdx], { key: 'ArrowRight' })
    expect(cells[todayIdx + 1].tabIndex).toBe(0)
    expect(cells[todayIdx].tabIndex).toBe(-1)

    fireEvent.keyDown(cells[todayIdx + 1], { key: 'Enter' })
    expect(cells[todayIdx + 1]).toHaveAttribute('aria-selected', 'true')
  })

  it('PageUp 翻月并保持列位（落点仍可聚焦）', async () => {
    render(<LhDatePicker />)
    await openPanel()
    const cells = [...document.querySelectorAll('[role="gridcell"]')] as HTMLElement[]
    const todayIdx = cells.findIndex((c) => c.getAttribute('aria-current') === 'date')

    fireEvent.keyDown(cells[todayIdx], { key: 'PageUp' })
    expect(screen.getByText(monthTitle(-1))).toBeInTheDocument()
    // 翻月后同列的某一行获得 tabindex=0（保持列位）
    const focusedIdx = cells.findIndex((c) => c.tabIndex === 0)
    expect(focusedIdx).toBeGreaterThanOrEqual(0)
    expect(focusedIdx % 7).toBe(todayIdx % 7)
  })

  it('clearable + 有值时点清除触发 onChange(null)', () => {
    const onChange = vi.fn()
    const { container } = render(
      <LhDatePicker defaultValue={new Date(2026, 0, 5)} clearable onChange={onChange} />,
    )
    const clear = container.querySelector('.lh-date-picker__clear')
    expect(clear).not.toBeNull()
    fireEvent.click(clear!)
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('点击外部收起', async () => {
    render(
      <div>
        <LhDatePicker />
        <button type="button">别处</button>
      </div>,
    )
    fireEvent.click(screen.getByRole('combobox'))
    await screen.findByRole('dialog')
    fireEvent.mouseDown(screen.getByRole('button', { name: '别处' }))
    await waitFor(() =>
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false'),
    )
  })

  it('disabled 不展开且带变体类名', async () => {
    render(<LhDatePicker disabled size="large" />)
    const root = screen.getByRole('combobox').closest('.lh-date-picker')
    expect(root).toHaveClass('lh-date-picker--disabled')
    expect(root).toHaveClass('lh-date-picker--large')
    fireEvent.click(screen.getByRole('combobox'))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })

  it('popperClass 与 cellClassName 透传', async () => {
    render(
      <LhDatePicker
        popperClass="my-panel"
        cellClassName={(d) => (d.getDate() === 15 ? 'custom-day' : '')}
      />,
    )
    const panel = await openPanel()
    expect(panel).toHaveClass('my-panel')
    expect(panel.querySelector('.custom-day')).not.toBeNull()
  })

  it('数组区间值下确认只关面板，不覆盖区间数据', async () => {
    const onChange = vi.fn()
    render(
      <LhDatePicker value={[new Date(2026, 0, 5), new Date(2026, 1, 8)]} onChange={onChange} />,
    )
    await openPanel()
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    expect(onChange).not.toHaveBeenCalled()
    await waitFor(() =>
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false'),
    )
  })
})
