import { afterEach, describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { act } from '@testing-library/react'
import { getCircleCircumference } from '@lh-ui/share/core/circle-progress'
import { LhCircleProgress } from '@/components/circle-progress'

/** 默认几何：size 120 / strokeWidth 6 → r 57、cx=cy 60 */
const DEFAULT_SIZE = 120
const DEFAULT_STROKE = 6
const DEFAULT_RADIUS = (DEFAULT_SIZE - DEFAULT_STROKE) / 2
const DEFAULT_CIRCUMFERENCE = getCircleCircumference(DEFAULT_SIZE, DEFAULT_STROKE)

describe('LhCircleProgress', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认渲染：svg 结构 + r/cx/cy/viewBox + 双 circle', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-circle-progress')
    const svg = root.querySelector('svg.lh-circle-progress__svg') as SVGSVGElement
    expect(svg).not.toBeNull()
    expect(svg.getAttribute('width')).toBe(`${DEFAULT_SIZE}`)
    expect(svg.getAttribute('height')).toBe(`${DEFAULT_SIZE}`)
    expect(svg.getAttribute('viewBox')).toBe(`0 0 ${DEFAULT_SIZE} ${DEFAULT_SIZE}`)
    const circles = svg.querySelectorAll('circle')
    expect(circles).toHaveLength(2)
    expect(circles[0]).toHaveClass('lh-circle-progress__track')
    expect(circles[1]).toHaveClass('lh-circle-progress__arc')
    for (const circle of circles) {
      expect(circle.getAttribute('cx')).toBe(`${DEFAULT_SIZE / 2}`)
      expect(circle.getAttribute('cy')).toBe(`${DEFAULT_SIZE / 2}`)
      expect(circle.getAttribute('r')).toBe(`${DEFAULT_RADIUS}`)
      expect(circle.getAttribute('fill')).toBe('none')
      expect(circle.getAttribute('stroke-width')).toBe(`${DEFAULT_STROKE}`)
    }
  })

  it('dasharray：可见长度 = 周长 × 百分比', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} />).container
    })
    const arc = container?.querySelector('circle.lh-circle-progress__arc') as SVGCircleElement
    const visible = (DEFAULT_CIRCUMFERENCE * 50) / 100
    expect(arc.getAttribute('stroke-dasharray')).toBe(`${visible} ${DEFAULT_CIRCUMFERENCE}`)
    expect(arc.getAttribute('stroke-dashoffset')).toBe('0')
  })

  it('越界钳制：> 100 取 100、< 0 取 0（aria-valuenow 与 dasharray 同口径）', () => {
    let over: HTMLElement | undefined
    act(() => {
      over = render(<LhCircleProgress modelValue={150} />).container
    })
    const overArc = over?.querySelector('circle.lh-circle-progress__arc') as SVGCircleElement
    expect(overArc.getAttribute('stroke-dasharray')).toBe(
      `${DEFAULT_CIRCUMFERENCE} ${DEFAULT_CIRCUMFERENCE}`,
    )
    expect(over?.firstElementChild?.getAttribute('aria-valuenow')).toBe('100')

    let under: HTMLElement | undefined
    act(() => {
      under = render(<LhCircleProgress modelValue={-20} />).container
    })
    const underArc = under?.querySelector('circle.lh-circle-progress__arc') as SVGCircleElement
    expect(underArc.getAttribute('stroke-dasharray')).toBe(`0 ${DEFAULT_CIRCUMFERENCE}`)
    expect(under?.firstElementChild?.getAttribute('aria-valuenow')).toBe('0')
  })

  it('默认文案：取整百分号', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={66.6} />).container
    })
    const text = container?.querySelector('.lh-circle-progress__text') as HTMLElement
    expect(text.textContent).toBe('67%')
  })

  it('clockwise=false：svg 内联 transform 追加 scaleX(-1)', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} clockwise={false} />).container
    })
    const svg = container?.querySelector('svg.lh-circle-progress__svg') as SVGSVGElement
    expect(svg.style.transform).toContain('rotate(-90deg)')
    expect(svg.style.transform).toContain('scaleX(-1)')
  })

  it('clockwise 默认 true：transform 只有 rotate，无 scaleX', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} />).container
    })
    const svg = container?.querySelector('svg.lh-circle-progress__svg') as SVGSVGElement
    expect(svg.style.transform).toContain('rotate(-90deg)')
    expect(svg.style.transform).not.toContain('scaleX')
  })

  it('startAngle 旋转：90 度时 rotate(0deg)', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} startAngle={90} />).container
    })
    const svg = container?.querySelector('svg.lh-circle-progress__svg') as SVGSVGElement
    expect(svg.style.transform).toContain('rotate(0deg)')
  })

  it('单色 color：arc 直传 stroke 属性', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} color="#E4007E" />).container
    })
    const arc = container?.querySelector('circle.lh-circle-progress__arc') as SVGCircleElement
    expect(arc.getAttribute('stroke')).toBe('#E4007E')
    // 单色不渲染渐变定义
    expect(container?.querySelector('defs')).toBeNull()
  })

  it('渐变 color：渲染 linearGradient + stops，arc 引用 url(#id)', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhCircleProgress modelValue={50} color={['#2B4C7C', '#E4007E']} />,
      ).container
    })
    const gradient = container?.querySelector(
      'defs linearGradient',
    ) as SVGLinearGradientElement
    expect(gradient).not.toBeNull()
    const id = gradient.getAttribute('id') as string
    expect(id).toMatch(/^lh-circle-progress-/)
    const stops = gradient.querySelectorAll('stop')
    expect(stops).toHaveLength(2)
    expect(stops[0].getAttribute('offset')).toBe('0%')
    expect(stops[0].getAttribute('stop-color')).toBe('#2B4C7C')
    expect(stops[1].getAttribute('offset')).toBe('100%')
    expect(stops[1].getAttribute('stop-color')).toBe('#E4007E')
    const arc = container?.querySelector('circle.lh-circle-progress__arc') as SVGCircleElement
    expect(arc.getAttribute('stroke')).toBe(`url(#${id})`)
  })

  it('渐变实例间 id 唯一（useId 隔离）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <div>
          <LhCircleProgress modelValue={10} color={['#2B4C7C', '#E4007E']} />
          <LhCircleProgress modelValue={20} color={['#2B4C7C', '#E4007E']} />
        </div>,
      ).container
    })
    const ids = Array.from(container?.querySelectorAll('defs linearGradient') ?? []).map(
      (g) => g.getAttribute('id') as string,
    )
    expect(ids).toHaveLength(2)
    expect(ids[0]).not.toBe(ids[1])
  })

  it('showText=false：根加 --no-text 且不渲染文案节点', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} showText={false} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-circle-progress', 'lh-circle-progress--no-text')
    expect(root.querySelector('.lh-circle-progress__text')).toBeNull()
  })

  it('format：自定义文案', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhCircleProgress modelValue={42} format={(v) => `${v} / 100 分`} />,
      ).container
    })
    const text = container?.querySelector('.lh-circle-progress__text') as HTMLElement
    expect(text.textContent).toBe('42 / 100 分')
  })

  it('children 覆盖默认文案（对齐默认插槽语义）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhCircleProgress modelValue={50}>
          <em className="custom-text">自定义</em>
        </LhCircleProgress>,
      ).container
    })
    const text = container?.querySelector('.lh-circle-progress__text') as HTMLElement
    const em = text.querySelector('em.custom-text') as HTMLElement
    expect(em).not.toBeNull()
    expect(em.textContent).toBe('自定义')
    // 默认百分比文案被覆盖
    expect(text.textContent).not.toContain('50%')
  })

  it('trackColor 透传到轨道 circle 内联样式', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhCircleProgress modelValue={50} trackColor="rgb(237, 232, 224)" />,
      ).container
    })
    const track = container?.querySelector(
      'circle.lh-circle-progress__track',
    ) as SVGCircleElement
    // jsdom 下 SVG presentation 属性读 style 需走 cssText
    expect(track.getAttribute('style') ?? '').toContain('rgb(237, 232, 224)')
  })

  it('trackColor 未传：轨道不加内联样式（走样式表令牌兜底）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} />).container
    })
    const track = container?.querySelector(
      'circle.lh-circle-progress__track',
    ) as SVGCircleElement
    expect(track.getAttribute('style')).toBeNull()
  })

  it('linecap 透传到 arc（默认 round）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} />).container
    })
    const arc = container?.querySelector('circle.lh-circle-progress__arc') as SVGCircleElement
    expect(arc.getAttribute('stroke-linecap')).toBe('round')

    let butt: HTMLElement | undefined
    act(() => {
      butt = render(<LhCircleProgress modelValue={50} linecap="butt" />).container
    })
    const buttArc = butt?.querySelector(
      'circle.lh-circle-progress__arc',
    ) as SVGCircleElement
    expect(buttArc.getAttribute('stroke-linecap')).toBe('butt')
  })

  it('size / strokeWidth 自定义：svg 尺寸、半径、dasharray 随动', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhCircleProgress modelValue={100} size={80} strokeWidth={4} />,
      ).container
    })
    const svg = container?.querySelector('svg.lh-circle-progress__svg') as SVGSVGElement
    expect(svg.getAttribute('width')).toBe('80')
    expect(svg.getAttribute('viewBox')).toBe('0 0 80 80')
    const arc = container?.querySelector('circle.lh-circle-progress__arc') as SVGCircleElement
    expect(arc.getAttribute('r')).toBe('38')
    const circumference = getCircleCircumference(80, 4)
    expect(arc.getAttribute('stroke-dasharray')).toBe(`${circumference} ${circumference}`)
  })

  it('无障碍属性：role=progressbar + 值域 + label + valuetext', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhCircleProgress modelValue={70} label="上传进度" />,
      ).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.getAttribute('role')).toBe('progressbar')
    expect(root.getAttribute('aria-valuenow')).toBe('70')
    expect(root.getAttribute('aria-valuemin')).toBe('0')
    expect(root.getAttribute('aria-valuemax')).toBe('100')
    expect(root.getAttribute('aria-label')).toBe('上传进度')
    expect(root.getAttribute('aria-valuetext')).toBe('70%')
  })

  it('sx 透传为根内联样式', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} sx={{ mt: '8px' }} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.style.marginTop).toBe('8px')
  })

  it('纯受控：无事件回调挂在 DOM 上', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhCircleProgress modelValue={50} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.onclick).toBeNull()
  })
})
