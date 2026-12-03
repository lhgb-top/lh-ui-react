import { useState } from 'react'
import { LhMentions, useLhLocale } from '@lh-ui/react'
import type { LhMentionOption } from '@lh-ui/react'

const members: LhMentionOption[] = [
  { label: '张三', value: 'zhangsan' },
  { label: '张无忌', value: 'zhangwuji' },
  { label: '李四', value: 'lisi' },
  { label: '王五', value: 'wangwu' },
]

export default function MentionsBasic() {
  const { t } = useLhLocale()
  const [text, setText] = useState('')

  const mentioned = (text.match(/@\S+/g) ?? []).join('、')

  return (
    <div className="demo-column">
      <LhMentions
        options={members}
        placeholder={t('docs.mentions.placeholder')}
        onValueChange={setText}
      />
      <div className="demo-row">
        <span>{t('docs.mentions.extracted')}：</span>
        <strong>{mentioned || '—'}</strong>
      </div>
    </div>
  )
}
