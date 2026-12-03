import { useMemo, useState } from 'react'
import { LhPagination, LhTable, LhTag, useLhLocale } from '@lh-ui/react'
import type { LhTableRow } from '@lh-ui/react'

/** 六行示例数据：人名 / 城市为专有名词不随语言切换；职责存键，文案在渲染期取语言包 */
interface ArtworkRow extends LhTableRow {
  id: number
  name: string
  age: number
  city: string
  roleKey: 'arch' | 'frontend' | 'design'
}

const ARTWORK_ROWS: ArtworkRow[] = [
  { id: 1, name: '沈砚', age: 34, city: '杭州', roleKey: 'arch' },
  { id: 2, name: '苏晚', age: 28, city: '苏州', roleKey: 'frontend' },
  { id: 3, name: '陆离', age: 31, city: '北京', roleKey: 'design' },
  { id: 4, name: '墨白', age: 26, city: '杭州', roleKey: 'frontend' },
  { id: 5, name: '素笺', age: 29, city: '苏州', roleKey: 'arch' },
  { id: 6, name: '留白', age: 24, city: '北京', roleKey: 'design' },
]

export default function TableBasic() {
  const { t } = useLhLocale()

  /** 职责列取值随语言包切换，行数据在渲染期组装 */
  const rows: LhTableRow[] = useMemo(
    () =>
      ARTWORK_ROWS.map((row) => ({
        ...row,
        role:
          row.roleKey === 'arch'
            ? t('docs.table.roleArch')
            : row.roleKey === 'frontend'
              ? t('docs.table.roleFrontend')
              : t('docs.table.roleDesign'),
      })),
    [t],
  )

  // 基础用法：记录最近点击的行
  const [lastName, setLastName] = useState<string | null>(null)

  // 分页联动：LhPagination 切页后对全量数据做本地切片
  const [current, setCurrent] = useState(1)
  const pageSize = 2
  const pagedRows = rows.slice((current - 1) * pageSize, current * pageSize)

  return (
    <div className="demo-col">
      {/* 基础用法：列配置驱动，width 缺省的列均分剩余宽度 */}
      <LhTable
        data={rows}
        columns={[
          { prop: 'name', label: t('docs.table.name'), width: 140 },
          { prop: 'role', label: t('docs.table.role') },
          { prop: 'city', label: t('docs.table.city'), width: 120 },
        ]}
        onRowClick={(row) => setLastName(String(row.name))}
      />
      <span>
        {t('docs.table.lastClicked')}
        {lastName ?? t('docs.common.none')}
      </span>

      {/* 排序 + 固定列 + 斑马纹 + 边框 + 小尺寸 */}
      <LhTable
        data={rows}
        columns={[
          { prop: 'name', label: t('docs.table.name'), width: 140, fixed: 'left' },
          { prop: 'age', label: t('docs.table.age'), width: 100, sortable: true, align: 'center' },
          { prop: 'role', label: t('docs.table.role') },
          { prop: 'city', label: t('docs.table.city'), width: 120 },
        ]}
        stripe
        border
        size="small"
      />

      {/* 自定义单元格：render 渲染函数对齐 plus 的作用域插槽 */}
      <LhTable
        data={rows}
        columns={[
          { prop: 'name', label: t('docs.table.name'), width: 140 },
          {
            prop: 'role',
            label: t('docs.table.role'),
            render: (row, value) => (
              <LhTag type={row.roleKey === 'arch' ? 'primary' : 'info'}>{String(value)}</LhTag>
            ),
          },
        ]}
      />

      {/* 分页联动：LhPagination 切页驱动数据切片 */}
      <LhTable
        data={pagedRows}
        columns={[
          { prop: 'name', label: t('docs.table.name'), width: 140 },
          { prop: 'role', label: t('docs.table.role') },
          { prop: 'city', label: t('docs.table.city'), width: 120 },
        ]}
      />
      <LhPagination
        total={rows.length}
        pageSize={pageSize}
        current={current}
        onChange={setCurrent}
      />
    </div>
  )
}
