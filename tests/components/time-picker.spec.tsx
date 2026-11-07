import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { LhTimePicker } from '../../src/components/time-picker'

/**
 * jsdom 未实现 scrollIntoView（打开面板的滚动定位与步进后的滚动都会调用），
 * 统一赋空桩，只验证交互逻辑不验证滚动。
 */
beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
})

/** 面板内三个列体（时 / 分 / 秒；format 无 ss 时为两个） */
function columnBodies(): HTMLElement[] {
  return [...document.querySelectorAll('.lh-time-picker-panel__column-body')] as HTMLElement[]
}

/** 列体内当前激活项 */
function activeItem(body: HTMLElement): HTMLElement | null {
  return body.querySelector('.lh-time-picker-panel__column-item--active')
}

/** 展开面板（触发器点击路径） */
async function openPanel() {
  fireEvent.click(screen.getByRole('combobox'))
  return screen.findByRole('dialog')
}

describe('LhTimePicker', () => {
  it('渲染 combobox 触发器，占位文案由 format 结合语言包推导', () => {
    render(<LhTimePicker />)
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveClass('lh-time-picker__input')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    // HH:mm:ss → 时:分:秒（share zh-CN 的 timepicker.hour/minute/second）
    expect(screen.getByPlaceholderText('时:分:秒')).toBeInTheDocument()
  })

  it('受控 Date 值按 format 展示，更新值后跟随刷新', () => {
    const { rerender } = render(<LhTimePicker value={new Date(2026, 0, 5, 14, 30, 45)} />)
    expect(screen.getByText('14:30:45')).toBeInTheDocument()
    rerender(<LhTimePicker value={new Date(2026, 0, 5, 9, 5, 0)} />)
    expect(screen.getByText('09:05:00')).toBeInTheDocument()
  })

  it('点击触发器展开 dialog 面板并标记 aria-expanded', async () => {
    render(<LhTimePicker />)
    const panel = await openPanel()
    expect(panel).toHaveClass('lh-time-picker__panel')
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true')
    // 三列 listbox（时 / 分 / 秒）+ 底部快捷操作
    expect(screen.getAllByRole('listbox')).toHaveLength(3)
    expect(panel.querySelector('.lh-time-picker-panel__footer')).not.toBeNull()
    expect(screen.getByRole('button', { name: '此刻' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '确定' })).toBeInTheDocument()
  })

  it('format 不含 ss 时只出时 / 分两列，占位文案随之缩短', async () => {
    render(<LhTimePicker format="HH:mm" />)
    expect(screen.getByPlaceholderText('时:分')).toBeInTheDocument()
    await openPanel()
    expect(screen.getAllByRole('listbox')).toHaveLength(2)
  })

  it('各列 listbox 带语义文案与 aria-activedescendant，激活项标记 aria-selected', async () => {
    render(<LhTimePicker value={new Date(2026, 0, 5, 14, 30, 45)} />)
    await openPanel()

    const [hourBody, minuteBody, secondBody] = columnBodies()
    expect(hourBody).toHaveAttribute('aria-label', '小时')
    expect(minuteBody).toHaveAttribute('aria-label', '分钟')
    expect(secondBody).toHaveAttribute('aria-label', '秒')
    // 打开时时分秒同步自 value（14:30:45）
    expect(activeItem(hourBody)).toHaveTextContent('14')
    expect(activeItem(minuteBody)).toHaveTextContent('30')
    expect(activeItem(secondBody)).toHaveTextContent('45')
    expect(activeItem(hourBody)).toHaveAttribute('aria-selected', 'true')
  })

  it('点击列内时刻选中（--active 高亮）', async () => {
    render(<LhTimePicker />)
    await openPanel()

    const [hourBody] = columnBodies()
    const item14 = [...hourBody.children].find((el) => el.textContent === '14') as HTMLElement
    fireEvent.click(item14)
    expect(item14).toHaveClass('lh-time-picker-panel__column-item--active')
    expect(activeItem(hourBody)).toBe(item14)
  })

  it('点选时分秒后确定：onChange 收到对应时刻并收起面板', async () => {
    const onChange = vi.fn()
    render(<LhTimePicker onChange={onChange} />)
    await openPanel()

    const pick = (body: HTMLElement, text: string) => {
      const item = [...body.children].find((el) => el.textContent === text) as HTMLElement
      fireEvent.click(item)
    }
    const [hourBody, minuteBody, secondBody] = columnBodies()
    pick(hourBody, '14')
    pick(minuteBody, '30')
    pick(secondBody, '45')
    fireEvent.click(screen.getByRole('button', { name: '确定' }))

    expect(onChange).toHaveBeenCalledOnce()
    const picked = onChange.mock.calls[0][0] as Date
    expect(picked.getHours()).toBe(14)
    expect(picked.getMinutes()).toBe(30)
    expect(picked.getSeconds()).toBe(45)
    await waitFor(() =>
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false'),
    )
  })

  it('「此刻」填入当前时间，确定后落点与当前时刻一致', async () => {
    const onChange = vi.fn()
    render(<LhTimePicker onChange={onChange} />)
    await openPanel()

    const before = new Date()
    fireEvent.click(screen.getByRole('button', { name: '此刻' }))
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    const after = new Date()

    expect(onChange).toHaveBeenCalledOnce()
    const picked = onChange.mock.calls[0][0] as Date
    expect(picked.getHours()).toBe(before.getHours())
    // 分钟可能跨分滚动，允许 ±1 分钟误差
    expect(Math.abs(picked.getMinutes() - before.getMinutes())).toBeLessThanOrEqual(1)
    expect(picked.getTime()).toBeGreaterThanOrEqual(before.getTime() - 60_000)
    expect(picked.getTime()).toBeLessThanOrEqual(after.getTime() + 60_000)
  })

  it('clearable + 有值时点清除触发 onChange(null)', () => {
    const onChange = vi.fn()
    const { container } = render(
      <LhTimePicker defaultValue={new Date(2026, 0, 5, 8, 0, 0)} clearable onChange={onChange} />,
    )
    const clear = container.querySelector('.lh-time-picker__clear')
    expect(clear).not.toBeNull()
    fireEvent.click(clear!)
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('点击外部收起', async () => {
    render(
      <div>
        <LhTimePicker />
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
    render(<LhTimePicker disabled size="large" />)
    const root = screen.getByRole('combobox').closest('.lh-time-picker')
    expect(root).toHaveClass('lh-time-picker--disabled')
    expect(root).toHaveClass('lh-time-picker--large')
    fireEvent.click(screen.getByRole('combobox'))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })

  it('popperClass 透传到面板', async () => {
    render(<LhTimePicker popperClass="my-panel" />)
    const panel = await openPanel()
    expect(panel).toHaveClass('my-panel')
  })

  it('触发器键盘：Enter 打开并把焦点放进小时列，Escape 关闭', async () => {
    render(<LhTimePicker />)
    const trigger = screen.getByRole('combobox')
    fireEvent.keyDown(trigger, { key: 'Enter' })
    await screen.findByRole('dialog')
    // 打开后焦点落入小时列（WAI-ARIA 弹层模式）
    await waitFor(() => expect(document.activeElement).toBe(columnBodies()[0]))
    fireEvent.keyDown(trigger, { key: 'Escape' })
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
  })

  it('列键盘：ArrowDown 按 step 步进，ArrowRight 跨列跳焦，Enter 确认', async () => {
    const onChange = vi.fn()
    render(<LhTimePicker onChange={onChange} />)
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    await screen.findByRole('dialog')
    await waitFor(() => expect(document.activeElement).toBe(columnBodies()[0]))

    const [hourBody, minuteBody] = columnBodies()
    // 00 → 01
    fireEvent.keyDown(hourBody, { key: 'ArrowDown' })
    expect(activeItem(hourBody)).toHaveTextContent('01')

    // 右方向键跳到分钟列
    fireEvent.keyDown(hourBody, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(minuteBody)
    fireEvent.keyDown(minuteBody, { key: 'ArrowDown' })
    expect(activeItem(minuteBody)).toHaveTextContent('01')

    // Enter 确认当前时刻（01:01:00）并收起
    fireEvent.keyDown(minuteBody, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledOnce()
    const picked = onChange.mock.calls[0][0] as Date
    expect(picked.getHours()).toBe(1)
    expect(picked.getMinutes()).toBe(1)
    expect(picked.getSeconds()).toBe(0)
    await waitFor(() =>
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false'),
    )
  })

  it('列键盘：Escape 关闭并把焦点归还触发器', async () => {
    render(<LhTimePicker />)
    const trigger = screen.getByRole('combobox')
    fireEvent.keyDown(trigger, { key: 'Enter' })
    await screen.findByRole('dialog')
    await waitFor(() => expect(document.activeElement).toBe(columnBodies()[0]))

    fireEvent.keyDown(columnBodies()[0], { key: 'Escape' })
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
    expect(document.activeElement).toBe(trigger)
  })

  it('start / end 与 0~23 求交集划定小时列，越界的选中小时收敛回区间', async () => {
    render(<LhTimePicker start={9} end={18} defaultValue={new Date(2026, 0, 5, 7, 0, 0)} />)
    await openPanel()

    const [hourBody] = columnBodies()
    // 09 ~ 18 共 10 项
    expect(hourBody.children).toHaveLength(10)
    expect(hourBody.children[0].textContent).toBe('09')
    expect(hourBody.children[9].textContent).toBe('18')
    // 选中值 07 点越界，收敛到 start=9
    expect(activeItem(hourBody)).toHaveTextContent('09')
  })

  it('arrowControl 渲染列头箭头按钮，点击上箭头步进并回绕', async () => {
    render(<LhTimePicker arrowControl />)
    await openPanel()

    const columns = [...document.querySelectorAll('.lh-time-picker-panel__column')]
    expect(columns).toHaveLength(3)
    const hourUp = columns[0].querySelector('.lh-time-picker-panel__arrow--up') as HTMLElement
    expect(hourUp).not.toBeNull()
    // 00 上滚回绕到 23（默认全量程）
    fireEvent.click(hourUp)
    expect(activeItem(columnBodies()[0])).toHaveTextContent('23')
  })

  it('滚轮在列上滚动按 step 步进（非 passive 原生监听接管）', async () => {
    render(<LhTimePicker />)
    await openPanel()
    // 面板晚一帧挂载，滚轮监听在面板就绪 effect 内补挂；冲一帧定时器再断言
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10))
    })

    const [hourBody] = columnBodies()
    fireEvent.wheel(hourBody, { deltaY: 100 })
    expect(activeItem(hourBody)).toHaveTextContent('01')
    fireEvent.wheel(hourBody, { deltaY: -100 })
    expect(activeItem(hourBody)).toHaveTextContent('00')
  })

  it('stepHour 步长同时作用于列表与滚动', async () => {
    render(<LhTimePicker stepHour={2} />)
    await openPanel()
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10))
    })

    const [hourBody] = columnBodies()
    // 列表按步长生成：0,2,4…22 共 12 项
    expect(hourBody.children).toHaveLength(12)
    fireEvent.wheel(hourBody, { deltaY: 100 })
    expect(activeItem(hourBody)).toHaveTextContent('02')
  })
})
