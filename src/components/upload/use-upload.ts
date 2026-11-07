/**
 * Upload 胶水层：share/core/upload 纯函数组合
 *
 * 对应 plus 的 packages/components/upload/src/index.vue 的 <script setup> 部分：
 * - 校验链与 plus 一致：数量上限 → 大小上限 → accept 类型，失败写 errorMessage（role=alert 播报）
 * - 上传请求由使用方通过 request 提供（库不内置 HTTP 客户端）；进度由 request 的
 *   onProgress 回调驱动（真实 XHR 场景在使用方的 onprogress 里调用），进度更新不触发 change
 * - 文件列表 state 另存一份 ref 镜像：并发上传的异步回调与 onProgress 里必须读「最新」
 *   列表再不可变覆盖，否则相互踩掉对方的更新（plus 的 files.value 是响应式引用，天然读最新）
 */
import { useCallback, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, KeyboardEvent } from 'react'
import {
  createUploadFile,
  exceedsMaxCount,
  exceedsMaxSize,
  getUploadClassNames,
  getUploadDropzoneAria,
  getUploadFileClassNames,
  isFileRejected,
  LH_UPLOAD_MAX_SIZE,
  normalizeUploadAccept,
  patchUploadFile,
  removeUploadFile,
} from '@lh-ui/share/core/upload'
import { isActivationKey, sxToStyle } from '@lh-ui/share/core/shared'
import { useLhLocale } from '../../locale'
import type { LhUploadFile } from '@lh-ui/share/core/upload'
import type { LhUploadProps } from './types'

export function useLhUpload(props: LhUploadProps) {
  const {
    multiple = false,
    drag = false,
    disabled = false,
    maxSize = LH_UPLOAD_MAX_SIZE,
    maxCount = 0,
    request,
    onChange,
    onSuccess,
    onError,
    onRemove,
  } = props
  const { t } = useLhLocale()

  /** 隐藏的文件选择 input */
  const inputRef = useRef<HTMLInputElement | null>(null)
  /** 文件列表 state 的同步镜像：异步上传回调里经它读最新列表 */
  const filesRef = useRef<LhUploadFile[]>([])
  const [files, setFiles] = useState<LhUploadFile[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  /** accept 入口归一：字符串（'.png,.jpg'）与数组统一成 string[]，下游只面对一种形态 */
  const acceptList = useMemo(() => normalizeUploadAccept(props.accept), [props.accept])

  /** 原生 accept 属性：空列表时不下发（不限制类型） */
  const acceptAttr = acceptList.length > 0 ? acceptList.join(',') : undefined

  /** 覆盖文件列表：先同步 ref 镜像再 setState（plus 先改 files.value 再 emit，时序一致） */
  const apply = useCallback((next: LhUploadFile[]) => {
    filesRef.current = next
    setFiles(next)
  }, [])

  /** 列表变化 + 发 change（plus 的 emit('change') 对应点） */
  const commit = useCallback(
    (next: LhUploadFile[]) => {
      apply(next)
      onChange?.(next)
    },
    [apply, onChange],
  )

  const openFileDialog = useCallback(() => {
    if (disabled) return
    inputRef.current?.click()
  }, [disabled])

  /** 触发区键盘激活：Enter / Space 等效点击（isActivationKey 为 core 纯函数） */
  const handleTriggerKeydown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return
      if (isActivationKey(event)) {
        event.preventDefault()
        openFileDialog()
      }
    },
    [disabled, openFileDialog],
  )

  /** 单文件上传：进入 uploading → onProgress 打点 → 成功 / 失败收尾（时序对齐 plus） */
  const startUpload = useCallback(
    async (record: LhUploadFile) => {
      if (!request) return
      apply(patchUploadFile(filesRef.current, record.uid, { status: 'uploading', percent: 0 }))
      try {
        const result = await request({
          file: record.raw as File,
          onProgress: (percent) => {
            // 进度打点只改列表不发 change（plus 的 onProgress 同样不 emit）
            apply(patchUploadFile(filesRef.current, record.uid, { percent }))
          },
        })
        apply(
          patchUploadFile(filesRef.current, record.uid, {
            status: 'success',
            percent: 100,
            url: result.url,
          }),
        )
        const done = filesRef.current.find((f) => f.uid === record.uid)
        if (done) onSuccess?.(done)
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error)
        apply(patchUploadFile(filesRef.current, record.uid, { status: 'fail', error: reason }))
        const failed = filesRef.current.find((f) => f.uid === record.uid)
        if (failed) onError?.(failed, reason)
      }
      commit(filesRef.current)
    },
    [apply, commit, onError, onSuccess, request],
  )

  /** 批量加入文件：校验链（数量 → 大小 → 类型）与 plus 逐项一致 */
  const addFiles = useCallback(
    (incoming: File[]) => {
      setErrorMessage('')
      // 局部变量扮演 plus 的 files.value：循环内逐个累加，保证多条校验按最新长度判定
      let current = filesRef.current
      for (const file of incoming) {
        if (exceedsMaxCount(current.length, maxCount)) {
          setErrorMessage(t('upload.exceedCount', '超出数量限制'))
          break
        }
        if (exceedsMaxSize(file, maxSize)) {
          setErrorMessage(t('upload.exceedSize', '文件超出大小限制'))
          continue
        }
        if (isFileRejected(file, acceptList)) {
          setErrorMessage(t('upload.rejectType', '文件类型不允许'))
          continue
        }
        const record = createUploadFile(file)
        // startUpload 的 apply 会同步更新 filesRef 镜像（如 status → uploading），
        // 下一轮必须从镜像重读再追加，否则旧副本会把上一条的 uploading 状态
        // 覆盖回去（并发上传文件进度互不覆盖的根因）
        current = [...filesRef.current, record]
        commit(current)
        startUpload(record)
      }
    },
    [acceptList, commit, maxCount, maxSize, startUpload, t],
  )

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    if (input.files) addFiles(Array.from(input.files))
    // 清空 value：同一名文件第二次选择仍能触发 change
    input.value = ''
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (disabled) return
    setDragOver(true)
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragOver(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragOver(false)
    if (disabled) return
    const dropped = event.dataTransfer?.files
    if (dropped) addFiles(Array.from(dropped))
  }

  const remove = useCallback(
    (uid: string) => {
      const next = removeUploadFile(filesRef.current, uid)
      apply(next)
      onRemove?.(uid)
      onChange?.(next)
    },
    [apply, onChange, onRemove],
  )

  /** 根类名：dragover / disabled 修饰（core 纯函数） */
  const uploadClasses = useMemo(
    () => getUploadClassNames({ dragOver, disabled }),
    [dragOver, disabled],
  )

  const uploadStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 文件项类名（按状态挂 --ready / --uploading / --success / --fail） */
  const fileClassNames = getUploadFileClassNames

  /** 触发区无障碍属性包：role=button + 禁用时 aria-disabled（core 纯函数） */
  const triggerAria = getUploadDropzoneAria(disabled)

  return {
    /** 解析后的 props 默认值（渲染层不再重复默认值处理） */
    multiple,
    drag,
    disabled,
    /** 隐藏 input 的 ref */
    inputRef,
    /** 状态 */
    files,
    dragOver,
    errorMessage,
    /** accept 归一结果与原生属性值 */
    acceptList,
    acceptAttr,
    /** 处理函数 */
    openFileDialog,
    handleTriggerKeydown,
    handleInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    remove,
    /** 类名 / 样式 / 无障碍 */
    uploadClasses,
    uploadStyle,
    fileClassNames,
    triggerAria,
    /** 组件内部文案（share 语言包 upload.* 命名空间） */
    t,
  }
}
