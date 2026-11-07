import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { LhProgress } from '@/components/progress'

describe('LhProgress', () => {
  it('渲染线形进度条与百分比文字', () => {
    const { container } = render(<LhProgress percentage={40} />)
    expect(container.querySelector('.lh-progress')).not.toBeNull()
    expect(container.querySelector('.lh-progress__bar')).not.toBeNull()
    expect(container.querySelector('.lh-progress__bar-inner')).not.toBeNull()
    expect(container.querySelector('.lh-progress__text')).toHaveTextContent('40%')
  })

  it('百分比钳制到 [0, 100]', () => {
    const { container, rerender } = render(<LhProgress percentage={150} />)
    expect(container.querySelector('.lh-progress__text')).toHaveTextContent('100%')
    rerender(<LhProgress percentage={-20} />)
    expect(container.querySelector('.lh-progress__text')).toHaveTextContent('0%')
  })

  it('normal 达 100 自动转 success', () => {
    const { container } = render(<LhProgress percentage={100} />)
    expect(container.querySelector('.lh-progress')?.className).toContain('lh-progress--success')
  })

  it('status 优先于自动转换', () => {
    const { container } = render(<LhProgress percentage={100} status="warning" />)
    expect(container.querySelector('.lh-progress')?.className).toContain('lh-progress--warning')
  })

  it('color 字符串直接作为填充色', () => {
    const { container } = render(<LhProgress percentage={50} color="#123456" />)
    const style = (container.querySelector('.lh-progress__bar-inner') as HTMLElement)?.style
    expect(style?.backgroundColor).toBe('rgb(18, 52, 86)')
  })

  it('format 自定义文字', () => {
    const { container } = render(<LhProgress percentage={50} format={(p) => `已完成 ${p} 步`} />)
    expect(container.querySelector('.lh-progress__text')).toHaveTextContent('已完成 50 步')
  })

  it('showText=false 不渲染文字且根元素带 no-text 修饰', () => {
    const { container } = render(<LhProgress percentage={50} showText={false} />)
    expect(container.querySelector('.lh-progress__text')).toBeNull()
    expect(container.querySelector('.lh-progress')?.className).toContain('lh-progress--no-text')
  })

  it('circle 形态渲染 SVG 与圆心文字', () => {
    const { container } = render(<LhProgress percentage={50} type="circle" />)
    expect(container.querySelector('.lh-progress__circle')).not.toBeNull()
    expect(container.querySelector('.lh-progress__circle-track')).not.toBeNull()
    expect(container.querySelector('.lh-progress__circle-value')).not.toBeNull()
    expect(container.querySelector('.lh-progress__circle-text')).toHaveTextContent('50%')
  })

  it('无障碍属性包：role=progressbar 与值域', () => {
    const { container } = render(<LhProgress percentage={40} />)
    const root = container.querySelector('.lh-progress') as HTMLElement
    expect(root.getAttribute('role')).toBe('progressbar')
    expect(root.getAttribute('aria-valuenow')).toBe('40')
    expect(root.getAttribute('aria-valuemin')).toBe('0')
    expect(root.getAttribute('aria-valuemax')).toBe('100')
  })

  it('sx 转根元素内联样式', () => {
    // sx 契约为缩写 key（mt）；数值按间距刻度（8px 基准）换算，字面 px 传字符串
    const { container } = render(<LhProgress percentage={10} sx={{ mt: '8px' }} />)
    expect((container.querySelector('.lh-progress') as HTMLElement).style.marginTop).toBe('8px')
  })
})
