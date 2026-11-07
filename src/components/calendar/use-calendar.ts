/**
 * Calendar 胶水层：share/core/calendar 纯函数组合
 *
 * 对应 plus 的 packages/components/calendar/src/index.vue 的 <script setup> 部分。
 * 受控 / 非受控双模（value 未传时内部维护选中态）、range 待完成起点锚点、月面板
 * 游标与键盘网格导航全部复用 core 纯函数，本层只做响应式接线。
 */
import { useCallback, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import {
  clampDateToRange,
  generateCalendarDays,
  getCalendarClassNames,
  isCalendarDateDisabled,
  isCalendarInSpan,
  isSameDay,
  normalizeCalendarSpan,
  shiftCalendarDate,
  shiftCalendarMonth,
  toggleCalendarDate,
} from '@lh-ui/share/core/calendar'
import { formatMessage, LH_KEYS, sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled, useLhClickOutside } from '../../hooks'
import { useLhLocale } from '../../locale'
import type { LhCalendarProps, LhCalendarValue } from './types'

/** 受控值的统一内部形态：单选也收进数组，选中判定只走一种结构（plus 的 toDates 同构） */
function toDates(value: LhCalendarValue | undefined): Date[] {
  if (value === undefined) return []
  if (Array.isArray(value)) return [...value]
  return [value]
}

/** yyyy-MM-dd 文案（input 模式回显与单元格 aria-label 共用） */
function formatDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`
}

/** 周名回退（语言包键缺失时兜底；正常情况下各语言包均有 datepicker.weeks） */
const WEEK_FALLBACKS = {
  sun: '日',
  mon: '一',
  tue: '二',
  wed: '三',
  thu: '四',
  fri: '五',
  sat: '六',
} as const

export function useLhCalendar(props: LhCalendarProps) {
  const {
    selection = 'single',
    range,
    mode = 'panel',
    panels = 1,
    placeholder,
    closeOnSelect = true,
    onChange,
    onSelect,
  } = props

  // version 订阅语言变更：语言切换触发重渲染，t / tm 重新取到新语言文案
  const { t, tm, version } = useLhLocale()

  const rootRef = useRef<HTMLDivElement | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const isInputMode = mode === 'input'

  // 组件实例创建时刻的「今天」：today 判定、默认游标与默认焦点都以它为基准
  const [today] = useState(() => new Date())

  // —— 月面板游标（月份切换按钮与键盘翻月共写） ——
  const [cursor, setCursor] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  })

  // —— 选中态（受控 / 内部双模）——
  const isControlled = props.value !== undefined
  const [selectedDates, setInnerDates] = useControlled<Date[]>({
    value: isControlled ? toDates(props.value) : undefined,
    // 未传 defaultValue 时兜底空数组（非受控空选中是常态语义；
    // 混用警告仅在受控且 defaultValue 非 undefined 时触发，此处不受影响）
    defaultValue: props.defaultValue === undefined ? [] : toDates(props.defaultValue),
  })

  /** range 模式的待完成起点（第一次点击后、第二次点击前）：跨事件读取，用 ref 保存 */
  const rangeAnchorRef = useRef<Date | null>(null)

  // —— 键盘焦点日（roving tabindex 基准）：受控的单个 Date 初始时作为焦点日 ——
  const [focusDate, setFocusDate] = useState<Date>(() =>
    props.value instanceof Date ? props.value : today,
  )

  const isDisabled = useCallback(
    (date: Date) => isCalendarDateDisabled(date, range),
    [range],
  )

  const isSelected = useCallback(
    (date: Date) => selectedDates.some((d) => isSameDay(d, date)),
    [selectedDates],
  )

  /** 一段时间模式下完整起止之间的日期（不含两端，两端走 --selected） */
  const isWithinSpan = useCallback(
    (date: Date): boolean => {
      if (selection !== 'range' || selectedDates.length !== 2) return false
      const [start, end] = selectedDates
      return isCalendarInSpan(date, start, end) && !isSameDay(date, start) && !isSameDay(date, end)
    },
    [selection, selectedDates],
  )

  const shouldCloseOnSelect = useCallback((): boolean => {
    if (!isInputMode || closeOnSelect === false) return false
    if (selection === 'range') return rangeAnchorRef.current === null
    return selection === 'single'
  }, [isInputMode, closeOnSelect, selection])

  const select = useCallback(
    (date: Date): void => {
      if (isDisabled(date)) return
      setFocusDate(date)
      let next: Date[]
      let value: LhCalendarValue

      if (selection === 'range') {
        if (!rangeAnchorRef.current) {
          // 第一次点击：先落起点，值先给 [date, date]（起点即选中日的语义）
          rangeAnchorRef.current = date
          next = [date]
          value = [date, date]
        } else {
          // 第二次点击：两端归一（反序点击自动交换）后落完整起止
          const span = normalizeCalendarSpan(rangeAnchorRef.current, date)
          rangeAnchorRef.current = null
          next = [...span]
          value = span
        }
      } else if (selection === 'multiple') {
        // 以当前有效选中为底做增删排序：非受控时即内部态；受控时对齐外部值，
        // 不像 plus 从内部态起算而丢失已选项
        next = toggleCalendarDate(selectedDates, date)
        value = [...next]
      } else {
        next = [date]
        value = date
      }

      setInnerDates(next)
      onSelect?.(date)
      onChange?.(value)
      if (shouldCloseOnSelect()) setPanelOpen(false)
    },
    [
      selection,
      selectedDates,
      setInnerDates,
      isDisabled,
      onSelect,
      onChange,
      shouldCloseOnSelect,
    ],
  )

  // —— 面板与表头 ——

  const panelCount = Math.max(1, Math.floor(panels ?? 1))

  const panelMonths = useMemo(
    () =>
      Array.from({ length: panelCount }, (_, i) => {
        const shifted = shiftCalendarMonth(cursor.year, cursor.month, i)
        // 月网格生成消费 core/date-picker 的算法（calendar 是它的日历视图）；
        // selected 只传首位选中，isInRange 等判定由渲染层按 selection 另行计算
        const days = generateCalendarDays(
          shifted.year,
          shifted.month,
          selectedDates[0] ?? null,
          null,
          null,
          today,
        )
        // 每 7 天切一行，交给 role="row" 渲染
        const rows: (typeof days)[] = []
        for (let r = 0; r < days.length; r += 7) rows.push(days.slice(r, r + 7))
        return { ...shifted, rows }
      }),
    [panelCount, cursor, selectedDates, today],
  )

  // 周表头：语言包 datepicker.weeks 是键值对象（sun~sat），按固定序逐键取用
  const weekLabels = useMemo(
    () =>
      (['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const).map((key) => ({
        key,
        label: t(`datepicker.weeks.${key}`, WEEK_FALLBACKS[key]),
      })),
    // version 入参：语言切换后 t() 取到新语言的周名
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, version],
  )

  /** 面板标题按语言包模板拼装：月名走 datepicker.months 数组（tm()），顺序与连接符由模板决定 */
  const panelTitle = useCallback(
    (panel: { year: number; month: number }) => {
      const monthNames = tm('datepicker.months', [])
      return formatMessage(t('datepicker.panelTitle', '{year}年{month}'), {
        year: panel.year,
        month: monthNames[panel.month] ?? String(panel.month + 1),
      })
    },
    // version 入参：语言切换后 tm / t 取到新语言的月名与模板
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, tm, version],
  )

  // —— 焦点与键盘 ——

  const isFocusTarget = useCallback((date: Date) => isSameDay(date, focusDate), [focusDate])

  const shiftMonth = useCallback((delta: number) => {
    setCursor((prev) => shiftCalendarMonth(prev.year, prev.month, delta))
  }, [])

  /** 焦点日平移：越出当前面板月份时游标跟着翻页，返回新的焦点日供键盘选中继续 */
  const moveFocus = useCallback(
    (days: number): Date => {
      const next = clampDateToRange(shiftCalendarDate(focusDate, days), range)
      setFocusDate(next)
      const inPanels = panelMonths.some(
        (p) => p.year === next.getFullYear() && p.month === next.getMonth(),
      )
      if (!inPanels) setCursor({ year: next.getFullYear(), month: next.getMonth() })
      return next
    },
    [focusDate, range, panelMonths],
  )

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>): void => {
      // PageUp / PageDown 只翻月不动焦点日，返回 null 表示焦点日不变
      const moves: Record<string, () => Date | null> = {
        [LH_KEYS.ArrowRight]: () => moveFocus(1),
        [LH_KEYS.ArrowLeft]: () => moveFocus(-1),
        [LH_KEYS.ArrowDown]: () => moveFocus(7),
        [LH_KEYS.ArrowUp]: () => moveFocus(-7),
        [LH_KEYS.Home]: () => moveFocus(-6),
        [LH_KEYS.End]: () => moveFocus(6),
        [LH_KEYS.PageUp]: () => {
          shiftMonth(-1)
          return null
        },
        [LH_KEYS.PageDown]: () => {
          shiftMonth(1)
          return null
        },
      }
      const move = moves[event.key]
      if (!move) return
      event.preventDefault()
      const moved = move()
      const target = clampDateToRange(moved ?? focusDate, range)
      if (!isDisabled(target)) select(target)
    },
    [moveFocus, shiftMonth, focusDate, range, isDisabled, select],
  )

  // —— input 模式 ——

  const inputPlaceholder = placeholder || t('select.placeholder', '请选择')

  const inputText = useMemo(() => {
    if (selectedDates.length === 0) return ''
    if (selection === 'range' && selectedDates.length === 2) {
      return `${formatDate(selectedDates[0])} ~ ${formatDate(selectedDates[1])}`
    }
    return formatDate(selectedDates[0])
  }, [selectedDates, selection])

  const togglePanel = useCallback(() => setPanelOpen((open) => !open), [])

  // input 模式点击组件外部收起面板（panel 模式在处理器内短路，行为不变）
  const getRootEl = useCallback(() => [rootRef.current], [])
  useLhClickOutside(getRootEl, () => {
    if (!isInputMode || !panelOpen) return
    setPanelOpen(false)
  })

  // —— 样式 ——

  const rootClasses = useMemo(() => {
    const classes = getCalendarClassNames()
    if (isInputMode) classes.push('lh-calendar--input')
    if (panelOpen) classes.push('lh-calendar--open')
    return classes.join(' ')
  }, [isInputMode, panelOpen])

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const prevMonthLabel = t('datepicker.prevMonth', '上一月')
  const nextMonthLabel = t('datepicker.nextMonth', '下一月')

  /** 单元格 aria-label：yyyy-MM-dd（读屏按日期播报） */
  const cellAria = useCallback((date: Date) => formatDate(date), [])

  return {
    // 引用与状态
    rootRef,
    panelOpen,
    isInputMode,
    // input 模式
    inputText,
    inputPlaceholder,
    togglePanel,
    // 面板
    panelMonths,
    panelTitle,
    weekLabels,
    prevMonthLabel,
    nextMonthLabel,
    shiftMonth,
    // 选中判定
    isSelected,
    isWithinSpan,
    isFocusTarget,
    isDisabled,
    cellAria,
    // 交互
    select,
    handleKeyDown,
    // 样式
    rootClasses,
    sxStyle,
  }
}
