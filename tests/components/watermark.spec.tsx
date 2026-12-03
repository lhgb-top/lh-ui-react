import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { act } from '@testing-library/react'
import { LhWatermark } from '@/components/watermark'

/** jsdom 无 canvas 实现：桩 getContext / toDataURL */
function mockCanvas(): void {
  const ctx = {
    font: '',
    fillStyle: '',
    textAlign: '',
    textBaseline: '',
    translate: vi.fn(),
    rotate: vi.fn(),
    fillText: vi.fn(),
    drawImage: vi.fn(),
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,MOCK')
}

describe('LhWatermark', () => {
  beforeEach(() => {
    mockCanvas()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('渲染根类名 + 水印层（content 模式）', () => {
    const { container } = render(<LhWatermark content="家印" />)
    expect(container.firstChild).toHaveClass('lh-watermark')
    const layer = container.querySelector('.lh-watermark__layer')
    expect(layer).not.toBeNull()
    expect(layer?.getAttribute('aria-hidden')).toBe('true')
    expect(container.firstElementChild?.getAttribute('aria-label')).toBe('水印')
  })

  it('content 模式：生成 dataURL 背景图 + 平铺样式', async () => {
    let container: HTMLElement | undefined
    await act(async () => {
      const rendered = render(<LhWatermark content={'lh-ui\n家印'} fontSize={16} />)
      container = rendered.container
    })
    const layer = container?.querySelector('.lh-watermark__layer') as HTMLElement
    expect(layer.style.backgroundImage).toBe('url("data:image/png;base64,MOCK")')
    expect(layer.style.backgroundRepeat).toBe('repeat')
    expect(layer.style.opacity).toBe('0.15')
    expect(layer.style.backgroundSize).toContain('px')
  })

  it('gapY 未传取 gapX：平铺偏移对齐', async () => {
    let container: HTMLElement | undefined
    await act(async () => {
      const rendered = render(<LhWatermark content="家印" gapX={120} />)
      container = rendered.container
    })
    const layer = container?.querySelector('.lh-watermark__layer') as HTMLElement
    expect(layer.style.backgroundPosition).toBe('60px 60px')
  })

  it('disabled：不渲染水印层 + --disabled 修饰', () => {
    const { container } = render(<LhWatermark content="家印" disabled />)
    expect(container.querySelector('.lh-watermark__layer')).toBeNull()
    expect(container.firstChild).toHaveClass('lh-watermark--disabled')
  })

  it('内容 / 图片均未传：不渲染水印层', () => {
    const { container } = render(<LhWatermark />)
    expect(container.querySelector('.lh-watermark__layer')).toBeNull()
  })

  it('image 优先于 content（有 image 即渲染）', () => {
    const { container } = render(<LhWatermark image="logo.png" />)
    expect(container.querySelector('.lh-watermark__layer')).not.toBeNull()
  })

  it('fullscreen：根节点 fixed 定位修饰', () => {
    const { container } = render(<LhWatermark content="家印" fullscreen />)
    expect(container.firstChild).toHaveClass('lh-watermark--fullscreen')
  })

  it('自定义 opacity / zIndex 透传到层样式', async () => {
    let container: HTMLElement | undefined
    await act(async () => {
      const rendered = render(<LhWatermark content="家印" opacity={0.5} zIndex={200} />)
      container = rendered.container
    })
    const layer = container?.querySelector('.lh-watermark__layer') as HTMLElement
    expect(layer.style.opacity).toBe('0.5')
    expect(layer.style.zIndex).toBe('200')
  })

  it('children 透传（水印叠加其上）', () => {
    const { container } = render(
      <LhWatermark content="家印">
        <div className="protected">受保护内容</div>
      </LhWatermark>,
    )
    expect(container.querySelector('.protected')?.textContent).toBe('受保护内容')
  })

  it('props 变化后重新生成 url（effect 驱动）', async () => {
    const { container, rerender } = render(<LhWatermark content="家印" />)
    await act(async () => {})
    expect(container.querySelector('.lh-watermark__layer')).not.toBeNull()
    await act(async () => {
      rerender(<LhWatermark content="新水印" />)
    })
    const layer = container.querySelector('.lh-watermark__layer') as HTMLElement
    expect(layer.style.backgroundImage).toContain('data:image/png')
  })
})
