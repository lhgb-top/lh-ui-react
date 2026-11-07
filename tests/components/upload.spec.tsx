import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, fireEvent, waitFor, act } from '@testing-library/react'
import { LhUpload } from '@/components/upload'
import type { LhUploadFile, LhUploadRequest } from '@/components/upload'

/** 构造测试用 File（jsdom 原生支持 File 构造器） */
function makeFile(name: string, type = 'image/png', size = 100): File {
  const content = new Array(size).fill('a').join('')
  return new File([content], name, { type })
}

/** 拿到隐藏 input 并模拟一次文件选择 */
function selectFiles(container: HTMLElement, files: File[]) {
  const input = container.querySelector('.lh-upload__input') as HTMLInputElement
  fireEvent.change(input, { target: { files } })
  return input
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('LhUpload', () => {
  it('渲染隐藏 input 与触发区（role=button + 语言包提示文案）', () => {
    const { container } = render(<LhUpload />)
    expect(container.querySelector('.lh-upload')).not.toBeNull()
    const input = container.querySelector('.lh-upload__input') as HTMLInputElement
    expect(input).not.toBeNull()
    expect(input.getAttribute('aria-label')).toBe('选择文件')
    expect(input).not.toHaveAttribute('multiple')
    expect(input).not.toHaveAttribute('accept')

    const trigger = container.querySelector('.lh-upload__trigger') as HTMLElement
    expect(trigger).toHaveAttribute('role', 'button')
    expect(trigger).toHaveAttribute('tabindex', '0')
    expect(trigger).toHaveTextContent('选择文件')
  })

  it('drag 模式切换提示文案；children 覆盖默认触发区', () => {
    const { container, rerender } = render(<LhUpload drag />)
    expect(container.querySelector('.lh-upload__trigger')).toHaveTextContent(
      '将文件拖到此处，或点击上传',
    )
    rerender(<LhUpload drag>自定义触发</LhUpload>)
    expect(container.querySelector('.lh-upload__trigger')).toHaveTextContent('自定义触发')
    expect(container.querySelector('.lh-upload__hint')).toBeNull()
  })

  it('accept 数组归一成原生 accept 属性；multiple 下发 multiple', () => {
    const { container } = render(<LhUpload multiple accept={['.png', 'image/*']} />)
    const input = container.querySelector('.lh-upload__input') as HTMLInputElement
    expect(input).toHaveAttribute('multiple')
    expect(input.getAttribute('accept')).toBe('.png,image/*')
  })

  it('点击触发区打开文件选择；禁用时不打开且移出交互', () => {
    const clickSpy = vi.spyOn(HTMLElement.prototype, 'click').mockImplementation(() => {})
    const { container } = render(<LhUpload />)
    fireEvent.click(container.querySelector('.lh-upload__trigger') as HTMLElement)
    expect(clickSpy).toHaveBeenCalledTimes(1)

    const { container: disabledContainer } = render(<LhUpload disabled />)
    const trigger = disabledContainer.querySelector('.lh-upload__trigger') as HTMLElement
    expect(trigger).toHaveAttribute('aria-disabled', 'true')
    expect(trigger).toHaveAttribute('tabindex', '-1')
    fireEvent.click(trigger)
    expect(clickSpy).toHaveBeenCalledTimes(1)
  })

  it('键盘 Enter / Space 等效点击打开文件选择', () => {
    const clickSpy = vi.spyOn(HTMLElement.prototype, 'click').mockImplementation(() => {})
    const { container } = render(<LhUpload />)
    const trigger = container.querySelector('.lh-upload__trigger') as HTMLElement
    fireEvent.keyDown(trigger, { key: 'Enter' })
    fireEvent.keyDown(trigger, { key: ' ' })
    fireEvent.keyDown(trigger, { key: 'Escape' })
    expect(clickSpy).toHaveBeenCalledTimes(2)
  })

  it('input change 把文件加入列表（ready 状态）并触发 onChange', () => {
    const handleChange = vi.fn()
    const file = makeFile('山水.png')
    const { container } = render(<LhUpload onChange={handleChange} />)

    const input = selectFiles(container, [file])
    const items = container.querySelectorAll('.lh-upload__file')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveClass('lh-upload__file--ready')
    expect(container.querySelector('.lh-upload__file-name')).toHaveTextContent('山水.png')
    expect(container.querySelector('.lh-upload__file-size')).toHaveTextContent('100 B')
    // input.value 被清空，同名文件可重复选择
    expect(input.value).toBe('')
    expect(handleChange).toHaveBeenCalledTimes(1)
    expect((handleChange.mock.calls[0][0] as LhUploadFile[])[0].name).toBe('山水.png')
  })

  it('超出大小上限：不进列表并 role=alert 播报', () => {
    const handleChange = vi.fn()
    const { container } = render(<LhUpload maxSize={50} onChange={handleChange} />)
    selectFiles(container, [makeFile('大图.png', 'image/png', 51)])

    expect(container.querySelectorAll('.lh-upload__file')).toHaveLength(0)
    const alert = container.querySelector('.lh-upload__error') as HTMLElement
    expect(alert).toHaveAttribute('role', 'alert')
    expect(alert).toHaveTextContent('文件超出大小限制')
    expect(handleChange).not.toHaveBeenCalled()
  })

  it('超出数量上限：maxCount=1 时第二个文件被拒并 break', () => {
    const { container } = render(<LhUpload maxCount={1} />)
    selectFiles(container, [makeFile('一.png'), makeFile('二.png')])

    expect(container.querySelectorAll('.lh-upload__file')).toHaveLength(1)
    expect(container.querySelector('.lh-upload__error')).toHaveTextContent('超出数量限制')
  })

  it('accept 类型校验：不在允许范围的文件被拒', () => {
    const { container } = render(<LhUpload accept={['.png']} />)
    selectFiles(container, [makeFile('说明.txt', 'text/plain')])

    expect(container.querySelectorAll('.lh-upload__file')).toHaveLength(0)
    expect(container.querySelector('.lh-upload__error')).toHaveTextContent('文件类型不允许')
  })

  it('拖拽 drop 加入文件；dragover / dragleave 切换 --dragover 修饰', () => {
    const file = makeFile('拖入.png')
    const { container } = render(<LhUpload />)
    const root = container.querySelector('.lh-upload') as HTMLElement

    fireEvent.dragOver(root)
    expect(root.className).toContain('lh-upload--dragover')
    fireEvent.dragLeave(root)
    expect(root.className).not.toContain('lh-upload--dragover')

    fireEvent.drop(root, { dataTransfer: { files: [file] } })
    expect(container.querySelectorAll('.lh-upload__file')).toHaveLength(1)
    expect(root.className).not.toContain('lh-upload--dragover')
  })

  it('无 request 时文件保持 ready，不渲染进度条', () => {
    const { container } = render(<LhUpload />)
    selectFiles(container, [makeFile('本地.png')])
    expect(container.querySelector('.lh-upload__file--ready')).not.toBeNull()
    expect(container.querySelector('.lh-upload__progress')).toBeNull()
  })

  it('request 成功：状态流转 ready → uploading → success，onSuccess 与 onChange 触发', async () => {
    const file = makeFile('成功.png')
    const raws: File[] = []
    const request = vi.fn<LhUploadRequest>(async ({ file: raw }) => {
      raws.push(raw)
      return { url: 'https://example.com/done.png' }
    })
    const handleSuccess = vi.fn()
    const handleChange = vi.fn()
    const { container } = render(
      <LhUpload request={request} onSuccess={handleSuccess} onChange={handleChange} />,
    )

    selectFiles(container, [file])
    await waitFor(() =>
      expect(container.querySelector('.lh-upload__file--success')).not.toBeNull(),
    )
    expect(container.querySelector('.lh-upload__file-success')).toHaveTextContent('✓')
    expect(request).toHaveBeenCalledTimes(1)
    expect(raws[0]).toBe(file)
    expect(handleSuccess).toHaveBeenCalledTimes(1)
    expect((handleSuccess.mock.calls[0][0] as LhUploadFile).url).toBe('https://example.com/done.png')
    // change 两次：加入文件一次 + 上传结束一次（对齐 plus 的 emit 时序）
    expect(handleChange).toHaveBeenCalledTimes(2)
  })

  it('request 失败：状态流转到 fail 并展示失败原因', async () => {
    const handleError = vi.fn()
    const request = vi.fn<LhUploadRequest>(async () => {
      throw new Error('网络中断')
    })
    const { container } = render(<LhUpload request={request} onError={handleError} />)

    selectFiles(container, [makeFile('失败.png')])
    await waitFor(() => expect(container.querySelector('.lh-upload__file--fail')).not.toBeNull())
    expect(container.querySelector('.lh-upload__file-error')).toHaveTextContent('网络中断')
    expect(handleError).toHaveBeenCalledTimes(1)
    expect(handleError.mock.calls[0][1] as string).toBe('网络中断')
  })

  it('onProgress 驱动进度条宽度（role=progressbar + aria-valuenow）', async () => {
    let resolveUpload: (value: { url?: string }) => void = () => {}
    const request = vi.fn<LhUploadRequest>(({ onProgress }) => {
      onProgress(50)
      return new Promise((resolve) => {
        resolveUpload = resolve
      })
    })
    const { container } = render(<LhUpload request={request} />)

    selectFiles(container, [makeFile('进度.png')])
    await waitFor(() => {
      const bar = container.querySelector('.lh-upload__progress-bar') as HTMLElement
      expect(bar).toHaveStyle({ width: '50%' })
    })
    const progress = container.querySelector('.lh-upload__progress') as HTMLElement
    expect(progress).toHaveAttribute('aria-valuenow', '50')
    expect(progress).toHaveAttribute('aria-valuemin', '0')
    expect(progress).toHaveAttribute('aria-valuemax', '100')

    resolveUpload({ url: 'https://example.com/ok.png' })
    await waitFor(() =>
      expect(container.querySelector('.lh-upload__file--success')).not.toBeNull(),
    )
  })

  it('并发上传：两个文件的进度互不覆盖', async () => {
    // 收集每次 request 的 onProgress 与 resolve，便于逐个放行
    const deferreds: Array<{
      onProgress: (percent: number) => void
      resolve: (value: { url?: string }) => void
    }> = []
    const request = vi.fn<LhUploadRequest>(
      ({ onProgress }) =>
        new Promise((resolve) => {
          deferreds.push({ onProgress, resolve })
        }),
    )
    const { container } = render(<LhUpload request={request} />)
    selectFiles(container, [makeFile('甲.png'), makeFile('乙.png')])

    await waitFor(() => expect(deferreds.length).toBe(2))
    // onProgress 触发内部 setState（进度条更新），包进 act 避免告警
    act(() => {
      deferreds[1].onProgress(80)
      deferreds[0].onProgress(20)
    })
    await waitFor(() => {
      const bars = container.querySelectorAll('.lh-upload__progress-bar')
      expect(bars[0]).toHaveStyle({ width: '20%' })
      expect(bars[1]).toHaveStyle({ width: '80%' })
    })
  })

  it('点击移除按钮：列表项消失并触发 onRemove / onChange', () => {
    const handleRemove = vi.fn()
    const handleChange = vi.fn()
    const { container } = render(<LhUpload onRemove={handleRemove} onChange={handleChange} />)
    selectFiles(container, [makeFile('待移除.png')])

    const removeButton = container.querySelector('.lh-upload__file-remove') as HTMLButtonElement
    expect(removeButton.getAttribute('aria-label')).toBe('移除 待移除.png')
    fireEvent.click(removeButton)

    expect(container.querySelectorAll('.lh-upload__file')).toHaveLength(0)
    expect(handleRemove).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledTimes(2)
  })

  it('禁用状态下 drop 不加入文件', () => {
    const { container } = render(<LhUpload disabled />)
    const root = container.querySelector('.lh-upload') as HTMLElement
    fireEvent.drop(root, { dataTransfer: { files: [makeFile('禁用.png')] } })
    expect(container.querySelectorAll('.lh-upload__file')).toHaveLength(0)
  })

  it('sx 转根元素内联样式', () => {
    // sx 契约为缩写 key（mt）；数值按间距刻度（8px 基准）换算，字面 px 传字符串
    const { container } = render(<LhUpload sx={{ mt: '8px' }} />)
    expect((container.querySelector('.lh-upload') as HTMLElement).style.marginTop).toBe('8px')
  })
})
