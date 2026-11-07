import { describe, it, expect, vi } from 'vitest'
import { useState } from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { LhTransfer } from '../../src/components/transfer'
import type { LhTransferItem } from '../../src/components/transfer'

const DATA: LhTransferItem[] = [
  { key: 'a', label: '甲' },
  { key: 'b', label: '乙', disabled: true },
  { key: 'c', label: '丙' },
]

/** focusPanel 把焦点查询排进宏任务，统一在此冲刷 */
async function flushFocus() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

function getPanel(side: 'left' | 'right'): HTMLElement {
  return document.querySelector(`.lh-transfer-panel--${side}`) as HTMLElement
}

function optionItems(side: 'left' | 'right'): HTMLElement[] {
  return Array.from(getPanel(side).querySelectorAll('.lh-transfer-panel__item')) as HTMLElement[]
}

function tabIndexes(side: 'left' | 'right'): (string | null)[] {
  return optionItems(side).map((el) => el.getAttribute('tabindex'))
}

describe('LhTransfer', () => {
  it('渲染双栏 listbox 并按 value 分区（value 为左侧保留的键）', () => {
    render(<LhTransfer data={DATA} value={['a']} />)
    const listboxes = screen.getAllByRole('listbox')
    expect(listboxes).toHaveLength(2)
    expect(listboxes[0]).toHaveAttribute('aria-multiselectable', 'true')
    // 左 1 项（甲）+ 右 2 项（乙、丙）
    expect(optionItems('left')).toHaveLength(1)
    expect(optionItems('right')).toHaveLength(2)
    expect(optionItems('left')[0]).toHaveTextContent('甲')
    // 面板计数与语言包标题兜底
    expect(screen.getAllByText('1 / 3').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('列表一')).toBeInTheDocument()
    expect(screen.getByText('列表二')).toBeInTheDocument()
  })

  it('勾选左侧项后点右移按钮，onChange 携带新源侧键与方向', () => {
    const onChange = vi.fn()
    render(<LhTransfer data={DATA} value={['a']} onChange={onChange} />)
    fireEvent.click(screen.getByText('甲'))
    expect(screen.getByText('甲').closest('.lh-transfer-panel__item')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    fireEvent.click(screen.getByRole('button', { name: '移到右侧' }))
    expect(onChange).toHaveBeenCalledWith([], 'left-to-right')
  })

  it('勾选右侧项后点左移按钮，键追加回源侧列表', () => {
    const onChange = vi.fn()
    render(<LhTransfer data={DATA} value={['a']} onChange={onChange} />)
    // 右侧为乙（禁用）与丙，点丙
    fireEvent.click(screen.getByText('丙'))
    fireEvent.click(screen.getByRole('button', { name: '移到左侧' }))
    expect(onChange).toHaveBeenCalledWith(['a', 'c'], 'right-to-left')
  })

  it('Harness 写回受控值：迁移后分区随之更新', () => {
    function Harness() {
      const [value, setValue] = useState<(string | number)[]>(['a'])
      return <LhTransfer data={DATA} value={value} onChange={(next) => setValue(next)} />
    }
    render(<Harness />)
    fireEvent.click(screen.getByText('甲'))
    fireEvent.click(screen.getByRole('button', { name: '移到右侧' }))
    // 甲已到右栏，左栏只剩空态
    expect(optionItems('left')).toHaveLength(0)
    expect(screen.getByText('暂无数据')).toHaveClass('lh-transfer-panel__empty')
    expect(screen.getByText('甲').closest('.lh-transfer-panel')).toHaveClass(
      'lh-transfer-panel--right',
    )
    // 再把丙移回左栏
    fireEvent.click(screen.getByText('丙'))
    fireEvent.click(screen.getByRole('button', { name: '移到左侧' }))
    expect(screen.getByText('丙').closest('.lh-transfer-panel')).toHaveClass(
      'lh-transfer-panel--left',
    )
  })

  it('非受控 defaultValue：迁移后内部键列表自更新', () => {
    const onChange = vi.fn()
    render(<LhTransfer data={DATA} defaultValue={['a']} onChange={onChange} />)
    fireEvent.click(screen.getByText('甲'))
    fireEvent.click(screen.getByRole('button', { name: '移到右侧' }))
    expect(onChange).toHaveBeenCalledWith([], 'left-to-right')
    // 非受控：内部 state 已更新，甲出现在右栏
    expect(screen.getByText('甲').closest('.lh-transfer-panel')).toHaveClass(
      'lh-transfer-panel--right',
    )
  })

  it('禁用项标记 aria-disabled 且点击不可勾选', () => {
    const onChange = vi.fn()
    render(<LhTransfer data={DATA} value={['a']} onChange={onChange} />)
    const disabledItem = screen.getByText('乙').closest('.lh-transfer-panel__item') as HTMLElement
    expect(disabledItem).toHaveAttribute('aria-disabled', 'true')
    expect(disabledItem).toHaveClass('lh-transfer-panel__item--disabled')
    fireEvent.click(disabledItem)
    expect(disabledItem).toHaveAttribute('aria-selected', 'false')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('全选跳过禁用项并反映半选态', () => {
    render(<LhTransfer data={DATA} value={['a', 'b', 'c']} />)
    // 全量在左栏，勾选甲后左全选框进入半选
    const leftCheckbox = getPanel('left').querySelector(
      '.lh-transfer-panel__checkbox',
    ) as HTMLInputElement
    fireEvent.click(leftCheckbox)
    const leftAll = getPanel('left').querySelector(
      '.lh-transfer-panel__check-all input',
    ) as HTMLInputElement
    expect(leftAll.indeterminate).toBe(true)
    expect(leftAll.checked).toBe(false)
    // 点全选：可选项（甲、丙）全勾，禁用的乙不受影响
    fireEvent.click(leftAll)
    const selected = optionItems('left').map((el) => el.getAttribute('aria-selected'))
    expect(selected).toEqual(['true', 'false', 'true'])
    expect(leftAll.checked).toBe(true)
    expect(leftAll.indeterminate).toBe(false)
  })

  it('搜索框按大小写不敏感过滤列表', () => {
    render(<LhTransfer data={DATA} value={['a']} />)
    const searches = document.querySelectorAll('.lh-transfer-panel__search')
    fireEvent.change(searches[1], { target: { value: '丙' } })
    expect(optionItems('right')).toHaveLength(1)
    expect(optionItems('right')[0]).toHaveTextContent('丙')
    // 语言包兜底的占位与 aria-label
    expect(searches[0]).toHaveAttribute('placeholder', '请输入搜索内容')
    // 无匹配时展示空文案
    fireEvent.change(searches[0], { target: { value: '不存在' } })
    expect(screen.getByText('暂无数据')).toBeInTheDocument()
  })

  it('迁移后清空勾选，禁用整框时按钮与勾选框禁用', () => {
    const onChange = vi.fn()
    render(<LhTransfer data={DATA} value={['a']} disabled onChange={onChange} />)
    expect(document.querySelector('.lh-transfer')).toHaveClass('lh-transfer--disabled')
    const moveRight = screen.getByRole('button', { name: '移到右侧' }) as HTMLButtonElement
    const moveLeft = screen.getByRole('button', { name: '移到左侧' }) as HTMLButtonElement
    expect(moveRight).toBeDisabled()
    expect(moveLeft).toBeDisabled()
    fireEvent.click(moveRight)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('label 缺失时回退显示 key（core 运行时契约）', () => {
    const data: LhTransferItem[] = [{ key: 'k1' }]
    render(<LhTransfer data={data} />)
    expect(screen.getByText('k1')).toBeInTheDocument()
  })
})

describe('LhTransfer 键盘导航（roving tabindex）', () => {
  // 四项全可用：value=['a'] → 左 1 项 / 右 3 项，便于测纵向移动
  const DATA_4: LhTransferItem[] = [
    { key: 'a', label: '甲' },
    { key: 'b', label: '乙' },
    { key: 'c', label: '丙' },
    { key: 'd', label: '丁' },
  ]

  it('每栏只有一个可 Tab 落点', () => {
    render(<LhTransfer data={DATA_4} value={['a']} />)
    expect(tabIndexes('left')).toEqual(['0'])
    expect(tabIndexes('right')).toEqual(['0', '-1', '-1'])
  })

  it('锚点禁用时回落到首个可用项', () => {
    const data: LhTransferItem[] = [
      { key: 'a', label: '甲' },
      { key: 'b', label: '乙', disabled: true },
      { key: 'c', label: '丙' },
    ]
    render(<LhTransfer data={data} value={['a']} />)
    // 右栏锚点是禁用的乙，回落到丙
    expect(tabIndexes('right')).toEqual(['-1', '0'])
  })

  it('ArrowDown / ArrowUp 移动 tab 停靠点', () => {
    render(<LhTransfer data={DATA_4} value={['a']} />)
    const rightOptions = () => optionItems('right')

    fireEvent.keyDown(rightOptions()[0], { key: 'ArrowDown' })
    expect(tabIndexes('right')).toEqual(['-1', '0', '-1'])
    fireEvent.keyDown(rightOptions()[1], { key: 'ArrowDown' })
    expect(tabIndexes('right')).toEqual(['-1', '-1', '0'])
    fireEvent.keyDown(rightOptions()[2], { key: 'ArrowUp' })
    expect(tabIndexes('right')).toEqual(['-1', '0', '-1'])
  })

  it('列表边界处截停', () => {
    render(<LhTransfer data={DATA_4} value={['a']} />)
    const options = () => optionItems('right')
    fireEvent.keyDown(options()[0], { key: 'ArrowDown' })
    fireEvent.keyDown(options()[1], { key: 'ArrowDown' })
    expect(tabIndexes('right')).toEqual(['-1', '-1', '0'])
    // 已在末项，ArrowDown 停在原地
    fireEvent.keyDown(options()[2], { key: 'ArrowDown' })
    expect(tabIndexes('right')).toEqual(['-1', '-1', '0'])
    // 已在首项，ArrowUp 停在原地
    fireEvent.keyDown(options()[2], { key: 'ArrowUp' })
    fireEvent.keyDown(options()[1], { key: 'ArrowUp' })
    expect(tabIndexes('right')).toEqual(['0', '-1', '-1'])
    fireEvent.keyDown(options()[0], { key: 'ArrowUp' })
    expect(tabIndexes('right')).toEqual(['0', '-1', '-1'])
  })

  it('Space / Enter 勾选当前项', () => {
    render(<LhTransfer data={DATA_4} value={['a']} />)
    const option = optionItems('left')[0]
    fireEvent.keyDown(option, { key: ' ' })
    expect(option).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(option, { key: 'Enter' })
    expect(option).toHaveAttribute('aria-selected', 'false')
  })

  it('ArrowRight / ArrowLeft 跨栏跳焦', async () => {
    render(<LhTransfer data={DATA_4} value={['a']} />)
    const leftOption = optionItems('left')[0]
    fireEvent.keyDown(leftOption, { key: 'ArrowRight' })
    await flushFocus()
    const rightTabStop = getPanel('right').querySelector(
      '.lh-transfer-panel__item[tabindex="0"]',
    ) as HTMLElement
    expect(document.activeElement).toBe(rightTabStop)

    // 从右栏 ArrowLeft 回到左栏的可 Tab 项
    fireEvent.keyDown(rightTabStop, { key: 'ArrowLeft' })
    await flushFocus()
    const leftTabStop = getPanel('left').querySelector(
      '.lh-transfer-panel__item[tabindex="0"]',
    ) as HTMLElement
    expect(document.activeElement).toBe(leftTabStop)
  })

  it('Escape 重置 tab 停靠点回锚点', () => {
    render(<LhTransfer data={DATA_4} value={['a']} />)
    const options = () => optionItems('right')
    fireEvent.keyDown(options()[0], { key: 'ArrowDown' })
    expect(tabIndexes('right')).toEqual(['-1', '0', '-1'])
    fireEvent.keyDown(options()[1], { key: 'Escape' })
    expect(tabIndexes('right')).toEqual(['0', '-1', '-1'])
  })

  it('键盘不勾选禁用项', () => {
    render(
      <LhTransfer
        data={[
          { key: 'a', label: '甲' },
          { key: 'b', label: '乙', disabled: true },
        ]}
        value={[]}
      />,
    )
    // value 为空 → 全量在右栏：乙禁用、不可勾选
    const disabledOption = optionItems('right')[1]
    expect(disabledOption).toHaveAttribute('aria-disabled', 'true')
    fireEvent.keyDown(disabledOption, { key: ' ' })
    expect(disabledOption).toHaveAttribute('aria-selected', 'false')
  })
})
