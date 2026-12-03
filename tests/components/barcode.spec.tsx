import { afterEach, describe, expect, it } from 'vitest'
import { render, act } from '@testing-library/react'
import {
  barcodeToSvgPath,
  countBarcodeDarkModules,
  encodeBarcode,
} from '@lh-ui/share/core/barcode'
import { LhBarcode } from '@/components/barcode'

const CODE128_VALUE = '1234567890'
const DEFAULT_MARGIN = 10
const CODE128_RESULT = encodeBarcode(CODE128_VALUE, { margin: DEFAULT_MARGIN })

describe('LhBarcode', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认 CODE128 渲染：span.lh-barcode > svg.__svg > path，viewBox 含静区', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhBarcode value={CODE128_VALUE} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-barcode')
    const svg = root.querySelector('svg.lh-barcode__svg') as SVGSVGElement
    expect(svg).not.toBeNull()
    // viewBox 高度 1（模块位坐标系），preserveAspectRatio=none 让条按 height 拉伸
    expect(svg.getAttribute('viewBox')).toBe(`0 0 ${CODE128_RESULT.modules} 1`)
    expect(svg.getAttribute('preserveAspectRatio')).toBe('none')
    const path = svg.querySelector('path') as SVGPathElement
    expect(path).not.toBeNull()
    // 路径与 core 编码结果逐字一致
    expect(path.getAttribute('d')).toBe(barcodeToSvgPath(CODE128_RESULT))
    expect(path.getAttribute('d')?.length).toBeGreaterThan(0)
  })

  it('value 变化重算：rerender 后 path 随新文本改变', () => {
    let utils: ReturnType<typeof render> | undefined
    act(() => {
      utils = render(<LhBarcode value={CODE128_VALUE} />)
    })
    const before = (
      utils!.container.querySelector('path') as SVGPathElement
    ).getAttribute('d')
    act(() => {
      utils!.rerender(<LhBarcode value="ABC-987" />)
    })
    const after = (
      utils!.container.querySelector('path') as SVGPathElement
    ).getAttribute('d')
    expect(after).not.toBe(before)
    expect(after?.length).toBeGreaterThan(0)
  })

  it('EAN13：12 位输入自动补校验位，text 为 13 位数字', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhBarcode value="690123456789" type="EAN13" showText />).container
    })
    const result = encodeBarcode('690123456789', { type: 'EAN13', margin: DEFAULT_MARGIN })
    expect(result.text).toHaveLength(13)
    expect(container?.querySelector('.lh-barcode__text')).toHaveTextContent(result.text)
    const svg = container?.querySelector('svg') as SVGSVGElement
    expect(svg.getAttribute('viewBox')).toBe(`0 0 ${result.modules} 1`)
    // EAN13 与 CODE128 模块数不同（制式差异）
    expect(result.modules).not.toBe(CODE128_RESULT.modules)
  })

  it('EAN13 校验位不匹配：降级空态（根节点保留，不渲染 svg）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhBarcode value="6901234567890" type="EAN13" />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-barcode')
    expect(root.querySelector('svg')).toBeNull()
    expect(root.getAttribute('role')).toBe('img')
  })

  it('CODE128 含中文（超 ASCII）：空态，根节点与无障碍属性保留', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhBarcode value="lh-ui 组件库" />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.querySelector('svg')).toBeNull()
    expect(root.getAttribute('role')).toBe('img')
    // 无障碍名称基于编码内容本身（编码失败不等于无内容）
    expect(root.getAttribute('aria-label')).toBe('条形码：lh-ui 组件库')
  })

  it('空 value 空态：无 svg', () => {
    let empty: HTMLElement | undefined
    act(() => {
      empty = render(<LhBarcode value="" />).container
    })
    expect(empty?.firstElementChild?.querySelector('svg')).toBeNull()
  })

  it('height 透传：svg 高度属性 = 80，默认 64', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhBarcode value={CODE128_VALUE} height={80} />).container
    })
    const svg = container?.querySelector('svg') as SVGSVGElement
    expect(svg.getAttribute('height')).toBe('80')

    let def: HTMLElement | undefined
    act(() => {
      def = render(<LhBarcode value={CODE128_VALUE} />).container
    })
    expect(def?.querySelector('svg')?.getAttribute('height')).toBe('64')
  })

  it('margin 透传：modules = 编码位 + 2×margin', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhBarcode value={CODE128_VALUE} margin={4} />).container
    })
    const result = encodeBarcode(CODE128_VALUE, { margin: 4 })
    const svg = container?.querySelector('svg') as SVGSVGElement
    expect(svg.getAttribute('viewBox')).toBe(`0 0 ${result.modules} 1`)
    expect(result.modules).toBe(result.bits.length)
  })

  it('showText：CODE128 渲染原文，默认不渲染 __text', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhBarcode value={CODE128_VALUE} />).container
    })
    expect(container?.querySelector('.lh-barcode__text')).toBeNull()

    let withText: HTMLElement | undefined
    act(() => {
      withText = render(<LhBarcode value={CODE128_VALUE} showText />).container
    })
    expect(withText?.querySelector('.lh-barcode__text')).toHaveTextContent(CODE128_VALUE)
  })

  it('color 透传：path fill 属性直传；未传走内联样式令牌兜底', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhBarcode value={CODE128_VALUE} color="#E4007E" />).container
    })
    const path = container?.querySelector('path') as SVGPathElement
    expect(path.getAttribute('fill')).toBe('#E4007E')

    let def: HTMLElement | undefined
    act(() => {
      def = render(<LhBarcode value={CODE128_VALUE} />).container
    })
    const defPath = def?.querySelector('path') as SVGPathElement
    expect(defPath.getAttribute('fill')).toBeNull()
    expect(defPath.style.fill).toContain('var(--lh-text-primary')
  })

  it('bgColor 透传：渲染背景 rect；未传不渲染', () => {
    let withBg: HTMLElement | undefined
    act(() => {
      withBg = render(<LhBarcode value={CODE128_VALUE} bgColor="#F2F3F5" />).container
    })
    const rect = withBg?.querySelector('rect') as SVGRectElement
    expect(rect).not.toBeNull()
    expect(rect.getAttribute('width')).toBe(`${CODE128_RESULT.modules}`)
    expect(rect.getAttribute('fill')).toBe('#F2F3F5')

    let noBg: HTMLElement | undefined
    act(() => {
      noBg = render(<LhBarcode value={CODE128_VALUE} />).container
    })
    expect(noBg?.querySelector('rect')).toBeNull()
  })

  it('无障碍：role=img + aria-label=「条形码：<value>」', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhBarcode value={CODE128_VALUE} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.getAttribute('role')).toBe('img')
    expect(root.getAttribute('aria-label')).toBe(`条形码：${CODE128_VALUE}`)
  })

  it('深色条模块数与 core 统计一致（bits 求和）', () => {
    expect(countBarcodeDarkModules(CODE128_RESULT)).toBe(
      CODE128_RESULT.bits.reduce((acc, b) => acc + b, 0),
    )
    expect(countBarcodeDarkModules(CODE128_RESULT)).toBeGreaterThan(0)
  })
})
