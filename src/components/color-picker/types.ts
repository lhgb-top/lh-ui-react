import type { LhColorFormat } from '@lh-ui/share/core/color-picker'
import type { LhComponentSize, LhSxProps } from '@lh-ui/share/core/shared'

/**
 * ColorPicker Props（与 lh-ui-plus 的 LhColorPickerProps 同名同义同构；
 * plus 的 v-model 在 React 侧映射为 value / defaultValue + onChange）
 */
export interface LhColorPickerProps {
  /** 颜色值（受控，hex 或 rgb() 字符串，按 format 输出） */
  value?: string
  /** 非受控初始颜色值 */
  defaultValue?: string
  /** 颜色值变化 */
  onChange?: (value: string) => void
  /** 清除按钮点击（置空时触发） */
  onClear?: () => void
  /** 输出格式（默认 hex） */
  format?: LhColorFormat
  /** 透明度通道（开启后输出 8 位 hex / rgba()） */
  showAlpha?: boolean
  /** 预设色板 */
  predefine?: string[]
  /** 尺寸 */
  size?: LhComponentSize
  /** 禁用 */
  disabled?: boolean
  /** 清除（置空）按钮 */
  clearable?: boolean
  /** 占位提示（空值时） */
  placeholder?: string
  /** 无障碍名称（未传时取语言包 colorPicker.label） */
  ariaLabel?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** ref 转发的实例句柄 */
export interface LhColorPickerInstance {
  /** 展开面板 */
  open: () => void
  /** 收起面板 */
  close: () => void
  /** 当前是否展开 */
  isOpen: boolean
}
