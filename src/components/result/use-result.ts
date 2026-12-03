/**
 * Result 胶水层：share/core/result 纯函数组合
 *
 * 对应 plus 的 packages/components/result/src/index.vue 的 <script setup> 部分。
 * 状态非法时交由 core 兜底到 info；icon 空串语义为「不要图标」（core 契约）。
 */
import { useMemo } from 'react'
import {
  getResultClassNames,
  getResultIconName,
  isValidResultStatus,
} from '@lh-ui/share/core/result'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhResultProps } from './types'

export function useLhResult(props: LhResultProps) {
  const { status = 'info', icon, iconSize = 64, sx } = props

  const normalizedStatus = isValidResultStatus(status) ? status : 'info'

  const resultClasses = useMemo(
    () => getResultClassNames({ status: normalizedStatus }),
    [normalizedStatus],
  )

  const iconName = getResultIconName(normalizedStatus, icon)

  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  return { iconName, iconSize, resultClasses, sxStyle }
}
