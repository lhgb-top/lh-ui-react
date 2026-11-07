import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Statistic Props（与 lh-ui-plus 的 LhStatisticProps 同名同义）
 *
 * 数值展示组件：value 经 share core 纯函数格式化（固定精度 + 千位分隔），
 * 超大数字符串走字符串路径不丢精度；title/prefix/suffix 为展示在固定位置的
 * 附加内容（plus 的 #title/#prefix/#suffix 插槽在 React 合并为 ReactNode props）。
 */
export interface LhStatisticProps {
  /** 数值标题（展示在数值上方） */
  title?: ReactNode
  /** 统计数值；字符串形式可承载超大数或带符号文本 */
  value: number | string
  /** 小数精度 */
  precision?: number
  /** 千位分隔符；空串关闭分组 */
  separator?: string
  /** 数值前缀，如货币符号 */
  prefix?: ReactNode
  /** 数值后缀，如单位 */
  suffix?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}
