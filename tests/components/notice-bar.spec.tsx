import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { noticeRollDurationMs, shouldRollNotice } from '@lh-ui/share/core/notice-bar'
import { LhNoticeBar } from '@/components/notice-bar'

describe('LhNoticeBar', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认渲染：div.lh-notice-bar + __viewport > __content 文本', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNoticeBar text="这是一条公告消息" />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-notice-bar', 'lh-notice-bar--rollable')
    expect(root.querySelector('.lh-notice-bar__viewport')).not.toBeNull()
    expect(root.querySelector('.lh-notice-bar__content')).toHaveTextContent('这是一条公告消息')
  })

  it('mode=none：不加 --rollable，内容静态展示', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNoticeBar text="静止公告" mode="none" />).container
    })
    expect(container?.firstElementChild).not.toHaveClass('lh-notice-bar--rollable')
    expect(container?.querySelector('.lh-notice-bar__content')).toHaveTextContent('静止公告')
  })

  it('无障碍：aria-label 兜底与 label 覆盖', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNoticeBar text="公告" />).container
    })
    expect(container?.firstElementChild?.getAttribute('aria-label')).toBe('lh-notice-bar')

    let labeled: HTMLElement | undefined
    act(() => {
      labeled = render(<LhNoticeBar text="公告" label="系统公告" />).container
    })
    expect(labeled?.firstElementChild?.getAttribute('aria-label')).toBe('系统公告')
  })

  it('closeable：渲染 __close 按钮，点击抛 onClose 后不再渲染', () => {
    const onClose = vi.fn()
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNoticeBar text="可关闭公告" closeable onClose={onClose} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-notice-bar--closeable')
    const close = root.querySelector('.lh-notice-bar__close') as HTMLButtonElement
    expect(close).not.toBeNull()
    expect(close.getAttribute('aria-label')).toBe('关闭')
    act(() => {
      fireEvent.click(close)
    })
    expect(onClose).toHaveBeenCalledOnce()
    expect(container?.firstElementChild).toBeNull()
  })

  it('leftIcon：渲染对应图标（aria 承载「公告」语义）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNoticeBar text="带图标公告" leftIcon="star" />).container
    })
    const icon = container?.querySelector('.lh-notice-bar__icon') as HTMLElement
    expect(icon).not.toBeNull()
    // 图标类名在 span 自身（lh-icon + lh-icon--star + 通告图标类）
    expect(icon).toHaveClass('lh-icon', 'lh-icon--star')
    // 通告图标承载语义：不走 aria-hidden
    expect(icon.getAttribute('aria-hidden')).toBeNull()
  })

  it('空文案不渲染', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNoticeBar />).container
    })
    expect(container?.firstElementChild).toBeNull()
  })

  it('点击内容区抛 onReplay（重播入口）', () => {
    const onReplay = vi.fn()
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNoticeBar text="点击重播" onReplay={onReplay} />).container
    })
    const viewport = container?.querySelector('.lh-notice-bar__viewport') as HTMLElement
    act(() => {
      fireEvent.click(viewport)
    })
    expect(onReplay).toHaveBeenCalledOnce()
  })

  it('sx 透传为根内联样式', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNoticeBar text="t" sx={{ mt: '8px' }} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.style.marginTop).toBe('8px')
  })

  it('滚动几何走 core 纯函数：shouldRollNotice / noticeRollDurationMs 换算', () => {
    // mode=none 不滚；溢出才滚；容器未知按溢出处理
    expect(shouldRollNotice('none', 200, 100)).toBe(false)
    expect(shouldRollNotice('roll', 100, 200)).toBe(false)
    expect(shouldRollNotice('roll', 200, 100)).toBe(true)
    // 时长 = (内容宽 + 容器宽) / 速率，speed 非法回退默认 60 px/s
    expect(noticeRollDurationMs(200, 100, 60)).toBe(Math.ceil((300 / 60) * 1000))
    expect(noticeRollDurationMs(200, 100, 0)).toBe(Math.ceil((300 / 60) * 1000))
  })

  it('jsdom 无布局（宽度为 0）：不进入滚动分支，位移保持干净', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNoticeBar text="短文本" mode="roll" />).container
    })
    const content = container?.querySelector('.lh-notice-bar__content') as HTMLElement
    expect(content.style.transform).toBe('')
    expect(container?.firstElementChild).toHaveClass('lh-notice-bar--rollable')
  })
})
