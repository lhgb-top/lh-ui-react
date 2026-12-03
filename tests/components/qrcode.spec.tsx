import { afterEach, describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { act } from '@testing-library/react'
import { encodeQrcode, qrcodeToSvgPath } from '@lh-ui/share/core/qrcode'
import { LhQrcode } from '@/components/qrcode'

/**
 * 默认几何：短文本（22 字节）→ 自动 v2（每边 25 模块）+ margin 4 → total 33。
 * total 直接由 core 编码结果换算，避免把版本假设写死。
 */
const SHORT_VALUE = 'https://lh-ui.lhgb.top'
const DEFAULT_MARGIN = 4
const AUTO_MATRIX = encodeQrcode(SHORT_VALUE, { margin: DEFAULT_MARGIN })
const AUTO_SIZE = AUTO_MATRIX.size
const AUTO_TOTAL = AUTO_SIZE + DEFAULT_MARGIN * 2

describe('LhQrcode', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认渲染：span.lh-qrcode > svg.__svg > path，viewBox 含静默区', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={SHORT_VALUE} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-qrcode')
    const svg = root.querySelector('svg.lh-qrcode__svg') as SVGSVGElement
    expect(svg).not.toBeNull()
    expect(svg.getAttribute('viewBox')).toBe(`0 0 ${AUTO_TOTAL} ${AUTO_TOTAL}`)
    const path = svg.querySelector('path') as SVGPathElement
    expect(path).not.toBeNull()
    // 路径与 core 编码结果逐字一致（含静默区偏移）
    const expected = encodeQrcode(SHORT_VALUE, { margin: DEFAULT_MARGIN })
    expect(path.getAttribute('d')).toBe(qrcodeToSvgPath(expected))
    expect(path.getAttribute('d')?.length).toBeGreaterThan(0)
  })

  it('value 变化重算：rerender 后 path 随新文本改变', () => {
    let utils: ReturnType<typeof render> | undefined
    act(() => {
      utils = render(<LhQrcode value={SHORT_VALUE} />)
    })
    const before = (utils!.container.querySelector('path') as SVGPathElement).getAttribute('d')
    act(() => {
      utils!.rerender(<LhQrcode value="lh-ui 跨端组件库家族" />)
    })
    const after = (utils!.container.querySelector('path') as SVGPathElement).getAttribute('d')
    expect(after).not.toBe(before)
    expect(after?.length).toBeGreaterThan(0)
  })

  it('level 透传：同文本不同纠错级别矩阵不同', () => {
    let low: HTMLElement | undefined
    act(() => {
      low = render(<LhQrcode value={SHORT_VALUE} level="L" />).container
    })
    let high: HTMLElement | undefined
    act(() => {
      high = render(<LhQrcode value={SHORT_VALUE} level="H" />).container
    })
    const lowPath = (low?.querySelector('path') as SVGPathElement).getAttribute('d')
    const highPath = (high?.querySelector('path') as SVGPathElement).getAttribute('d')
    expect(lowPath).not.toBe(highPath)
  })

  it('version 透传：锁定 v5 → 每边 37 模块，viewBox 45（37 + 2×4）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={SHORT_VALUE} version={5} />).container
    })
    const svg = container?.querySelector('svg.lh-qrcode__svg') as SVGSVGElement
    expect(svg.getAttribute('viewBox')).toBe('0 0 45 45')
  })

  it('margin 透传：margin=8 → viewBox = 矩阵边 + 2×8', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={SHORT_VALUE} margin={8} />).container
    })
    const svg = container?.querySelector('svg.lh-qrcode__svg') as SVGSVGElement
    const marginTotal = AUTO_SIZE + 8 * 2
    expect(svg.getAttribute('viewBox')).toBe(`0 0 ${marginTotal} ${marginTotal}`)
  })

  it('超容量 try/catch 空态：根节点保留，不渲染 svg', () => {
    // v40-H 字节模式上限约 1273 字节，3000 字节必超
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={'a'.repeat(3000)} level="H" />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-qrcode')
    expect(root.querySelector('svg')).toBeNull()
    expect(root.getAttribute('role')).toBe('img')
  })

  it('空 value 空态：无 svg、根节点与无障碍属性保留', () => {
    let empty: HTMLElement | undefined
    act(() => {
      empty = render(<LhQrcode value="" />).container
    })
    const emptyRoot = empty?.firstElementChild as HTMLElement
    expect(emptyRoot).toHaveClass('lh-qrcode')
    expect(emptyRoot.querySelector('svg')).toBeNull()

    let undef: HTMLElement | undefined
    act(() => {
      undef = render(<LhQrcode />).container
    })
    const undefRoot = undef?.firstElementChild as HTMLElement
    expect(undefRoot.querySelector('svg')).toBeNull()
    expect(undefRoot.getAttribute('aria-label')).toBe('二维码')
  })

  it('size 透传：svg 宽高属性 = 160', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={SHORT_VALUE} size={160} />).container
    })
    const svg = container?.querySelector('svg.lh-qrcode__svg') as SVGSVGElement
    expect(svg.getAttribute('width')).toBe('160')
    expect(svg.getAttribute('height')).toBe('160')
  })

  it('默认 size 120', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={SHORT_VALUE} />).container
    })
    const svg = container?.querySelector('svg.lh-qrcode__svg') as SVGSVGElement
    expect(svg.getAttribute('width')).toBe('120')
    expect(svg.getAttribute('height')).toBe('120')
  })

  it('color 透传：path fill 属性直传', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={SHORT_VALUE} color="#E4007E" />).container
    })
    const path = container?.querySelector('path') as SVGPathElement
    expect(path.getAttribute('fill')).toBe('#E4007E')
  })

  it('color 未传：path 无 fill 属性，走内联样式令牌兜底', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={SHORT_VALUE} />).container
    })
    const path = container?.querySelector('path') as SVGPathElement
    expect(path.getAttribute('fill')).toBeNull()
    expect(path.style.fill).toContain('var(--lh-text-primary')
  })

  it('bgColor 透传：渲染背景 rect；未传不渲染', () => {
    let withBg: HTMLElement | undefined
    act(() => {
      withBg = render(<LhQrcode value={SHORT_VALUE} bgColor="#F2F3F5" />).container
    })
    const rect = withBg?.querySelector('rect') as SVGRectElement
    expect(rect).not.toBeNull()
    expect(rect.getAttribute('width')).toBe(`${AUTO_TOTAL}`)
    expect(rect.getAttribute('height')).toBe(`${AUTO_TOTAL}`)
    expect(rect.getAttribute('fill')).toBe('#F2F3F5')

    let noBg: HTMLElement | undefined
    act(() => {
      noBg = render(<LhQrcode value={SHORT_VALUE} />).container
    })
    expect(noBg?.querySelector('rect')).toBeNull()
  })

  it('无障碍属性：role=img + aria-label=编码文本', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={SHORT_VALUE} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.getAttribute('role')).toBe('img')
    expect(root.getAttribute('aria-label')).toBe(SHORT_VALUE)
  })

  it('幂等：同 props 重复渲染 path 一致', () => {
    let utils: ReturnType<typeof render> | undefined
    act(() => {
      utils = render(<LhQrcode value={SHORT_VALUE} />)
    })
    const before = (utils!.container.querySelector('path') as SVGPathElement).getAttribute('d')
    act(() => {
      utils!.rerender(<LhQrcode value={SHORT_VALUE} />)
    })
    const after = (utils!.container.querySelector('path') as SVGPathElement).getAttribute('d')
    expect(after).toBe(before)
  })

  it('sx 透传为根内联样式', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={SHORT_VALUE} sx={{ mt: '8px' }} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.style.marginTop).toBe('8px')
  })

  it('纯展示：无事件回调挂在 DOM 上', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhQrcode value={SHORT_VALUE} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.onclick).toBeNull()
  })
})
