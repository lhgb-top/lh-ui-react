import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhTransferItem } from '@lh-ui/share/core/transfer'

/** 迁移方向：左→右（勾选项移入目标栏）/ 右→左（移回源栏） */
export type LhTransferDirection = 'left-to-right' | 'right-to-left'

/**
 * Transfer Props（React 惯用命名：value/defaultValue/onChange；对应 plus 的 modelValue/emit）
 *
 * API 真源：lh-ui-plus packages/components/transfer/src/types.ts。
 * 注意值语义以 plus 实现为准：value 是**左侧（源）保留的键列表**——
 * 键在 value 中 → 该项在左栏，不在 → 在右栏（与 antd 的 targetKeys 相反）。
 */
export interface LhTransferProps {
  /** 全量数据 */
  data: LhTransferItem[]
  /** 受控值：左侧（源）保留的键列表（对应 plus 的 modelValue） */
  value?: Array<string | number>
  /** 非受控默认值：左侧（源）保留的键列表（缺省为空数组，即全部在右栏） */
  defaultValue?: Array<string | number>
  /** 禁用整个穿梭框 */
  disabled?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 勾选迁移后触发（新源侧键列表 + 迁移方向；对应 plus 的 @change） */
  onChange?: (keys: Array<string | number>, direction: LhTransferDirection) => void
}

export type { LhTransferItem, LhTransferSide } from '@lh-ui/share/core/transfer'
