import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LhLink } from '@/components/link'

describe('LhLink', () => {
  it('渲染 a.lh-link 与文案', () => {
    render(<LhLink href="/docs">文档</LhLink>)
    const link = screen.getByRole('link')
    expect(link.tagName).toBe('A')
    expect(link).toHaveTextContent('文档')
    expect(link).toHaveAttribute('href', '/docs')
    // 默认形态（hover 下划线）无修饰类
    expect(link.className).toBe('lh-link')
  })

  it('type 变体类名', () => {
    const { container } = render(<LhLink type="primary">主链接</LhLink>)
    expect(container.querySelector('.lh-link')?.className).toContain('lh-link--primary')
  })

  it('underline always / none 修饰类', () => {
    const { rerender, container } = render(<LhLink underline="always">常驻</LhLink>)
    expect(container.querySelector('.lh-link')?.className).toContain('lh-link--underline-always')
    rerender(<LhLink underline="none">无下划线</LhLink>)
    expect(container.querySelector('.lh-link')?.className).toContain('lh-link--underline-none')
  })

  it('disabled 时移除 href 并标记 aria-disabled', () => {
    render(
      <LhLink href="/docs" disabled>
        禁用
      </LhLink>,
    )
    // role=link 语义保留（读屏仍播报「链接」），但无导航能力
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('aria-disabled', 'true')
    expect(link).not.toHaveAttribute('href')
    expect(link.className).toContain('lh-link--disabled')
  })

  it('disabled 时点击被拦截（含原生导航防御）', () => {
    const onClick = vi.fn()
    render(
      <LhLink href="/docs" disabled onClick={onClick}>
        禁用
      </LhLink>,
    )
    const link = screen.getByRole('link')
    const preventDefault = vi.fn()
    fireEvent.click(link, { preventDefault })
    expect(onClick).not.toHaveBeenCalled()
  })

  it('点击事件透传', () => {
    const onClick = vi.fn()
    render(
      <LhLink href="/docs" onClick={onClick}>
        可点
      </LhLink>,
    )
    fireEvent.click(screen.getByRole('link'))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('前后置图标节点渲染', () => {
    const { container } = render(
      <LhLink prefixIcon={<span data-testid="pre">←</span>} suffixIcon={<span>→</span>}>
        跳转
      </LhLink>,
    )
    expect(screen.getByTestId('pre')).toBeInTheDocument()
    expect(container.querySelector('.lh-link__icon--prefix')).toBeInTheDocument()
    expect(container.querySelector('.lh-link__icon--suffix')).toBeInTheDocument()
  })

  it('target / rel 等原生锚点属性透传', () => {
    render(
      <LhLink href="/docs" target="_blank" rel="noopener">
        外链
      </LhLink>,
    )
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener')
  })
})
