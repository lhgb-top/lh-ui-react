import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { act } from '@testing-library/react'
import { LhEllipsis } from '@/components/ellipsis'

const longText = 'lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发，文档站十站齐备'

describe('LhEllipsis', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('渲染根类名与文本内容（end 位置默认单行 line-clamp）', () => {
    const { container } = render(<LhEllipsis content={longText} />)
    expect(container.firstElementChild).toHaveClass('lh-ellipsis')
    const text = container.querySelector('.lh-ellipsis__text') as HTMLElement
    expect(text.textContent).toBe(longText)
    expect(text.style.getPropertyValue('--lh-ellipsis-rows')).toBe('1')
    expect(container.querySelector('.lh-ellipsis__action')).toBeNull()
  })

  it('rows / 非法值：CSS 变量规范化', () => {
    const { container, rerender } = render(<LhEllipsis content={longText} rows={3} />)
    const text = container.querySelector('.lh-ellipsis__text') as HTMLElement
    expect(text.style.getPropertyValue('--lh-ellipsis-rows')).toBe('3')
    rerender(<LhEllipsis content={longText} rows={0} />)
    expect(text.style.getPropertyValue('--lh-ellipsis-rows')).toBe('1')
  })

  it('middle 位置：JS 截断首尾 8 字符 + 中段省略号', () => {
    const { container } = render(<LhEllipsis content={longText} position="middle" />)
    const text = container.querySelector('.lh-ellipsis__text') as HTMLElement
    expect(text.textContent).toContain('…')
    expect(text.textContent?.startsWith('lh-ui 是')).toBe(true)
    expect(container.firstElementChild).toHaveClass('lh-ellipsis--middle')
    // middle 位置不设 line-clamp 变量
    expect(text.style.getPropertyValue('--lh-ellipsis-rows')).toBe('')
  })

  it('middle 位置：短于阈值不截断', () => {
    const { container } = render(<LhEllipsis content="短文本" position="middle" />)
    expect((container.querySelector('.lh-ellipsis__text') as HTMLElement).textContent).toBe(
      '短文本',
    )
  })

  it('expandable：渲染 action + 点击切换（非受控）', async () => {
    const onExpandedChange = vi.fn()
    const onClickAction = vi.fn()
    let container: HTMLElement | undefined
    await act(async () => {
      const rendered = render(
        <LhEllipsis
          content={longText}
          expandable
          onExpandedChange={onExpandedChange}
          onClickAction={onClickAction}
        />,
      )
      container = rendered.container
    })
    const action = container?.querySelector('.lh-ellipsis__action') as HTMLElement
    expect(action).toBeTruthy()
    expect(action.textContent).toBe('展开')
    expect(action.getAttribute('aria-expanded')).toBe('false')

    await act(async () => {
      action.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onExpandedChange).toHaveBeenCalledWith(true)
    expect(onClickAction).toHaveBeenCalledTimes(1)
    expect(action.textContent).toBe('收起')
    expect(action.getAttribute('aria-expanded')).toBe('true')
  })

  it('受控模式：expanded 传入时由使用方控制', async () => {
    let container: HTMLElement | undefined
    await act(async () => {
      const rendered = render(
        <LhEllipsis content={longText} expandable expanded={false} />,
      )
      container = rendered.container
    })
    const action = container?.querySelector('.lh-ellipsis__action') as HTMLElement
    expect(action.getAttribute('aria-expanded')).toBe('false')
    await act(async () => {
      action.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    // 受控：rerender 前保持 false
    expect(action.getAttribute('aria-expanded')).toBe('false')
  })

  it('actionText 自定义文案不随展开态切换', async () => {
    let container: HTMLElement | undefined
    await act(async () => {
      const rendered = render(
        <LhEllipsis content={longText} expandable actionText="更多" />,
      )
      container = rendered.container
    })
    const action = container?.querySelector('.lh-ellipsis__action') as HTMLElement
    expect(action.textContent).toBe('更多')
    await act(async () => {
      action.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(action.textContent).toBe('更多')
  })

  it('键盘操作：Enter / Space 触发 action', async () => {
    let container: HTMLElement | undefined
    await act(async () => {
      const rendered = render(<LhEllipsis content={longText} expandable />)
      container = rendered.container
    })
    const action = container?.querySelector('.lh-ellipsis__action') as HTMLElement
    await act(async () => {
      action.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    expect(action.getAttribute('aria-expanded')).toBe('true')
    await act(async () => {
      action.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }))
    })
    expect(action.getAttribute('aria-expanded')).toBe('false')
  })

  it('无障碍标签：自定义优先 / 内容摘要兜底', () => {
    const custom = render(<LhEllipsis content={longText} ellipsisLabel="详情" />)
    expect(custom.container.firstElementChild?.getAttribute('aria-label')).toBe('详情')
    const fallback = render(<LhEllipsis content="一二三四五六" />)
    expect(fallback.container.firstElementChild?.getAttribute('aria-label')).toBe('一二三四五六')
  })
})
