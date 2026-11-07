import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, act } from '@testing-library/react'
import { LhAffix } from '@/components/affix'

/** 可变几何持有者：测试内改 top / bottom 模拟滚动，rect 与 offset 尺寸随它取值 */
interface GeometryHolder {
  top: number
  bottom: number
}

/**
 * jsdom 无布局引擎：getBoundingClientRect 一律全 0、offsetWidth / offsetHeight 一律 0。
 * 用 HTMLElement 原型 spy 注入几何值（afterEach 统一还原），占位元素才能参与越界判定。
 */
function mockGeometry(holder: GeometryHolder, width = 320, height = 48) {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    () =>
      ({
        top: holder.top,
        bottom: holder.bottom,
        left: 0,
        right: width,
        width,
        height,
        x: 0,
        y: holder.top,
        toJSON: () => ({}),
      }) as DOMRect,
  )
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(width)
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(height)
}

/** 供 IO 分支测试用的最小 IntersectionObserver 替身（记录回调与被观察元素） */
class FakeIntersectionObserver {
  callback: IntersectionObserverCallback
  observed: Element[] = []

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
  }

  observe(target: Element) {
    this.observed.push(target)
  }

  disconnect() {
    this.observed = []
  }

  unobserve(target: Element) {
    this.observed = this.observed.filter((el) => el !== target)
  }

  takeRecords(): IntersectionObserverEntry[] {
    return []
  }
}

/** 留档实例的替身子类：构造即推入 observers，供测试断言与手动触发回调 */
function makeRecordingObserverClass(observers: FakeIntersectionObserver[]) {
  return class RecordingObserver extends FakeIntersectionObserver {
    constructor(callback: IntersectionObserverCallback) {
      super(callback)
      observers.push(this)
    }
  }
}

