import { describe, expect, it, vi } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { LhActionSheet } from '@/components/action-sheet'
import type { LhActionSheetItem } from '@/components/action-sheet'

const ITEMS: LhActionSheetItem[] = [
  { name: '拍照', subname: '使用相机' },
  { name: '从相册选择' },
  { name: '删除', color: 'danger' },
  { name: '不可用', disabled: true },
]

/** portal 渲染到 document.body，统一从 body 查元素 */
function panel(): HTMLElement {
  return document.querySelector('.lh-action-sheet') as HTMLElement
}
function mask(): HTMLElement | null {
  return document.querySelector('.lh-action-sheet__overlay')
}

describe('LhActionSheet', () => {
  // portal 渲染到 document.body（同 dialog / image-preview 口径，
  // 节点交由 RTL 自动清理，不手动清 body——否则 React 卸载期 removeChild 失败）

  it('默认隐藏：面板常驻 body（portal）但无 --visible、无遮罩', () => {
    act(() => {
      render(<LhActionSheet items={ITEMS} />)
    })
    expect(panel()).not.toBeNull()
    expect(panel()).not.toHaveClass('lh-action-sheet--visible')
    expect(mask()).toBeNull()
  })

  it('受控 modelValue=true：--visible + 遮罩 + role=dialog + aria-label 走标题', () => {
    act(() => {
      render(<LhActionSheet items={ITEMS} modelValue title="请选择操作" />)
    })
    expect(panel()).toHaveClass('lh-action-sheet--visible')
    expect(mask()).not.toBeNull()
    expect(panel().getAttribute('role')).toBe('dialog')
    expect(panel().getAttribute('aria-modal')).toBe('true')
    expect(panel().getAttribute('aria-label')).toBe('请选择操作')
    expect(panel().querySelector('.lh-action-sheet__header')).toHaveTextContent('请选择操作')
  })

  it('items 渲染：__name + __subname + 全局下标准确', () => {
    const onSelect = vi.fn()
    const onUpdate = vi.fn()
    act(() => {
      render(
        <LhActionSheet items={ITEMS} modelValue onSelect={onSelect} onUpdate:modelValue={onUpdate} />,
      )
    })
    const names = panel().querySelectorAll('.lh-action-sheet__name')
    expect(names.length).toBe(4)
    expect(names[0]).toHaveTextContent('拍照')
    expect(names[0].closest('button')?.querySelector('.lh-action-sheet__subname'))
      .toHaveTextContent('使用相机')
    expect(names[1].closest('button')?.querySelector('.lh-action-sheet__subname')).toBeNull()

    act(() => {
      fireEvent.click(names[1].closest('button') as HTMLElement)
    })
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ name: '从相册选择' }),
    )
    expect(onUpdate).toHaveBeenCalledWith(false)
  })

  it('禁用项：disabled + aria-disabled，点击不触发 select', () => {
    const onSelect = vi.fn()
    act(() => {
      render(<LhActionSheet items={ITEMS} modelValue onSelect={onSelect} />)
    })
    const buttons = panel().querySelectorAll('.lh-action-sheet__item')
    expect(buttons[3]).toHaveClass('lh-action-sheet__item--disabled')
    expect(buttons[3].getAttribute('aria-disabled')).toBe('true')
    expect((buttons[3] as HTMLButtonElement).disabled).toBe(true)
    act(() => {
      fireEvent.click(buttons[3])
    })
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('danger 项追加 --danger 修饰', () => {
    act(() => {
      render(<LhActionSheet items={ITEMS} modelValue />)
    })
    const buttons = panel().querySelectorAll('.lh-action-sheet__item')
    expect(buttons[2]).toHaveClass('lh-action-sheet__item--danger')
  })

  it('分组：相邻同 group 划分为多个 __group（组间分隔）', () => {
    const grouped: LhActionSheetItem[] = [
      { name: 'a', group: 'g1' },
      { name: 'b', group: 'g1' },
      { name: 'c', group: 'g2' },
      { name: 'd' },
    ]
    const onSelect = vi.fn()
    act(() => {
      render(<LhActionSheet items={grouped} modelValue onSelect={onSelect} />)
    })
    const groups = panel().querySelectorAll('.lh-action-sheet__group')
    expect(groups.length).toBe(3)
    expect(groups[0].querySelectorAll('.lh-action-sheet__item').length).toBe(2)
    expect(groups[1].querySelectorAll('.lh-action-sheet__item').length).toBe(1)
    expect(groups[2].querySelectorAll('.lh-action-sheet__item').length).toBe(1)
    // 全局下标跨组连续：点击最后一项抛 3
    const names = panel().querySelectorAll('.lh-action-sheet__name')
    act(() => {
      fireEvent.click(names[3].closest('button') as HTMLElement)
    })
    expect(onSelect).toHaveBeenCalledWith(3, expect.objectContaining({ name: 'd' }))
  })

  it('取消按钮：默认文案「取消」，点击抛 onCancel 并关闭；cancelText 空串隐藏', () => {
    const onCancel = vi.fn()
    const onUpdate = vi.fn()
    let utils: ReturnType<typeof render> | undefined
    act(() => {
      utils = render(
        <LhActionSheet
          items={ITEMS}
          modelValue
          onCancel={onCancel}
          onUpdate:modelValue={onUpdate}
        />,
      )
    })
    const cancel = panel().querySelector('.lh-action-sheet__cancel') as HTMLButtonElement
    expect(cancel).not.toBeNull()
    expect(cancel).toHaveTextContent('取消')
    act(() => {
      fireEvent.click(cancel)
    })
    expect(onCancel).toHaveBeenCalledOnce()
    expect(onUpdate).toHaveBeenCalledWith(false)

    act(() => {
      utils!.rerender(<LhActionSheet items={ITEMS} modelValue cancelText="" />)
    })
    expect(panel().querySelector('.lh-action-sheet__cancel')).toBeNull()
  })

  it('遮罩：默认点击关闭；closeOnClickMask=false 不关闭', () => {
    const onUpdate = vi.fn()
    act(() => {
      render(<LhActionSheet items={ITEMS} modelValue onUpdate:modelValue={onUpdate} />)
    })
    act(() => {
      fireEvent.click(mask() as HTMLElement)
    })
    expect(onUpdate).toHaveBeenCalledWith(false)

    const blocked = vi.fn()
    act(() => {
      render(
        <LhActionSheet
          items={ITEMS}
          modelValue
          closeOnClickMask={false}
          onUpdate:modelValue={blocked}
        />,
      )
    })
    act(() => {
      fireEvent.click(mask() as HTMLElement)
    })
    expect(blocked).not.toHaveBeenCalled()
  })

  it('Esc 关闭（仅栈顶实例响应）', () => {
    const onUpdate = vi.fn()
    act(() => {
      render(<LhActionSheet items={ITEMS} modelValue onUpdate:modelValue={onUpdate} />)
    })
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' })
    })
    expect(onUpdate).toHaveBeenCalledWith(false)
  })

  it('safeAreaInsetBottom：默认追加 --safe-area；false 移除', () => {
    let utils: ReturnType<typeof render> | undefined
    act(() => {
      utils = render(<LhActionSheet items={ITEMS} modelValue />)
    })
    expect(panel()).toHaveClass('lh-action-sheet--safe-area')

    act(() => {
      utils!.rerender(<LhActionSheet items={ITEMS} modelValue safeAreaInsetBottom={false} />)
    })
    expect(panel()).not.toHaveClass('lh-action-sheet--safe-area')
  })

  it('无障碍：label 覆盖标题兜底；空 items 渲染空面板', () => {
    act(() => {
      render(<LhActionSheet modelValue label="自定义面板" />)
    })
    expect(panel().getAttribute('aria-label')).toBe('自定义面板')
    expect(panel().querySelectorAll('.lh-action-sheet__item').length).toBe(0)
  })
})
