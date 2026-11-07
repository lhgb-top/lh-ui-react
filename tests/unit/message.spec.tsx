import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, screen, waitFor } from '@testing-library/react'
import { message, destroyContainer } from '../../src/imperative'

describe('message 命令式服务', () => {
  // destroyContainer 会触发 root.render（host 卸载），包进 act 避免
  // 「An update to Root inside a test was not wrapped in act(...)」告警
  afterEach(() => {
    act(() => {
      destroyContainer()
    })
  })

  it('调用后渲染消息元素（role=status 语义）', async () => {
    act(() => {
      message.success('操作成功')
    })
    expect(await screen.findByText('操作成功')).toBeInTheDocument()
    expect(screen.getByText('操作成功').closest('.lh-message__item')).not.toBeNull()
  })

  it('type 变体类名', async () => {
    act(() => {
      message.error('出错了')
    })
    const item = await screen.findByText('出错了')
    expect(item.closest('.lh-message__item')).toHaveClass('lh-message__item--error')
  })

  it('close() 立即移除', async () => {
    let instance: ReturnType<typeof message.info> | undefined
    act(() => {
      instance = message.info('提示')
    })
    await screen.findByText('提示')
    act(() => instance?.close())
    expect(screen.queryByText('提示')).toBeNull()
  })

  it('duration 到期自动移除', async () => {
    // 用真定时器：React 18 的重渲染走 MessageChannel，假定时器管不到它
    act(() => {
      message.warning('延时提示', { duration: 100 })
    })
    expect(await screen.findByText('延时提示')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByText('延时提示')).toBeNull()
    })
  })

  it('duration=0 时不自动移除', async () => {
    act(() => {
      message.info('常驻提示', { duration: 0 })
    })
    expect(await screen.findByText('常驻提示')).toBeInTheDocument()
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 300))
    })
    expect(screen.getByText('常驻提示')).toBeInTheDocument()
  })

  it('多条消息堆叠渲染', async () => {
    act(() => {
      message.info('第一条')
      message.info('第二条')
    })
    await screen.findByText('第一条')
    await screen.findByText('第二条')
    expect(screen.getAllByText(/条/)).toHaveLength(2)
  })

  it('showClose 时渲染关闭按钮', async () => {
    act(() => {
      message.info('可关闭', { showClose: true })
    })
    const item = (await screen.findByText('可关闭')).closest('.lh-message__item')
    expect(item?.querySelector('.lh-message__close')).not.toBeNull()
  })

  it('loading 渲染加载图标', async () => {
    act(() => {
      message.loading('加载中')
    })
    const item = (await screen.findByText('加载中')).closest('.lh-message__item')
    expect(item?.querySelector('.lh-icon--loading')).not.toBeNull()
  })

  it('连续入队不重置既有消息的倒计时（per-record 定时器回归）', async () => {
    // 旧实现 timer effect 依赖 [items]：每入队一条都 clearTimeout 全部已有定时器
    // 再重排，持续消息流下旧消息永不自动关闭
    act(() => {
      message.info('第一条', { duration: 150 })
    })
    await screen.findByText('第一条')
    // 100ms 后（距第一条到期还剩 50ms）再入两条
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 100))
    })
    act(() => {
      message.info('第二条', { duration: 400 })
      message.info('第三条', { duration: 400 })
    })
    await screen.findByText('第二条')
    // 100ms 后第一条按原倒计时消失；第二、三条还在（倒计时从各自入队起算）
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 100))
    })
    expect(screen.queryByText('第一条')).toBeNull()
    expect(screen.getByText('第二条')).toBeInTheDocument()
    expect(screen.getByText('第三条')).toBeInTheDocument()
  })

  it('destroyAll 触发全部记录的 onClose（root.unmount 前同步调用）', async () => {
    const onClose1 = vi.fn()
    const onClose2 = vi.fn()
    act(() => {
      message.info('甲', { onClose: onClose1 })
      message.info('乙', { onClose: onClose2 })
    })
    await screen.findByText('甲')
    await screen.findByText('乙')
    act(() => message.destroyAll())
    expect(onClose1).toHaveBeenCalledTimes(1)
    expect(onClose2).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('甲')).toBeNull()
  })
})