describe('LhAffix', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('默认未固定：渲染占位元素与 lh-affix 根元素，占位不撑高', () => {
    // 不注入几何：jsdom 全 0 rect → rect.top(0) < offsetTop(0) 不成立 → 未固定
    const { container } = render(
      <LhAffix>
        <span>固钉内容</span>
      </LhAffix>,
    )
    const placeholder = container.querySelector('.lh-affix-placeholder') as HTMLElement
    expect(placeholder).not.toBeNull()
    expect(placeholder.style.height).toBe('')
    const affix = container.querySelector('.lh-affix') as HTMLElement
    expect(affix.className).toBe('lh-affix')
    expect(affix.textContent).toContain('固钉内容')
  })

  it('offsetTop 命中时挂载即吸顶：fixed 定位 + 等宽 + 占位撑高 + onChange(true)', () => {
    // 占位 rect.top 视为 0（jsdom 默认全 0 rect），offsetTop=8 → 0 < 8 → 挂载即固定
    mockGeometry({ top: 0, bottom: 48 })
    const onChange = vi.fn()
    const { container } = render(
      <LhAffix offsetTop={8} onChange={onChange}>
        <span>吸顶</span>
      </LhAffix>,
    )
    const affix = container.querySelector('.lh-affix') as HTMLElement
    expect(affix.className).toContain('lh-affix--fixed')
    expect(affix.style.position).toBe('fixed')
    expect(affix.style.top).toBe('8px')
    // 固定元素等宽于翻转瞬间的占位宽度
    expect(affix.style.width).toBe('320px')
    // 占位以捕获高度撑住文档流，防布局跳动
    const placeholder = container.querySelector('.lh-affix-placeholder') as HTMLElement
    expect(placeholder.style.height).toBe('48px')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('滚动越界进入吸顶、滚回退出（每次翻转只抛一次 onChange）', () => {
    const holder: GeometryHolder = { top: 200, bottom: 248 }
    mockGeometry(holder)
    const onChange = vi.fn()
    const { container } = render(<LhAffix offsetTop={100} onChange={onChange} />)
    expect(container.querySelector('.lh-affix')?.className).not.toContain('lh-affix--fixed')

    holder.top = 50
    holder.bottom = 98
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(container.querySelector('.lh-affix')?.className).toContain('lh-affix--fixed')

    holder.top = 200
    holder.bottom = 248
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(container.querySelector('.lh-affix')?.className).not.toContain('lh-affix--fixed')
    expect(onChange.mock.calls).toEqual([[true], [false]])
  })

  it('offsetBottom 吸底（优先于 offsetTop）：bottom 定位、top 置 auto', () => {
    // jsdom 视口高 768：占位底边 100 未越过 768 - 60 = 708 → 未固定
    const holder: GeometryHolder = { top: 52, bottom: 100 }
    mockGeometry(holder)
    const onChange = vi.fn()
    const { container } = render(<LhAffix offsetBottom={60} onChange={onChange} />)
    expect(container.querySelector('.lh-affix')?.className).not.toContain('lh-affix--fixed')

    holder.top = 672
    holder.bottom = 720
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    const affix = container.querySelector('.lh-affix') as HTMLElement
    expect(affix.className).toContain('lh-affix--fixed')
    expect(affix.style.position).toBe('fixed')
    expect(affix.style.bottom).toBe('60px')
    expect(affix.style.top).toBe('auto')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('target 指向滚动容器：容器滚动触发重算（默认视口不误触发）', () => {
    const holder: GeometryHolder = { top: 200, bottom: 248 }
    mockGeometry(holder)
    const { container } = render(
      <>
        <div id="affix-scroll-area" />
        <LhAffix target="#affix-scroll-area" offsetTop={100} />
      </>,
    )
    expect(container.querySelector('.lh-affix')?.className).not.toContain('lh-affix--fixed')

    // window 滚动不触发（监听挂在指定容器上）
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(container.querySelector('.lh-affix')?.className).not.toContain('lh-affix--fixed')

    // 容器滚动触发重算并翻转
    const area = container.querySelector('#affix-scroll-area') as HTMLElement
    holder.top = 50
    holder.bottom = 98
    act(() => {
      area.dispatchEvent(new Event('scroll'))
    })
    expect(container.querySelector('.lh-affix')?.className).toContain('lh-affix--fixed')
  })

  it('卸载后移除 scroll / resize 监听：翻转不再触发 onChange', () => {
    const holder: GeometryHolder = { top: 200, bottom: 248 }
    mockGeometry(holder)
    const onChange = vi.fn()
    const { unmount } = render(<LhAffix offsetTop={100} onChange={onChange} />)
    unmount()
    holder.top = 50
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('环境有 IntersectionObserver 时观察占位元素，IO 回调驱动重算', () => {
    const holder: GeometryHolder = { top: 200, bottom: 248 }
    mockGeometry(holder)
    const observers: FakeIntersectionObserver[] = []
    vi.stubGlobal('IntersectionObserver', makeRecordingObserverClass(observers))

    const { container, unmount } = render(<LhAffix offsetTop={100} />)
    const placeholder = container.querySelector('.lh-affix-placeholder') as Element
    expect(observers).toHaveLength(1)
    expect(observers[0].observed).toContain(placeholder)

    // IO 回调驱动越界重算
    holder.top = 50
    holder.bottom = 98
    act(() => {
      observers[0].callback([], observers[0] as unknown as IntersectionObserver)
    })
    expect(container.querySelector('.lh-affix')?.className).toContain('lh-affix--fixed')

    // 卸载即断开观察
    unmount()
    expect(observers[0].observed).toHaveLength(0)
  })

  it('sx 快速布局属性透传到固定元素（非固定态同样生效）', () => {
    const { container } = render(<LhAffix sx={{ mt: 2 }} />)
    const affix = container.querySelector('.lh-affix') as HTMLElement
    expect(affix.style.marginTop).toBe('16px')
  })

  it('ref 转发到内层 lh-affix 根元素', () => {
    const ref = { current: null as HTMLDivElement | null }
    render(<LhAffix ref={ref} />)
    expect(ref.current?.className).toBe('lh-affix')
  })
})
