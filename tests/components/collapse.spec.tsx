import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LhCollapse, LhCollapseItem } from '@/components/collapse'

describe('LhCollapse', () => {
  function TwoItems(props: { accordion?: boolean }) {
    return (
      <LhCollapse accordion={props.accordion}>
        <LhCollapseItem name="ink" title="水墨">
          水墨内容
        </LhCollapseItem>
        <LhCollapseItem name="danqing" title="丹青">
          丹青内容
        </LhCollapseItem>
      </LhCollapse>
    )
  }

  it('渲染根类名与面板结构', () => {
    const { container } = render(<TwoItems />)
    expect(container.querySelector('.lh-collapse')).not.toBeNull()
    expect(container.querySelectorAll('.lh-collapse__item')).toHaveLength(2)
    expect(container.querySelectorAll('.lh-collapse__header')).toHaveLength(2)
    expect(container.querySelectorAll('.lh-collapse__arrow')).toHaveLength(2)
    expect(container.querySelectorAll('.lh-collapse__wrap')).toHaveLength(2)
    expect(container.querySelectorAll('.lh-collapse__content')).toHaveLength(2)
  })

  it('默认全部收起，点击标题展开', () => {
    const { container } = render(<TwoItems />)
    const items = container.querySelectorAll('.lh-collapse__item')
    expect(items[0]?.className).not.toContain('lh-collapse__item--active')
    expect(items[0]?.querySelector('.lh-collapse__header')?.getAttribute('aria-expanded')).toBe(
      'false',
    )
    fireEvent.click(screen.getByText('水墨'))
    expect(items[0]?.className).toContain('lh-collapse__item--active')
    expect(items[0]?.querySelector('.lh-collapse__header')?.getAttribute('aria-expanded')).toBe(
      'true',
    )
  })

  it('常规模式可同时展开多项', () => {
    const { container } = render(<TwoItems />)
    fireEvent.click(screen.getByText('水墨'))
    fireEvent.click(screen.getByText('丹青'))
    const items = container.querySelectorAll('.lh-collapse__item')
    expect(items[0]?.className).toContain('lh-collapse__item--active')
    expect(items[1]?.className).toContain('lh-collapse__item--active')
  })

  it('accordion 模式单开，再次点击允许零开', () => {
    const { container } = render(<TwoItems accordion />)
    expect(container.querySelector('.lh-collapse')?.className).toContain('lh-collapse--accordion')
    fireEvent.click(screen.getByText('水墨'))
    fireEvent.click(screen.getByText('丹青'))
    const items = container.querySelectorAll('.lh-collapse__item')
    expect(items[0]?.className).not.toContain('lh-collapse__item--active')
    expect(items[1]?.className).toContain('lh-collapse__item--active')
    // 再次点击已展开项：全部收起
    fireEvent.click(screen.getByText('丹青'))
    expect(items[1]?.className).not.toContain('lh-collapse__item--active')
  })

  it('defaultValue 非受控默认展开', () => {
    const { container } = render(
      <LhCollapse defaultValue="danqing">
        <LhCollapseItem name="ink" title="水墨" />
        <LhCollapseItem name="danqing" title="丹青" />
      </LhCollapse>,
    )
    const items = container.querySelectorAll('.lh-collapse__item')
    expect(items[0]?.className).not.toContain('lh-collapse__item--active')
    expect(items[1]?.className).toContain('lh-collapse__item--active')
  })

  it('defaultValue 支持数组多开', () => {
    const { container } = render(
      <LhCollapse defaultValue={['ink', 'danqing']}>
        <LhCollapseItem name="ink" title="水墨" />
        <LhCollapseItem name="danqing" title="丹青" />
      </LhCollapse>,
    )
    const items = container.querySelectorAll('.lh-collapse__item')
    expect(items[0]?.className).toContain('lh-collapse__item--active')
    expect(items[1]?.className).toContain('lh-collapse__item--active')
  })

  it('受控模式：value 决定展开态，onChange 抛出数组', () => {
    const onChange = vi.fn()
    const { container, rerender } = render(
      <LhCollapse value={['a']} onChange={onChange}>
        <LhCollapseItem name="a" title="A" />
        <LhCollapseItem name="b" title="B" />
      </LhCollapse>,
    )
    expect(container.querySelectorAll('.lh-collapse__item')[0]?.className).toContain(
      'lh-collapse__item--active',
    )
    fireEvent.click(screen.getByText('B'))
    expect(onChange).toHaveBeenCalledWith(['a', 'b'])
    // 受控：外部未更新 value，仍只展开 a
    expect(container.querySelectorAll('.lh-collapse__item')[1]?.className).not.toContain(
      'lh-collapse__item--active',
    )
    rerender(
      <LhCollapse value={['b']} onChange={onChange}>
        <LhCollapseItem name="a" title="A" />
        <LhCollapseItem name="b" title="B" />
      </LhCollapse>,
    )
    expect(container.querySelectorAll('.lh-collapse__item')[1]?.className).toContain(
      'lh-collapse__item--active',
    )
  })

  it('accordion 受控：onChange 回调单值，全收起为 undefined', () => {
    const onChange = vi.fn()
    render(
      <LhCollapse accordion value={['a']} onChange={onChange}>
        <LhCollapseItem name="a" title="A" />
      </LhCollapse>,
    )
    // 再次点击已展开项 → 全收起 → 单值 undefined
    fireEvent.click(screen.getByText('A'))
    expect(onChange).toHaveBeenCalledWith(undefined)
  })

  it('disabled 项不可切换', () => {
    const onChange = vi.fn()
    const { container } = render(
      <LhCollapse onChange={onChange}>
        <LhCollapseItem name="ink" title="水墨" />
        <LhCollapseItem name="danqing" title="丹青" disabled />
      </LhCollapse>,
    )
    const items = container.querySelectorAll('.lh-collapse__item')
    expect(items[1]?.className).toContain('lh-collapse__item--disabled')
    // 已通过 length 断言保证下标存在，避免对可选链使用非空断言
    expect(items.length).toBeGreaterThanOrEqual(2)
    const header = items[1].querySelector('.lh-collapse__header')
    expect(header).not.toBeNull()
    expect(header as HTMLElement).toBeDisabled()
    fireEvent.click(header as HTMLElement)
    expect(onChange).not.toHaveBeenCalled()
    expect(items[1]?.className).not.toContain('lh-collapse__item--active')
  })

  it('aria 关联：header 的 aria-controls 与 wrap 的 id / aria-labelledby 对上', () => {
    const { container } = render(
      <LhCollapse>
        <LhCollapseItem name="ink" title="水墨" />
      </LhCollapse>,
    )
    const header = container.querySelector('.lh-collapse__header')!
    const wrap = container.querySelector('.lh-collapse__wrap')!
    expect(header.getAttribute('aria-controls')).toBe(wrap.getAttribute('id'))
    expect(wrap.getAttribute('aria-labelledby')).toBe(header.getAttribute('id'))
    expect(wrap.getAttribute('role')).toBe('region')
    // 收起内容移出读屏树
    expect(wrap.getAttribute('aria-hidden')).toBe('true')
    fireEvent.click(header)
    expect(wrap.getAttribute('aria-hidden')).toBe('false')
  })

  it('标题渲染于 header 内，箭头为装饰元素', () => {
    const { container } = render(
      <LhCollapse>
        <LhCollapseItem name="ink" title={<em>水墨标题</em>} />
      </LhCollapse>,
    )
    const header = container.querySelector('.lh-collapse__header')!
    expect(header.querySelector('em')).toHaveTextContent('水墨标题')
    expect(header.querySelector('.lh-collapse__arrow')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('面板内容渲染于 content 区', () => {
    const { container } = render(
      <LhCollapse defaultValue="ink">
        <LhCollapseItem name="ink" title="水墨">
          水墨内容
        </LhCollapseItem>
      </LhCollapse>,
    )
    expect(container.querySelector('.lh-collapse__content')).toHaveTextContent('水墨内容')
  })

  it('sx 落根元素行内样式', () => {
    const { container } = render(
      <LhCollapse sx={{ m: '8px' }}>
        <LhCollapseItem name="a" title="A" sx={{ p: '4px' }} />
      </LhCollapse>,
    )
    expect(container.querySelector('.lh-collapse')).toHaveStyle({ margin: '8px' })
    expect(container.querySelector('.lh-collapse__item')).toHaveStyle({ padding: '4px' })
  })

  it('children 可被 Fragment / 自定义层级包裹（展开态经 Context 下发）', () => {
    const { container } = render(
      <LhCollapse defaultValue="ink">
        <>
          <LhCollapseItem name="ink" title="水墨" />
          <LhCollapseItem name="danqing" title="丹青" />
        </>
      </LhCollapse>,
    )
    const items = container.querySelectorAll('.lh-collapse__item')
    expect(items).toHaveLength(2)
    expect(items[0]?.className).toContain('lh-collapse__item--active')
  })
})

describe('LhCollapseItem 脱离 LhCollapse 单用', () => {
  it('无上下文时视为始终收起，点击不报错', () => {
    const { container } = render(<LhCollapseItem name="ink" title="水墨" />)
    const item = container.querySelector('.lh-collapse__item')!
    expect(item.className).not.toContain('lh-collapse__item--active')
    fireEvent.click(container.querySelector('.lh-collapse__header')!)
    expect(item.className).not.toContain('lh-collapse__item--active')
  })
})
