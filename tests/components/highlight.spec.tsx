import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { act } from '@testing-library/react'
import { LhHighlight } from '@/components/highlight'

const content = 'lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发'

describe('LhHighlight', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认分段渲染：普通文本与 mark 交替', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhHighlight content={content} keywords="跨端" />).container
    })
    expect(container?.firstElementChild).toHaveClass('lh-highlight')
    const root = container?.firstElementChild as HTMLElement
    expect(root.querySelectorAll('mark.lh-highlight__mark')).toHaveLength(1)
    expect(root.querySelector('mark')?.textContent).toBe('跨端')
    expect(root.textContent).toBe(content)
  })

  it('大小写归一（默认）：关键词小写也能命中大写原文', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhHighlight content={content} keywords="lh-ui" />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.querySelectorAll('mark')).toHaveLength(1)
    expect(root.querySelector('mark')?.textContent).toBe('lh-ui')
  })

  it('caseSensitive：大小写敏感时严格按字面匹配', () => {
    let hit: HTMLElement | undefined
    act(() => {
      hit = render(
        <LhHighlight content={content} keywords="lh-ui" caseSensitive />,
      ).container
    })
    const hitRoot = hit?.firstElementChild as HTMLElement
    // 字面完全一致才命中
    expect(hitRoot.querySelectorAll('mark')).toHaveLength(1)
    expect(hitRoot.querySelector('mark')?.textContent).toBe('lh-ui')

    let noHit: HTMLElement | undefined
    act(() => {
      noHit = render(
        <LhHighlight content={content} keywords="LH-UI" caseSensitive />,
      ).container
    })
    const plainRoot = noHit?.firstElementChild as HTMLElement
    // 大小写敏感下异形写法不命中，整段无命中
    expect(plainRoot.querySelectorAll('mark')).toHaveLength(0)
    expect(plainRoot).toHaveClass('lh-highlight--plain')
  })

  it('多关键词：同位置重叠词取最长匹配', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhHighlight content="lh-ui 组件库" keywords={['lh', 'lh-ui']} />,
      ).container
    })
    const root = container?.firstElementChild as HTMLElement
    const marks = root.querySelectorAll('mark')
    expect(marks).toHaveLength(1)
    expect(marks[0].textContent).toBe('lh-ui')
    expect(marks[0].getAttribute('data-keyword')).toBe('lh-ui')
  })

  it('无命中：根加 --plain 修饰、不渲染 mark', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhHighlight content={content} keywords="不存在" />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-highlight', 'lh-highlight--plain')
    expect(root.querySelectorAll('mark')).toHaveLength(0)
    expect(root.textContent).toBe(content)
  })

  it('命中态：根不带 --plain', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhHighlight content={content} keywords="家族" />).container
    })
    expect(container?.firstElementChild).not.toHaveClass('lh-highlight--plain')
  })

  it('highlightClass / highlightStyle 透传到 mark', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhHighlight
          content={content}
          keywords="双血脉"
          highlightClass="custom-mark"
          highlightStyle="color: rgb(228, 0, 126)"
        />,
      ).container
    })
    const mark = container?.querySelector('mark') as HTMLElement
    expect(mark).toHaveClass('lh-highlight__mark', 'custom-mark')
    expect(mark.style.color).toBe('rgb(228, 0, 126)')
  })

  it('maxLength：>0 截断内容追加 …', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhHighlight content={content} keywords="家族" maxLength={16} />,
      ).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.textContent).toBe(content.slice(0, 16) + '…')
    // 截断发生在切分前：命中的「家族」位于截断区间内仍渲染 mark
    expect(root.querySelectorAll('mark')).toHaveLength(1)
    expect(root.textContent).toContain('家族')
  })

  it('maxLength：内容未超长不截断', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhHighlight content="短文本" maxLength={100} />,
      ).container
    })
    expect(container?.firstElementChild?.textContent).toBe('短文本')
  })

  it('renderMark：自定义渲染命中段、默认 mark 不渲染', () => {
    const renderMark = vi.fn((segment: { text: string; keyword?: string }) => (
      <em className="custom-em" data-keyword={segment.keyword}>
        {segment.text}
      </em>
    ))
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhHighlight content={content} keywords="跨端" renderMark={renderMark} />,
      ).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(renderMark).toHaveBeenCalledTimes(1)
    expect(renderMark).toHaveBeenCalledWith(
      expect.objectContaining({ text: '跨端', hit: true, keyword: '跨端' }),
    )
    // 默认 mark 不渲染，由自定义 em 接管
    expect(root.querySelectorAll('mark')).toHaveLength(0)
    const em = root.querySelector('em.custom-em') as HTMLElement
    expect(em.textContent).toBe('跨端')
    expect(em.getAttribute('data-keyword')).toBe('跨端')
  })

  it('无障碍标签：自定义优先 / 内容摘要兜底', () => {
    let custom: HTMLElement | undefined
    act(() => {
      custom = render(
        <LhHighlight content={content} keywords="跨端" highlightLabel="搜索结果高亮" />,
      ).container
    })
    expect(custom?.firstElementChild?.getAttribute('aria-label')).toBe('搜索结果高亮')

    let fallback: HTMLElement | undefined
    act(() => {
      fallback = render(<LhHighlight content="一二三四五六" keywords="三" />).container
    })
    expect(fallback?.firstElementChild?.getAttribute('aria-label')).toBe('一二三四五六')
  })

  it('空关键词 / 空内容不报错', () => {
    let noKeyword: HTMLElement | undefined
    act(() => {
      noKeyword = render(<LhHighlight content={content} />).container
    })
    expect(noKeyword?.firstElementChild).toHaveClass('lh-highlight--plain')

    let empty: HTMLElement | undefined
    act(() => {
      empty = render(<LhHighlight content="" keywords="x" />).container
    })
    expect(empty?.firstElementChild?.textContent).toBe('')
  })

  it('sx 透传为根内联样式', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhHighlight content={content} keywords="跨端" sx={{ mt: '8px' }} />,
      ).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.style.marginTop).toBe('8px')
  })
})
