import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * ImagePreview Props（与各端 LhImagePreviewProps 同名同义同构）
 *
 * 受控语义：`modelValue` 为当前图片下标，`-1` 或不传 = 关闭；
 * 切图走 `onIndexChange`，任意关闭路径（遮罩 / Esc / 关闭按钮 / 命令式 close）
 * 走 `onClose`。命令式 open / close 由 ref 句柄承担（非受控模式下亦可用）。
 */
export interface LhImagePreviewProps {
  /** 图片地址列表（空数组或未传 = 不渲染预览） */
  images?: string[]
  /** 当前下标（受控；-1 或不传 = 关闭） */
  modelValue?: number
  /** 循环翻页（默认 true） */
  loop?: boolean
  /** 展示下标指示（默认 true） */
  showIndex?: boolean
  /** 滑动动画时长 ms（默认 300） */
  swipeDuration?: number
  /** 点击遮罩关闭（默认 true） */
  closeOnPressOverlay?: boolean
  /** 桌面端展示关闭按钮（默认 true） */
  showClose?: boolean
  /** 缩放下限（默认 1） */
  minZoom?: number
  /** 缩放上限（默认 3） */
  maxZoom?: number
  /** 无障碍名称（未传走「图片预览 第 i / N 张」兜底） */
  label?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 下标变化时触发（翻页 / 打开时下标由 -1 变为目标值） */
  onIndexChange?: (index: number) => void
  /** 关闭时触发（遮罩 / Esc / 关闭按钮 / 命令式 close） */
  onClose?: () => void
}

/** LhImagePreview 通过 ref 暴露的命令式 API */
export interface LhImagePreviewRef {
  /** 打开预览（默认 0，经 resolveImagePreviewIndex 归一） */
  open: (index?: number) => void
  /** 关闭预览（置 -1 并触发 onClose） */
  close: () => void
}
