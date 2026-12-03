import type { ReactNode } from 'react'
import { LhRow, LhCol, useLhLocale } from '@lh-ui/react'

/** demo 单元格：统一色块便于观察栅格占位（纯文档站演示样式，不属组件样式源） */
function Cell({ children }: { children?: ReactNode }) {
  return (
    <div
      style={{
        background: 'var(--lh-primary-color-bg, #f0f5f1)',
        border: '1px solid var(--lh-primary-color-border, #d4e2d7)',
        borderRadius: 4,
        padding: '12px 0',
        textAlign: 'center',
      }}
    >
      {children}
    </div>
  )
}

export default function GridBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-column">
      {/* 基础用法：span 分栏 */}
      <LhRow gutter={12}>
        <LhCol span={12}>
          <Cell>span 12</Cell>
        </LhCol>
        <LhCol span={12}>
          <Cell>span 12</Cell>
        </LhCol>
        <LhCol span={8}>
          <Cell>span 8</Cell>
        </LhCol>
        <LhCol span={8}>
          <Cell>span 8</Cell>
        </LhCol>
        <LhCol span={8}>
          <Cell>span 8</Cell>
        </LhCol>
      </LhRow>

      {/* 偏移与对齐 */}
      <LhRow justify="center" align="middle" gutter={12}>
        <LhCol span={6} offset={3}>
          <Cell>offset 3</Cell>
        </LhCol>
        <LhCol span={6}>
          <Cell>{t('docs.grid.centered')}</Cell>
        </LhCol>
      </LhRow>

      {/* 不换行：wrap=false 强制单行 */}
      <div style={{ overflowX: 'auto' }}>
        <LhRow wrap={false} gutter={12}>
          <LhCol span={8}>
            <Cell>span 8</Cell>
          </LhCol>
          <LhCol span={8}>
            <Cell>span 8</Cell>
          </LhCol>
          <LhCol span={8}>
            <Cell>span 8</Cell>
          </LhCol>
          <LhCol span={8}>
            <Cell>span 8</Cell>
          </LhCol>
        </LhRow>
      </div>

      {/* 响应式断点：缩放窗口观察分栏变化 */}
      <LhRow gutter={12}>
        <LhCol span={24} md={12} xl={8}>
          <Cell>span 24 / md 12 / xl 8</Cell>
        </LhCol>
        <LhCol span={24} md={12} xl={8}>
          <Cell>span 24 / md 12 / xl 8</Cell>
        </LhCol>
        <LhCol span={24} xl={8}>
          <Cell>span 24 / xl 8</Cell>
        </LhCol>
      </LhRow>

      {/* push / pull 平移与 sizes 批量声明 */}
      <LhRow gutter={12}>
        <LhCol span={8} push={8}>
          <Cell>span 8 push 8</Cell>
        </LhCol>
        <LhCol span={8} pull={2}>
          <Cell>pull 2</Cell>
        </LhCol>
        <LhCol span={10} sizes={{ xs: 24, md: 12, xl: 6 }}>
          <Cell>{t('docs.grid.sizesBatch')}</Cell>
        </LhCol>
      </LhRow>
    </div>
  )
}
