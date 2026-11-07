import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LhCalendar } from '@/components/calendar'
import type { LhCalendarValue } from '@/components/calendar'

/** 取当前月某天的非补位单元格（排除 --outside，避免相邻月同日号重复命中） */
function getCell(container: HTMLElement, day: number) {
  return Array.from(container.querySelectorAll<HTMLButtonElement>('.lh-calendar__cell')).find(
    (cell) =>
      !cell.className.includes('lh-calendar__cell--outside') &&
      cell.textContent === String(day),
  )
}

describe('LhCalendar', () => {
  it('渲染 role=grid 与 7 列周表头', () => {
    const { container } = render(<LhCalendar />)
    expect(container.querySelector('[role="grid"]')).not.toBeNull()
    expect(container.querySelectorAll('[role="columnheader"]')).toHaveLength(7)
    // 周行数随月首星期与天数在 5~6 之间浮动，只断言表头行 + 至少 5 周行
    expect(container.querySelectorAll('[role="row"]').length).toBeGreaterThanOrEqual(6)
  })

  it('today 标记 --today 类与 aria-current="date"', () => {
    const { container } = render(<LhCalendar />)
    const today = container.querySelector('.lh-calendar__cell--today')
    expect(today).not.toBeNull()
    expect(today).toHaveAttribute('aria-current', 'date')
  })

  it('非受控：defaultValue 生效，点击切换选中', () => {
    const onChange = vi.fn()
    const now = new Date()
    const { container } = render(
      <LhCalendar defaultValue={new Date(now.getFullYear(), now.getMonth(), 10)} onChange={onChange} />,
    )
    expect(getCell(container, 10)?.className).toContain(
      'lh-calendar__cell--selected',
    )
    fireEvent.click(getCell(container, 15)!)
    expect(getCell(container, 15)?.className).toContain('lh-calendar__cell--selected')
    expect(getCell(container, 10)?.className).not.toContain('lh-calendar__cell--selected')
    // 单选回调值是原始 Date
    expect(onChange.mock.calls[0][0]).toBeInstanceOf(Date)
  })

  it('受控模式：value 决定选中且点击后由外部回灌', () => {
    const onChange = vi.fn()
    const now = new Date()
    const { container, rerender } = render(
      <LhCalendar value={new Date(now.getFullYear(), now.getMonth(), 10)} onChange={onChange} />,
    )
    expect(getCell(container, 10)?.className).toContain('lh-calendar__cell--selected')
    fireEvent.click(getCell(container, 20)!)
    // 受控：回调携带新值，但展示仍由外部 value 决定
    expect((onChange.mock.calls[0][0] as Date).getDate()).toBe(20)
    expect(getCell(container, 20)?.className).not.toContain('lh-calendar__cell--selected')
    rerender(
      <LhCalendar value={new Date(now.getFullYear(), now.getMonth(), 20)} onChange={onChange} />,
    )
    expect(getCell(container, 20)?.className).toContain('lh-calendar__cell--selected')
  })

  it('点击触发 onSelect（原始 Date）', () => {
    const onSelect = vi.fn()
    const { container } = render(<LhCalendar onSelect={onSelect} />)
    const enabled = Array.from(
      container.querySelectorAll<HTMLButtonElement>('.lh-calendar__cell'),
    ).find((cell) => !cell.disabled && !cell.className.includes('lh-calendar__cell--outside'))
    fireEvent.click(enabled!)
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect.mock.calls[0][0]).toBeInstanceOf(Date)
  })

  it('range：两次点击落 [start, end]，起止之间渲染 --in-range', () => {
    const onChange = vi.fn()
    const { container } = render(<LhCalendar selection="range" onChange={onChange} />)
    fireEvent.click(getCell(container, 5)!)
    fireEvent.click(getCell(container, 20)!)
    const value = onChange.mock.calls[1][0] as [Date, Date]
    expect(value[0].getDate()).toBe(5)
    expect(value[1].getDate()).toBe(20)
    expect(container.querySelectorAll('.lh-calendar__cell--in-range').length).toBeGreaterThan(0)
  })

  it('range：反序点击自动归一起止', () => {
    const onChange = vi.fn()
    const { container } = render(<LhCalendar selection="range" onChange={onChange} />)
    fireEvent.click(getCell(container, 20)!)
    fireEvent.click(getCell(container, 5)!)
    const value = onChange.mock.calls[1][0] as [Date, Date]
    expect(value[0].getDate()).toBe(5)
    expect(value[1].getDate()).toBe(20)
  })

  it('multiple：点击切换并按时间排序', () => {
    const onChange = vi.fn()
    const { container } = render(<LhCalendar selection="multiple" onChange={onChange} />)
    fireEvent.click(getCell(container, 3)!)
    fireEvent.click(getCell(container, 15)!)
    fireEvent.click(getCell(container, 3)!)
    const last = onChange.mock.calls.at(-1)![0] as Date[]
    expect(last).toHaveLength(1)
    expect(last[0].getDate()).toBe(15)
  })

  it('multiple：受控空数组不崩溃且点击触发 onChange', () => {
    const onChange = vi.fn()
    const { container } = render(
      <LhCalendar value={[] as LhCalendarValue} selection="multiple" onChange={onChange} />,
    )
    expect(container.querySelectorAll('.lh-calendar__cell').length).toBeGreaterThan(0)
    fireEvent.click(getCell(container, 8)!)
    expect(onChange).toHaveBeenCalled()
  })

  it('range 约束：范围外日期原生 disabled，点击不触发 onChange', () => {
    const onChange = vi.fn()
    const now = new Date()
    const { container } = render(
      <LhCalendar
        range={[
          new Date(now.getFullYear(), now.getMonth(), 10),
          new Date(now.getFullYear(), now.getMonth(), 20),
        ]}
        onChange={onChange}
      />,
    )
    const disabled = container.querySelectorAll('.lh-calendar__cell[disabled]')
    expect(disabled.length).toBeGreaterThan(0)
    // 当月 1 日必在 10 日之前，必被禁用
    fireEvent.click(getCell(container, 1)!)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('ArrowRight 键移动焦点并选中次日（受控 Date）', () => {
    const onChange = vi.fn()
    render(<LhCalendar value={new Date(2026, 0, 15)} onChange={onChange} />)
    fireEvent.keyDown(screen.getByRole('grid'), { key: 'ArrowRight' })
    expect((onChange.mock.calls[0][0] as Date).getDate()).toBe(16)
  })

  it('PageUp 翻到上一月', () => {
    const now = new Date()
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const { container } = render(<LhCalendar />)
    fireEvent.keyDown(screen.getByRole('grid'), { key: 'PageUp' })
    expect(container.querySelector('.lh-calendar__title')).toHaveTextContent(
      `${prev.getFullYear()}年${prev.getMonth() + 1}月`,
    )
  })

  it('月份切换按钮：下一月标题推进一个月', () => {
    const now = new Date()
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    const { container } = render(<LhCalendar />)
    fireEvent.click(screen.getByRole('button', { name: '下一月' }))
    expect(container.querySelector('.lh-calendar__title')).toHaveTextContent(
      `${next.getFullYear()}年${next.getMonth() + 1}月`,
    )
  })

  it('input 模式：combobox 触发、面板常驻 DOM 以 display:none 折叠', () => {
    const { container } = render(<LhCalendar mode="input" defaultValue={new Date(2026, 0, 15)} />)
    const input = container.querySelector('input.lh-calendar__input') as HTMLInputElement
    expect(input).toHaveAttribute('role', 'combobox')
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(input.value).toBe('2026-01-15')
    const panels = container.querySelector('.lh-calendar__panels') as HTMLElement
    expect(panels.style.display).toBe('none')
    fireEvent.click(input)
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(panels.style.display).toBe('')
  })

  it('input 模式：closeOnSelect=false 选中后面板保持展开', () => {
    const { container } = render(
      <LhCalendar mode="input" closeOnSelect={false} defaultValue={new Date(2026, 0, 15)} />,
    )
    const input = container.querySelector('input.lh-calendar__input') as HTMLInputElement
    fireEvent.click(input)
    fireEvent.click(getCell(container, 18)!)
    expect(container.querySelector('.lh-calendar--open')).not.toBeNull()
  })

  it('range 模式 input 回显 start ~ end', () => {
    const { container } = render(
      <LhCalendar
        mode="input"
        selection="range"
        defaultValue={[new Date(2026, 0, 5), new Date(2026, 0, 20)]}
      />,
    )
    const input = container.querySelector('input.lh-calendar__input') as HTMLInputElement
    expect(input.value).toBe('2026-01-05 ~ 2026-01-20')
  })
})
