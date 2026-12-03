import type { LhNoticeBarMode } from '@lh-ui/share/core/notice-bar'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * NoticeBar Props（与各端 LhNoticeBarProps 同名同义同构）
 *
 * 跑马灯播报：滚动几何（速率换算时长 / 无缝循环复制份数 / 首播延迟）
 * 全部来自 share core 纯函数；渲染层 rAF 驱动位移（无 rAF 环境退化为
 * 静态展示）。多行文案（`\n` 分隔）逐条轮播。
 */
export interface LhNoticeBarProps {
  /** 播报文案（`\n` 分隔多行时逐条滚动） */
  text?: string
  /** 播报模式（默认 roll 跑马灯；none 静止） */
  mode?: LhNoticeBarMode
  /** 滚动速率（px/s；默认 60） */
  speed?: number
  /** 首次播放延迟（ms；默认 1000） */
  delay?: number
  /** 右侧关闭按钮（追加 --closeable 修饰） */
  closeable?: boolean
  /** 左侧通告图标名 */
  leftIcon?: string
  /** 关闭按钮点击时触发 */
  onClose?: () => void
  /** 点击内容区重播时触发（滚动重置到起点并重新开始） */
  onReplay?: () => void
  /** 无障碍名称（未传走 getNoticeBarAria 兜底） */
  label?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhNoticeBarMode }
