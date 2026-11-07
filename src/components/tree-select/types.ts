import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhTreeNode } from '@lh-ui/share/core/tree'

/**
 * TreeSelect Props（React 惯用命名：value/defaultValue/onChange；对应 plus 的 modelValue/emit）
 *
 * API 真源：lh-ui-plus packages/components/tree-select/src/types.ts。
 * share core 没有 tree-select 模块（styles/ 有样式源、core/ 无对应目录）：
 * plus / vue2 均为「下拉触发器 + LhTree 面板」的组合件，本库按同一方式组合，
 * 展开 / 勾选联动消费 core/tree 纯函数（经本库 LhTree 的受控键组接口）。
 */
export interface LhTreeSelectProps {
  /** 树数据 */
  data?: LhTreeNode[]
  /** 受控值（单选 string / 多选 string[]） */
  value?: string | string[]
  /** 非受控默认值（单选 string / 多选 string[]） */
  defaultValue?: string | string[]
  /** 多选（显示勾选框，值为勾选键数组） */
  multiple?: boolean
  /** 禁用 */
  disabled?: boolean
  /** 占位文本 */
  placeholder?: string
  /** 面板是否挂到 body（默认 true） */
  teleported?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 选中变化（单选 string / 多选 string[]；单选清空时为 undefined） */
  onChange?: (value: string | string[] | undefined) => void
}

/**
 * LhTreeSelect 通过 ref 暴露的命令式 API
 * （plus 未 defineExpose；本库对齐 LhSelect / LhCascader 的 Instance 惯例补齐）
 */
export interface LhTreeSelectInstance {
  open: () => void
  close: () => void
  toggle: () => void
  clear: () => void
  isOpen: boolean
}

export { type LhTreeNode }
