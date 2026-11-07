import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { LhText } from '@/components/text'

describe('LhText', () => {
  it('默认渲染 p.lh-text', () => {
    const { container } = render(<LhText>正文</LhText>)
    const text = container.querySelector('.lh-text')
    expect(text?.tagName).toBe('P')
    expect(text).toHaveTextContent('正文')
    expect(text?.className).toContain('lh-text--p')
  })

  it('level h1~h6 渲染对应标签与修饰类', () => {
    for (const level of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const) {
      const { container } = render(<LhText level={level}>标题</LhText>)
      const text = container.querySelector('.lh-text')
      expect(text?.tagName).toBe(level.toUpperCase())
      expect(text?.className).toContain(`lh-text--${level}`)
    }
  })

  it('caption 渲染为 span（行内小字）', () => {
    const { container } = render(<LhText level="caption">辅助</LhText>)
    expect(container.querySelector('.lh-text')?.tagName).toBe('SPAN')
    expect(container.querySelector('.lh-text')?.className).toContain('lh-text--caption')
  })

  it('语义类型与布尔特效类名', () => {
    const { container } = render(
      <LhText type="danger" strong italic underline mark code>
        富文本
      </LhText>,
    )
    const text = container.querySelector('.lh-text')
    expect(text?.className).toContain('lh-text--danger')
    expect(text?.className).toContain('lh-text--strong')
    expect(text?.className).toContain('lh-text--italic')
    expect(text?.className).toContain('lh-text--underline')
    expect(text?.className).toContain('lh-text--mark')
    expect(text?.className).toContain('lh-text--code')
  })

  it('单行省略输出省略类', () => {
    const { container } = render(<LhText ellipsis>长文本</LhText>)
    expect(container.querySelector('.lh-text')?.className).toContain('lh-text--ellipsis')
  })

  it('多行省略输出行数类与 line-clamp 内联样式', () => {
    const { container } = render(<LhText ellipsis={3}>长文本</LhText>)
    const text = container.querySelector('.lh-text')
    expect(text?.className).toContain('lh-text--ellipsis-3')
    expect((text as HTMLElement).style.webkitLineClamp).toBe('3')
  })

  it('disabled 降色且不可复制', () => {
    const { container } = render(
      <LhText disabled copyable>
        禁用
      </LhText>,
    )
    expect(container.querySelector('.lh-text')?.className).toContain('lh-text--disabled')
    const copyBtn = container.querySelector('.lh-text__copy') as HTMLButtonElement | null
    expect(copyBtn?.disabled).toBe(true)
  })

  it('copyable 渲染复制按钮并写入剪贴板', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    const { container } = render(<LhText copyable>复制我</LhText>)
    const copyBtn = container.querySelector('.lh-text__copy') as HTMLButtonElement
    expect(copyBtn).toBeInTheDocument()

    // 点击 + clipboard 异步回填全包进 act：setCopied 落在 act 内避免告警
    await act(async () => {
      fireEvent.click(copyBtn)
      await Promise.resolve()
    })
    expect(writeText).toHaveBeenCalledWith('复制我')
  })

  it('复制成功后按钮文案切换并 2 秒后回切', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    const { container } = render(<LhText copyable>复制我</LhText>)
    const copyBtn = container.querySelector('.lh-text__copy') as HTMLButtonElement

    await act(async () => {
      fireEvent.click(copyBtn)
      await Promise.resolve()
    })
    expect(copyBtn.textContent).toContain('已复制')

    // 回切定时器同样经 act 推进（setCopied(false) 落在 act 内）
    act(() => {
      vi.advanceTimersByTime(2100)
    })
    expect(copyBtn.textContent).toContain('复制')
    vi.useRealTimers()
  })

  it('无内容时不触发复制', () => {
    const writeText = vi.fn()
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    const { container } = render(<LhText copyable>{''}</LhText>)
    const copyBtn = container.querySelector('.lh-text__copy') as HTMLButtonElement
    fireEvent.click(copyBtn)
    expect(writeText).not.toHaveBeenCalled()
  })
})
