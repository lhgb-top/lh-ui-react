import { useState } from 'react'
import { LhTree, useLhLocale } from '@lh-ui/react'
import type { LhTreeNode } from '@lh-ui/react'

export default function TreeBasic() {
  const { t } = useLhLocale()
  // 基础数据（「运维」禁用：不可选中、不参与级联勾选）
  const data: LhTreeNode[] = [
    {
      key: 'a',
      label: t('docs.tree.frontend'),
      children: [
        { key: 'a-1', label: 'Vue' },
        { key: 'a-2', label: 'React' },
      ],
    },
    {
      key: 'b',
      label: t('docs.tree.backend'),
      children: [{ key: 'b-1', label: 'Node' }],
    },
    { key: 'c', label: t('docs.tree.ops'), disabled: true },
  ]
  // 受控选中与勾选的数据
  const ctrlData: LhTreeNode[] = [
    {
      key: 'x',
      label: t('docs.tree.design'),
      children: [
        { key: 'x-1', label: t('docs.tree.color') },
        { key: 'x-2', label: t('docs.tree.font') },
      ],
    },
    { key: 'y', label: t('docs.tree.engineering') },
  ]
  // 受控选中键组与勾选键组（传键组即受控）
  const [selectedKeys, setSelectedKeys] = useState<string[]>(['x'])
  const [checkedKeys, setCheckedKeys] = useState<string[]>(['x-1'])

  return (
    <div className="demo-col">
      {/* 基础用法：defaultExpandedKeys 非受控展开 */}
      <LhTree data={data} defaultExpandedKeys={['a']} />

      {/* 可勾选（级联）：勾父全选后代，半选自动回溯 */}
      <LhTree data={data} showCheckbox defaultExpandedKeys={['a', 'b']} />

      {/* 受控选中与勾选：multiple 多选，点击节点同时展开 */}
      <LhTree
        data={ctrlData}
        multiple
        expandOnClickNode
        expandedKeys={['x']}
        selectedKeys={selectedKeys}
        checkedKeys={checkedKeys}
        onSelectedKeysChange={setSelectedKeys}
        onCheckedKeysChange={setCheckedKeys}
      />
      <span>
        {t('docs.tree.selectedLabel')}
        {selectedKeys.length ? selectedKeys.join(', ') : t('docs.common.none')}
        {t('docs.common.listSeparator')}
        {t('docs.tree.checkedLabel')}
        {checkedKeys.length ? checkedKeys.join(', ') : t('docs.common.none')}
      </span>
    </div>
  )
}
