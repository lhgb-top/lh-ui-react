import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { LhSpinner } from '@/components/spinner'

describe('LhSpinner', () => {
  it('默认渲染 medium 尺寸的旋转图形', () => {
    const { container } = render(<LhSpinner />)
    const root = container.querySelector('.lh-spinner') as HTMLElement
    expect(root).not.toBeNull()
    expect(root.className).toContain('lh-spinner--medium')
    // 默认直径 24px（LH_SPINNER_SIZE_PX.medium）
    expect(root.style.width).toBe('24px')
    expect(root.style.height).toBe('24px')
  })

  it('size 修饰类与直径一一对应', () => {
    const { container } = render(<LhSpinner size="large" />)
    const root = container.querySelector('.lh-spinner') as HTMLElement
    expect(root.className).toContain('lh-spinner--large')
    expect(root.style.width).toBe('32px')
    expect(root.style.height).toBe('32px')
  })

  it('内部渲染 svg 圆环（viewBox 0 0 50 50，stroke 取 currentColor）', () => {
    const { container } = render(<LhSpinner />)
    const svg = container.querySelector('svg.lh-spinner__circle')
    expect(svg).not.toBeNull()
    expect(svg?.getAttribute('viewBox')).toBe('0 0 50 50')
    const circle = svg?.querySelector('circle')
    expect(circle?.getAttribute('stroke')).toBe('currentColor')
    expect(circle?.getAttribute('stroke-width')).toBe('5')
  })

  it('color 落到根元素行内样式，未传时不落 color', () => {
    const { container, rerender } = render(<LhSpinner color="#8f9779" />)
    const root = container.querySelector('.lh-spinner') as HTMLElement
    expect(root.style.color).toBe('rgb(143, 151, 121)')
    rerender(<LhSpinner />)
    expect((container.querySelector('.lh-spinner') as HTMLElement).style.color).toBe('')
  })

  it('纯装饰图形：根元素输出 aria-hidden', () => {
    const { container } = render(<LhSpinner />)
    expect(container.querySelector('.lh-spinner')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('sx 覆盖默认行内样式', () => {
    const { container } = render(<LhSpinner sx={{ w: 48 }} />)
    const root = container.querySelector('.lh-spinner') as HTMLElement
    expect(root.style.width).toBe('48px')
  })
})
