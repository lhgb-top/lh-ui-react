import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { LhBadge } from '@/components/badge'

describe('LhBadge', () => {
  it('渲染徽标内容与默认 danger 类型', () => {
    const { container } = render(
      <LhBadge value={5}>
        <button>消息</button>
      </LhBadge>,
    )
    expect(container.querySelector('.lh-badge')).not.toBeNull()
    expect(container.querySelector('.lh-badge')?.className).toContain('lh-badge--danger')
    expect(container.querySelector('.lh-badge__content')).toHaveTextContent('5')
  })

  it('数字超过 max 显示 max+', () => {
    const { container } = render(
      <LhBadge value={120} max={99}>
        <button>回复</button>
      </LhBadge>,
    )
    expect(container.querySelector('.lh-badge__content')).toHaveTextContent('99+')
  })

  it('非数字 value 原样显示', () => {
    const { container } = render(
      <LhBadge value="new">
        <button>更新</button>
      </LhBadge>,
    )
    expect(container.querySelector('.lh-badge__content')).toHaveTextContent('new')
  })

  it('content 优先于 value', () => {
    const { container } = render(
      <LhBadge value={5} content="热门">
        <button>话题</button>
      </LhBadge>,
    )
    expect(container.querySelector('.lh-badge__content')).toHaveTextContent('热门')
  })

  it('value 为 0 默认不渲染，showZero 时渲染并带 zero 类名', () => {
    const { container, rerender } = render(
      <LhBadge value={0}>
        <button>待办</button>
      </LhBadge>,
    )
    expect(container.querySelector('.lh-badge__content')).toBeNull()
    rerender(
      <LhBadge value={0} showZero>
        <button>待办</button>
      </LhBadge>,
    )
    expect(container.querySelector('.lh-badge__content')).toHaveTextContent('0')
    expect(container.querySelector('.lh-badge')?.className).toContain('lh-badge--zero')
  })

  it('isDot 只渲染圆点且对读屏器隐藏', () => {
    const { container } = render(
      <LhBadge isDot>
        <button>通知</button>
      </LhBadge>,
    )
    const content = container.querySelector('.lh-badge__content')
    expect(content).not.toBeNull()
    expect(container.querySelector('.lh-badge')?.className).toContain('lh-badge--dot')
    expect(content?.getAttribute('aria-hidden')).toBe('true')
    expect(content?.querySelector('span')).toBeNull()
  })

  it('hidden 不渲染徽标元素', () => {
    const { container } = render(
      <LhBadge value={5} hidden>
        <button>消息</button>
      </LhBadge>,
    )
    expect(container.querySelector('.lh-badge__content')).toBeNull()
    expect(container.querySelector('.lh-badge')).not.toBeNull()
  })

  it('type 与 size 修饰类挂根元素', () => {
    const { container } = render(
      <LhBadge value={5} type="success" size="small">
        <button>消息</button>
      </LhBadge>,
    )
    expect(container.querySelector('.lh-badge')?.className).toContain('lh-badge--success')
    expect(container.querySelector('.lh-badge')?.className).toContain('lh-badge--small')
  })

  it('offset 转为徽标元素的负 margin', () => {
    const { container } = render(
      <LhBadge value={5} offset={[6, 8]}>
        <button>消息</button>
      </LhBadge>,
    )
    const style = (container.querySelector('.lh-badge__content') as HTMLElement)?.style
    expect(style?.marginLeft).toBe('-6px')
    expect(style?.marginTop).toBe('-8px')
  })
})
