import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhUploadFile, LhUploadFileStatus, LhUploadRequest } from '@lh-ui/share/core/upload'

/**
 * Upload Props（与 lh-ui-plus 的 LhUploadProps 同名同义同构）
 *
 * Upload 基于隐藏的 `<input type="file">` + 可选拖拽区；上传请求由使用方通过
 * request prop 提供（库零运行时依赖，不内置 HTTP 客户端，与 plus 一致）——
 * 真实 XHR 上传时在使用方的 onprogress 里调用 onProgress 回调即可驱动进度条。
 * 事件对应 plus 的 emit：change → onChange、success → onSuccess、
 * error → onError、remove → onRemove；plus 的 default 插槽合并为 children。
 */
export interface LhUploadProps {
  /** 触发区自定义内容（对应 plus 的 default 插槽） */
  children?: ReactNode
  /** 允许多选 */
  multiple?: boolean
  /** 拖拽上传区 */
  drag?: boolean
  /** 禁用 */
  disabled?: boolean
  /** 允许的扩展名 / MIME：数组 `['.png', 'image/*']` 或逗号字符串 `'.png,.jpg'` */
  accept?: string[] | string
  /** 单个文件大小上限（字节） */
  maxSize?: number
  /** 数量上限（0 为不限） */
  maxCount?: number
  /** 上传请求函数（不传则只做本地选择与校验） */
  request?: LhUploadRequest
  /** 文件列表变化时触发（新增文件、上传结束、移除文件后） */
  onChange?: (files: LhUploadFile[]) => void
  /** 单个文件上传成功后触发 */
  onSuccess?: (file: LhUploadFile) => void
  /** 单个文件上传失败后触发 */
  onError?: (file: LhUploadFile, reason: string) => void
  /** 移除文件后触发 */
  onRemove?: (uid: string) => void
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhUploadFile, LhUploadFileStatus, LhUploadRequest }
