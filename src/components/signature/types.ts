import type { LhSignaturePoint } from '@lh-ui/share/core/signature'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Signature Props（与各端 LhSignatureProps 同名同义同构）
 *
 * 笔迹绘制走 canvas 2d：pointer 事件归一为 `LhSignaturePoint` 后，
 * 逐段调 `drawSmoothSegment` 增量绘制；undo 以快照（笔迹组）为单位，
 * 经 `redrawSnapshot` / `drawStroke` 整体重绘。空态渲染 `__placeholder`。
 */
export interface LhSignatureProps {
  /** 笔色（未传走画布默认黑色） */
  penColor?: string
  /** 线宽 px（默认 3） */
  lineWidth?: number
  /** 背景色（传入时填充画布底色） */
  backgroundColor?: string
  /** 禁用绘制（加 --disabled 修饰，拦截指针） */
  disabled?: boolean
  /** 基准辅助线（画布偏下 2/3 处的水平虚线） */
  guideline?: boolean
  /** 画布高度 px（默认 200） */
  height?: number
  /** 橡皮擦模式（destination-out 合成擦除路径像素） */
  eraser?: boolean
  /** 落笔回调（对齐各端 start 事件，接收归一后的点） */
  onStart?: (point: LhSignaturePoint) => void
  /** 行笔回调（对齐 signing 事件，每个移动点触发） */
  onSigning?: (point: LhSignaturePoint) => void
  /** 收笔回调（对齐 end 事件，一笔结束） */
  onEnd?: () => void
  /** 无障碍名称（未传走「签名画布」兜底） */
  label?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/**
 * LhSignature 通过 ref 暴露的命令式 API（forwardRef + useImperativeHandle）
 *
 * - `toDataURL`：导出画布位图（type / quality 透传 canvas 原生参数）；
 * - `clear`：清空全部笔迹并重绘底色 / 辅助线；
 * - `undo`：撤销最后一笔（快照出栈 + 整体重绘）；
 * - `isEmpty`：当前是否无笔迹（快照口径，不含像素扫描）。
 */
export interface LhSignatureRef {
  /** 导出画布 dataURL（无 ctx 环境下返回 null） */
  toDataURL: (type?: string, quality?: number) => string | null
  /** 清空画布 */
  clear: () => void
  /** 撤销最后一笔 */
  undo: () => void
  /** 是否空白 */
  isEmpty: () => boolean
}

export type { LhSignaturePoint }
