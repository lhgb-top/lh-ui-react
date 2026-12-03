import { useState } from 'react'
import { LhCalendar, useLhLocale } from '@lh-ui/react'
import type { LhCalendarValue } from '@lh-ui/react'

/** yyyy-MM-dd 回显（demo 展示用） */
function formatDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`
}

export default function CalendarBasic() {
  const { t } = useLhLocale()
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()

  const [single, setSingle] = useState<LhCalendarValue>(() => new Date())
  const [span, setSpan] = useState<LhCalendarValue>(() => [
    new Date(y, m, 5),
    new Date(y, m, 20),
  ])
  const [multiple, setMultiple] = useState<LhCalendarValue>(() => [new Date(y, m, 10)])
  const [inputDate, setInputDate] = useState<LhCalendarValue>(() => new Date())

  const fmt = (value: LhCalendarValue | undefined) => {
    if (value === undefined) return t('docs.common.none')
    if (Array.isArray(value)) return value.map(formatDay).join(t('docs.common.listSeparator'))
    return formatDay(value)
  }

  return (
    <div className="demo-col">
      {/* 单选（默认）：受控 */}
      <div className="demo-col">
        <LhCalendar value={single} onChange={setSingle} />
        <span>
          {t('docs.common.currentValue')}
          {fmt(single)}
        </span>
      </div>

      {/* 一段时间：两次点击确定起止，双面板并排 */}
      <div className="demo-col">
        <LhCalendar selection="range" panels={2} value={span} onChange={setSpan} />
        <span>
          {t('docs.common.currentValue')}
          {fmt(span)}
        </span>
      </div>

      {/* 多选：点击切换，按时间排序 */}
      <div className="demo-col">
        <LhCalendar selection="multiple" value={multiple} onChange={setMultiple} />
        <span>
          {t('docs.common.currentValue')}
          {fmt(multiple)}
        </span>
      </div>

      {/* 可选范围约束：当前月 10 日 - 20 日之外原生禁用 */}
      <div className="demo-row">
        <LhCalendar
          defaultValue={new Date(y, m, 15)}
          range={[new Date(y, m, 10), new Date(y, m, 20)]}
        />
      </div>

      {/* input 折叠形态：点击输入框展开，选中后自动收起 */}
      <div className="demo-col">
        <LhCalendar
          mode="input"
          panels={2}
          value={inputDate}
          onChange={setInputDate}
          placeholder={t('docs.calendar.inputPlaceholder')}
        />
        <LhCalendar
          mode="input"
          closeOnSelect={false}
          defaultValue={new Date(y, m, 12)}
          placeholder={t('docs.calendar.keepOpenPlaceholder')}
        />
      </div>
    </div>
  )
}
