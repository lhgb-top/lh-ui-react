import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { LhChart } from '@/components/chart'
import type { LhChartData } from '@/components/chart'

const lineData: LhChartData = {
  labels: ['周一', '周二', '周三', '周四', '周五'],
  series: [{ name: '访问量', data: [120, 200, 150, 80, 170] }],
}

const multiData: LhChartData = {
  labels: ['Q1', 'Q2', 'Q3', 'Q4'],
  series: [
    { name: '产品 A', data: [30, 40, 35, 50] },
    { name: '产品 B', data: [20, 25, 30, 28] },
  ],
}

describe('LhChart', () => {
  it('默认渲染折线图：宿主容器 + svg + 图例', () => {
    const { container } = render(<LhChart data={lineData} />)
    expect(container.querySelector('.lh-chart-host')).not.toBeNull()
    expect(container.querySelector('.lh-chart__svg')).not.toBeNull()
    // 引擎内部根承担 role="img"（视觉隐藏的原始数据表提供可达名称）
    expect(container.querySelector('[role="img"]')).not.toBeNull()
    expect(container.querySelector('.lh-chart__line')).not.toBeNull()
    expect(container.querySelector('.lh-chart__legend-item')?.textContent).toContain('访问量')
  })

  it('bar 类型渲染柱形（getBarGeometry 产出 rect）', () => {
    const { container } = render(<LhChart type="bar" data={multiData} />)
    expect(container.querySelector('.lh-chart__bar')).not.toBeNull()
    expect(container.querySelectorAll('.lh-chart__bar').length).toBe(8)
  })

  it('rerender 切换图表类型：line → pie 生成分扇区', () => {
    const { container, rerender } = render(<LhChart data={lineData} />)
    expect(container.querySelector('.lh-chart__line')).not.toBeNull()
    rerender(<LhChart type="pie" data={lineData} />)
    expect(container.querySelector('.lh-chart__slice')).not.toBeNull()
    expect(container.querySelector('.lh-chart__line')).toBeNull()
  })

  it('donut 与 pie 复用扇区几何（内半径由引擎按类型兜底）', () => {
    const { container } = render(<LhChart type="donut" data={lineData} />)
    const slices = container.querySelectorAll('.lh-chart__slice')
    expect(slices.length).toBe(5)
  })

  it('area 类型渲染面积路径', () => {
    const { container } = render(<LhChart type="area" data={lineData} />)
    expect(container.querySelector('.lh-chart__area')).not.toBeNull()
  })

  it('labels 缺失时按最长数据序列生成索引兜底（与 wxapp 端同口径）', () => {
    const { container } = render(<LhChart data={{ series: lineData.series }} />)
    expect(container.querySelector('.lh-chart__svg')).not.toBeNull()
    // querySelectorAll 首个命中的是 y 轴刻度，按精确文本断言 x 轴兜底标签
    const texts = Array.from(container.querySelectorAll('.lh-chart__axis-label')).map(
      (el) => el.textContent,
    )
    expect(texts).toEqual(expect.arrayContaining(['1', '2', '3', '4', '5']))
  })

  it('空数据渲染空态占位文案（locale 默认 zh-CN，空态不画 svg）', () => {
    const { container } = render(<LhChart data={{ series: [] }} />)
    expect(container.querySelector('.lh-chart__empty')?.textContent).toContain('暂无数据')
    expect(container.querySelector('.lh-chart__svg')).toBeNull()
  })

  it('loading 渲染加载遮罩文案', () => {
    const { container } = render(<LhChart data={lineData} loading />)
    expect(container.querySelector('.lh-chart__loading')?.textContent).toContain('加载中')
  })

  it('点击图例触发 onLegendChange 回调', () => {
    const onLegendChange = vi.fn()
    const { container } = render(<LhChart data={multiData} onLegendChange={onLegendChange} />)
    const items = container.querySelectorAll('.lh-chart__legend-item')
    expect(items.length).toBe(2)
    fireEvent.click(items[0])
    expect(onLegendChange).toHaveBeenCalledTimes(1)
    const payload = onLegendChange.mock.calls[0][0]
    expect(payload.length).toBe(2)
    expect(payload[0]).toEqual({ name: '产品 A', hidden: true })
    // 再次点击恢复显示
    fireEvent.click(container.querySelectorAll('.lh-chart__legend-item')[0])
    expect(onLegendChange.mock.calls[1][0][0]).toEqual({ name: '产品 A', hidden: false })
  })

  it('onLegendChange 回调身份变化不漏调（ref 稳定化）', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { container, rerender } = render(<LhChart data={multiData} onLegendChange={first} />)
    rerender(<LhChart data={multiData} onLegendChange={second} />)
    fireEvent.click(container.querySelector('.lh-chart__legend-item')!)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('卸载后引擎 DOM 清理（destroy 无残留）', () => {
    const { container, unmount } = render(<LhChart data={lineData} />)
    expect(container.querySelector('.lh-chart__svg')).not.toBeNull()
    unmount()
    expect(container.querySelector('.lh-chart__svg')).toBeNull()
  })

  it('sx 转宿主内联样式（缩写 key，数值按 8px 间距刻度换算）', () => {
    const { container } = render(<LhChart data={lineData} sx={{ mt: '16px' }} />)
    const host = container.querySelector('.lh-chart-host') as HTMLElement
    expect(host.style.marginTop).toBe('16px')
  })

  it('themeVars 覆盖到宿主内联样式（键自动加 --lh- 前缀）', () => {
    const { container } = render(
      <LhChart data={lineData} themeVars={{ 'chart-grid': 'rgba(0,0,0,0.2)' }} />,
    )
    const host = container.querySelector('.lh-chart-host') as HTMLElement
    expect(host.style.getPropertyValue('--lh-chart-grid')).toBe('rgba(0,0,0,0.2)')
  })

  it('height 透传到画布容器', () => {
    const { container } = render(<LhChart data={lineData} height={200} />)
    const canvas = container.querySelector('.lh-chart__canvas') as HTMLElement
    expect(canvas.style.height).toBe('200px')
  })

  it('ariaLabel 透传给引擎可达名称', () => {
    const { container } = render(<LhChart data={lineData} ariaLabel="每周访问量统计" />)
    expect(container.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe(
      '每周访问量统计',
    )
  })
})
