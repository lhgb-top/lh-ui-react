/**
 * DatePicker 胶水层：share/core/date-picker 纯函数 + 面板状态机 + roving tabindex
 *
 * 对应 plus 的 packages/components/date-picker/src/index.vue 的 <script setup> 部分。
 * 定位（useLhPopper）/ 点击外部 / 过渡由 DatePicker.tsx 侧承接，本层只管状态与语义。
 *
 * 键盘行为逐条对齐 plus：触发器 Enter / Space / 方向键 / Home / End 打开，
 * Escape 关闭；日期网格方向键移动（含翻月翻年）、PageUp / PageDown 翻月保列位、
 * Enter / Space 选中；月份 / 年份网格循环移动。plus 的「翻页后落点」依赖
 * watch(calendarDays) 兑现，此处全部改为同步纯函数预算（generateCalendarDays
 * 可对任意年月直接出网格），省去挂起态。
 */
import { useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  formatDate,
  generateCalendarDays,
  generateMonths,
  generateYears,
  getDatePickerClassNames,
  getDatePickerPanelAria,
  getDatePickerTriggerAria,
  isDateDisabled,
  isSameDay,
} from '@lh-ui/share/core/date-picker'
import {
  getNextGridCell,
  isActivationKey,
  isArrowKey,
  isEscapeKey,
  isHomeOrEndKey,
  LH_KEYS,
  sxToStyle,
} from '@lh-ui/share/core/shared'
import type { LhDatePickerDayData } from '@lh-ui/share/core/date-picker'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import { LhFormItemContext } from '../form/context'
import type { KeyboardEvent } from 'react'
import type { LhDatePickerProps } from './types'

/** 面板视图：日期日历 ⇄ 月份网格 ⇄ 年份网格（点标题逐级下钻） */
type PanelView = 'date' | 'month' | 'year'

export function useLhDatePicker(props: LhDatePickerProps, updatePosition?: () => void) {
  const {
    mode = 'date',
    size = 'medium',
    disabled = false,
    clearable = true,
    placeholder,
    format = 'yyyy-MM-dd',
    readonly = true,
    rangeSeparator = '~',
    cellClassName,
    onChange,
  } = props

  const formItem = useContext(LhFormItemContext)
  const { t } = useLhLocale()

  const [internalValue, setInternalValue] = useControlled<Date | [Date, Date] | null>({
    // 仅传 value 时不制造假 defaultValue，避免触发 useControlled 的混用警告
    value: props.value,
    defaultValue: props.defaultValue,
  })

  const [isOpen, setIsOpen] = useState(false)
  // isOpen 的同步镜像：focus 重试流据此放弃「已关闭但仍在退场动画里的面板」抢焦点
  const isOpenRef = useRef(false)
  useEffect(() => {
    isOpenRef.current = isOpen
  }, [isOpen])
  // 今日锚点：实例级固定一次（对齐 plus 的 today ref），面板的 isToday 高亮不随重渲染漂移
  const [today] = useState(() => new Date())
  // 初始锚定：有选中值落在选中值，否则今天（对齐 plus 的 watch(modelValue, immediate)）
  const initAnchor = internalValue instanceof Date ? internalValue : today
  const [currentYear, setCurrentYear] = useState(() => initAnchor.getFullYear())
  const [currentMonth, setCurrentMonth] = useState(() => initAnchor.getMonth())
  /** 面板内暂选值：确认前只改高亮不回写（对齐 plus 的 tempSelection） */
  const [tempSelection, setTempSelection] = useState<Date | null>(null)
  const [viewMode, setViewMode] = useState<PanelView>('date')

  // roving tabindex 的显式聚焦下标（-1 时回退到锚点）
  const [focusDayIndex, setFocusDayIndex] = useState(-1)
  const [focusMonthIndex, setFocusMonthIndex] = useState(-1)
  const [focusYearIndex, setFocusYearIndex] = useState(-1)

  // 焦点搬运计数：状态批量更新后由 effect 统一聚焦（等价 plus 的 nextTick）
  const [focusTick, setFocusTick] = useState(0)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const panelId = `lh-date-picker-panel-${useId()}`

  // —— 语言包文案 ——
  const yearLabel = t('datepicker.year', '年')
  const monthLabel = t('datepicker.month', '月')
  const weekDays = useMemo(
    () => [
      t('datepicker.weeks.sun', '日'),
      t('datepicker.weeks.mon', '一'),
      t('datepicker.weeks.tue', '二'),
      t('datepicker.weeks.wed', '三'),
      t('datepicker.weeks.thu', '四'),
      t('datepicker.weeks.fri', '五'),
      t('datepicker.weeks.sat', '六'),
    ],
    // t 引用稳定，语言切换靠 useLhLocale 的 version 订阅触发重渲染
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  /** 月份格文案消费 datepicker.month1~12 死键（en: Jan…Dec） */
  const monthName = useCallback(
    (month: number) => t(`datepicker.month${month + 1}`, `${month + 1}月`),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  // —— 网格数据（core 纯函数） ——
  const calendarDays = useMemo(
    () => generateCalendarDays(currentYear, currentMonth, tempSelection, null, null, today),
    [currentYear, currentMonth, tempSelection, today],
  )
  /** 日历按 7 列分行（供模板渲染 role="row"） */
  const calendarRows = useMemo(() => chunkBy(calendarDays, 7), [calendarDays])

  const monthCells = useMemo(
    () => generateMonths(currentYear, mode === 'month' ? tempSelection : null),
    [currentYear, tempSelection, mode],
  )
  /** 月份网格按 3 列分行（面板样式为 repeat(3, 1fr)） */
  const monthRows = useMemo(() => chunkBy(monthCells, 3), [monthCells])

  // 年份网格以 12 年为一个十年段（generateYears 固定产出 12 项）
  const decadeStart = Math.floor(currentYear / 12) * 12
  const yearCells = useMemo(
    () => generateYears(decadeStart, mode === 'year' ? tempSelection : null),
    [decadeStart, tempSelection, mode],
  )
  /** 年份网格按 4 列分行（面板样式为 repeat(4, 1fr)） */
  const yearRows = useMemo(() => chunkBy(yearCells, 4), [yearCells])

  /** 月份网格落点：选中月优先，否则首格 */
  const monthFocusIndex = useMemo(() => {
    if (focusMonthIndex !== -1) return focusMonthIndex
    const idx = monthCells.findIndex((m) => m.isSelected)
    return idx >= 0 ? idx : 0
  }, [focusMonthIndex, monthCells])

  /** 年份网格落点：选中年优先，否则首格 */
  const yearFocusIndex = useMemo(() => {
    if (focusYearIndex !== -1) return focusYearIndex
    const idx = yearCells.findIndex((y) => y.isSelected)
    return idx >= 0 ? idx : 0
  }, [focusYearIndex, yearCells])

  const monthTabIndex = useCallback(
    (index: number) => (index === monthFocusIndex ? 0 : -1),
    [monthFocusIndex],
  )
  const yearTabIndex = useCallback(
    (index: number) => (index === yearFocusIndex ? 0 : -1),
    [yearFocusIndex],
  )

  /** 把焦点移到当前网格的 tabindex=0 格（翻月 / 移动 / 切视图后调用） */
  const focusGridCell = useCallback(() => setFocusTick((v) => v + 1), [])

  useEffect(() => {
    if (!focusTick) return
    let retryTimer: ReturnType<typeof setTimeout> | null = null
    const focusNow = (attempt: number) => {
      const panel = panelRef.current
      if (!isOpenRef.current) return
      if (!panel) {
        // 面板尚未挂载（过渡 hook 晚一帧）：下一任务重试
        if (attempt < 8) retryTimer = setTimeout(() => focusNow(attempt + 1), 16)
        return
      }
      // 焦点必须落在已 fixed 定位的面板上：popperStyle 未写入 DOM 时面板处于
      // body 末尾静态位置，focus 会触发浏览器自动滚动（页面跳转）。未落定则先同步
      // 算一次定位再排到下一任务重试（~16ms × 8 次足够覆盖 rAF 缺失环境）
      if (panel.style.position !== 'fixed' || panel.style.top === '') {
        updatePosition?.()
        if (attempt < 8) retryTimer = setTimeout(() => focusNow(attempt + 1), 16)
        return
      }
      panel.querySelector<HTMLElement>('[role="grid"] [tabindex="0"]')?.focus()
    }
    focusNow(0)
    return () => {
      if (retryTimer) clearTimeout(retryTimer)
    }
  }, [focusTick, updatePosition])

  /** 面板关闭后把焦点归还触发器（键盘提交 / Escape 关闭时避免焦点丢失） */
  const returnFocusToTrigger = useCallback(() => {
    rootRef.current?.querySelector<HTMLElement>('.lh-date-picker__input')?.focus()
  }, [])

  // —— 禁用 / 选中判定（core 纯函数） ——
  /**
   * 对齐 plus 的 isDayDisabled(date, null, null, null)：min / max / disabledDate
   * props 在 plus 尚未开放（types 无此三项），判定恒 false；core 通路已就绪，
   * 后续 props 扩展时只需在这里换参数
   */
  const isDayDisabled = useCallback((date: Date) => isDateDisabled(date, null, null, null), [])

  /** 网格焦点锚点：选中日优先，否则今天，否则首格（均跳过禁用） */
  const anchorDayIndex = useMemo(() => {
    const selected = calendarDays.findIndex((d) => d.isSelected && !isDayDisabled(d.date))
    if (selected >= 0) return selected
    const todayIdx = calendarDays.findIndex((d) => d.isToday && !isDayDisabled(d.date))
    if (todayIdx >= 0) return todayIdx
    return 0
  }, [calendarDays, isDayDisabled])

  /** 网格实际落点：显式聚焦优先，否则回退锚点 */
  const gridFocusIndex = focusDayIndex === -1 ? anchorDayIndex : focusDayIndex

  const dayTabIndex = useCallback(
    (index: number) => (index === gridFocusIndex ? 0 : -1),
    [gridFocusIndex],
  )

  const isDaySelected = useCallback(
    (date: Date) => (tempSelection ? isSameDay(date, tempSelection) : false),
    [tempSelection],
  )

  /** cellClassName：给日期单元格追加自定义类，回调返回空值时安全跳过 */
  const dayCustomClass = useCallback(
    (date: Date) => cellClassName?.(date) || undefined,
    [cellClassName],
  )

  // —— 显隐 ——
  const open = useCallback(() => {
    if (disabled) return
    setIsOpen(true)
    const hasValue = internalValue instanceof Date
    setTempSelection(hasValue ? internalValue : null)
    // 每次打开都锚定到选中值（无值则今天），避免停留在上次浏览的月份
    const anchor = hasValue ? internalValue : new Date()
    setCurrentYear(anchor.getFullYear())
    setCurrentMonth(anchor.getMonth())
    // 月份 / 年份模式打开时直接落在对应网格
    const nextView: PanelView = mode === 'month' ? 'month' : mode === 'year' ? 'year' : 'date'
    setViewMode(nextView)
    // 打开时重置显式聚焦，让落点回退到锚点（选中日 / 今天）
    setFocusDayIndex(-1)
    setFocusMonthIndex(-1)
    setFocusYearIndex(-1)
    // 弹层打开后把焦点送进网格（WAI-ARIA 弹层模式：弹层内应有一个初始焦点）
    if (nextView === 'date') focusGridCell()
  }, [disabled, internalValue, mode, focusGridCell])

  const close = useCallback(() => setIsOpen(false), [])

  /** 关闭并把焦点归还触发器（键盘提交 / Escape 路径） */
  const closeWithFocusBack = useCallback(() => {
    setIsOpen(false)
    returnFocusToTrigger()
  }, [returnFocusToTrigger])

  // —— 值提交 ——
  const handleClear = useCallback(() => {
    setInternalValue(null)
    onChange?.(null)
    setTempSelection(null)
    setIsOpen(false)
  }, [setInternalValue, onChange])

  const confirmSelection = useCallback(() => {
    // datetime / range 模式尚未实现时间选择与区间选择 UI（产品决策项，见 plus 台账 P-08）：
    // 外部已传入区间值（数组）时不得用单个 Date 覆盖——此前会静默丢失区间数据
    if (Array.isArray(internalValue)) {
      closeWithFocusBack()
      return
    }
    const val = tempSelection
    setInternalValue(val)
    onChange?.(val)
    closeWithFocusBack()
  }, [internalValue, tempSelection, setInternalValue, onChange, closeWithFocusBack])

  // —— 面板导航 ——
  const handleDayClick = useCallback(
    (day?: { date: Date; isCurrentMonth?: boolean }) => {
      if (!day) return
      if (isDayDisabled(day.date)) return
      setTempSelection(day.date)
      // 点击相邻月份的填充格时，面板跟随跳到该月
      if (!day.isCurrentMonth) {
        setCurrentYear(day.date.getFullYear())
        setCurrentMonth(day.date.getMonth())
      }
    },
    [isDayDisabled],
  )

  const selectToday = useCallback(() => {
    const now = new Date()
    setTempSelection(now)
    // 面板跟随跳到今天所在的年月，并从月份 / 年份视图回到日历视图
    setCurrentYear(now.getFullYear())
    setCurrentMonth(now.getMonth())
    setViewMode('date')
    // 重置显式聚焦，让锚点重新落在今天
    setFocusDayIndex(-1)
    focusGridCell()
  }, [focusGridCell])

  /** 翻月 / 翻年：date 视图按月，month 视图按年，year 视图按 12 年段 */
  const moveUnit = useCallback(
    (delta: 1 | -1, entryFocus?: (total: number) => number) => {
      let nextYear = currentYear
      let nextMonth = currentMonth
      if (viewMode === 'year') {
        nextYear = currentYear + delta * 12
      } else if (viewMode === 'month') {
        nextYear = currentYear + delta
      } else {
        nextMonth = currentMonth + delta
        if (nextMonth < 0) {
          nextMonth = 11
          nextYear -= 1
        }
        if (nextMonth > 11) {
          nextMonth = 0
          nextYear += 1
        }
      }
      setCurrentYear(nextYear)
      setCurrentMonth(nextMonth)
      // 翻页后兑现「进入侧落点」并聚焦：直接对新月份预算网格（等价 plus 的
      // pendingGridFocus + watch(calendarDays)，纯函数可同步完成）
      if (entryFocus && viewMode === 'date') {
        const days = generateCalendarDays(nextYear, nextMonth, tempSelection, null, null, today)
        setFocusDayIndex(resolveEnabledIndex(days, entryFocus(days.length), isDayDisabled))
        focusGridCell()
      }
    },
    [viewMode, currentYear, currentMonth, tempSelection, today, isDayDisabled, focusGridCell],
  )

  const toggleView = useCallback(() => {
    // 逐级下钻：日期 → 月份 → 年份；年份视图点标题回月份
    setViewMode((v) => (v === 'date' ? 'month' : v === 'month' ? 'year' : 'month'))
  }, [])

  const handleMonthClick = useCallback(
    (m: { month: number }) => {
      if (disabled) return
      // 月份模式：点击即选中并关闭；日期模式：仅切换到该月的日历
      if (mode === 'month') {
        const val = new Date(currentYear, m.month, 1)
        setTempSelection(val)
        setInternalValue(val)
        onChange?.(val)
        closeWithFocusBack()
        return
      }
      setCurrentMonth(m.month)
      setViewMode('date')
      // 切到日历视图后把焦点送进日期网格
      setFocusDayIndex(-1)
      focusGridCell()
    },
    [disabled, mode, currentYear, setInternalValue, onChange, closeWithFocusBack, focusGridCell],
  )

  const handleYearClick = useCallback(
    (y: { year: number }) => {
      if (disabled) return
      // 年份模式：点击即选中并关闭；其余：仅切换到该年的月份网格
      if (mode === 'year') {
        const val = new Date(y.year, 0, 1)
        setTempSelection(val)
        setInternalValue(val)
        onChange?.(val)
        closeWithFocusBack()
        return
      }
      setCurrentYear(y.year)
      setViewMode('month')
      // 切到月份视图后把焦点送进月份网格
      setFocusMonthIndex(-1)
      focusGridCell()
    },
    [disabled, mode, setInternalValue, onChange, closeWithFocusBack, focusGridCell],
  )

  // —— 键盘（逐条对齐 plus） ——
  /**
   * 触发器键盘行为：Enter / Space / 方向键 / Home / End 打开面板，Escape 关闭
   *
   * 触发器本身是可聚焦的容器（tabindex=0），不走原生 button 是因为内部还要放输入框
   */
  const onTriggerKeydown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (disabled) return
      if (isEscapeKey(event)) {
        if (isOpen) event.preventDefault()
        setIsOpen(false)
        return
      }
      if (isActivationKey(event) || isArrowKey(event) || isHomeOrEndKey(event)) {
        event.preventDefault()
        open()
      }
    },
    [disabled, isOpen, open],
  )

  /** 日期格键盘导航：方向键移动（含翻月）/ Enter / Space 选中 / Escape 关闭 */
  const onDayKeydown = useCallback(
    (event: KeyboardEvent<HTMLElement>, index: number) => {
      if (disabled) return
      const days = calendarDays

      if (isEscapeKey(event)) {
        event.preventDefault()
        closeWithFocusBack()
        return
      }
      if (isActivationKey(event)) {
        event.preventDefault()
        handleDayClick(days[index])
        return
      }
      if (event.key === LH_KEYS.PageUp || event.key === LH_KEYS.PageDown) {
        event.preventDefault()
        // 翻月后保持列位置（落在同列的某一行）
        moveUnit(event.key === LH_KEYS.PageUp ? -1 : 1, (total) => Math.min(index % 7, total - 1))
        return
      }
      if (!isArrowKey(event) && !isHomeOrEndKey(event)) return

      const total = days.length
      const next = getNextGridCell(index, event.key, { cols: 7, total })
      if (next !== null) {
        event.preventDefault()
        setFocusDayIndex(next)
        focusGridCell()
        return
      }
      // 只处理横向溢出翻月（纵向越过最后一行时，聚焦锚点会自然落到末行）
      if (event.key === LH_KEYS.ArrowRight) {
        event.preventDefault()
        moveUnit(1, () => 0)
      } else if (event.key === LH_KEYS.ArrowLeft) {
        event.preventDefault()
        moveUnit(-1, (last) => last - 1)
      }
    },
    [disabled, calendarDays, closeWithFocusBack, handleDayClick, moveUnit, focusGridCell],
  )

  /** 月份 / 年份网格键盘导航：方向键循环移动 + Enter / Space 选中 + Escape 关闭 */
  const onCellKeydown = useCallback(
    (
      event: KeyboardEvent<HTMLElement>,
      index: number,
      total: number,
      cols: number,
      onActivate: () => void,
    ) => {
      if (disabled) return

      if (isEscapeKey(event)) {
        event.preventDefault()
        closeWithFocusBack()
        return
      }
      if (isActivationKey(event)) {
        event.preventDefault()
        onActivate()
        return
      }
      if (!isArrowKey(event) && !isHomeOrEndKey(event)) return

      const next = getNextGridCell(index, event.key, { cols, total, loop: true })
      if (next !== null) {
        event.preventDefault()
        if (viewMode === 'month') setFocusMonthIndex(next)
        else setFocusYearIndex(next)
      }
    },
    [disabled, viewMode, closeWithFocusBack],
  )

  const onMonthKeydown = useCallback(
    (event: KeyboardEvent<HTMLElement>, index: number) => {
      onCellKeydown(
        event,
        index,
        monthCells.length,
        3,
        () => handleMonthClick(monthCells[index]),
      )
    },
    [onCellKeydown, monthCells, handleMonthClick],
  )

  const onYearKeydown = useCallback(
    (event: KeyboardEvent<HTMLElement>, index: number) => {
      onCellKeydown(
        event,
        index,
        yearCells.length,
        4,
        () => handleYearClick(yearCells[index]),
      )
    },
    [onCellKeydown, yearCells, handleYearClick],
  )

  // —— 展示 ——
  const formatDisplay = useCallback(
    (date: Date) => {
      // 月份 / 年份模式的展示不走日期 format，直接用语言包的年 / 月文案
      if (mode === 'month') {
        return `${date.getFullYear()}${yearLabel} ${date.getMonth() + 1}${monthLabel}`
      }
      if (mode === 'year') return `${date.getFullYear()}${yearLabel}`
      return formatDate(date, format)
    },
    [mode, yearLabel, monthLabel, format],
  )

  /** 占位文案：优先 props，缺省把 format 的 yyyy / MM / dd 转成语言包的年 / 月 / 日 */
  const displayPlaceholder =
    placeholder ||
    format
      .replace('yyyy', t('datepicker.year', '年'))
      .replace('MM', t('datepicker.month', '月'))
      .replace('dd', '日')

  /** 日期格的语义文案：读屏播报完整日期（含星期），表头另有列头（格式对齐 plus） */
  const dayAriaLabel = useCallback(
    (day: { date: Date; day: number }) => {
      const date = day.date
      const week = t(
        `datepicker.weeks.${['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][date.getDay()]}`,
        '',
      )
      const y = date.getFullYear()
      const m = date.getMonth() + 1
      return `${y}年${m}月${day.day}日${week ? ` ${week}` : ''}`
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const rootClasses = useMemo(
    () => getDatePickerClassNames({ size, disabled, visible: isOpen }).join(' '),
    [size, disabled, isOpen],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const triggerAria = useMemo(
    () => getDatePickerTriggerAria(isOpen, panelId),
    [isOpen, panelId],
  )
  const panelAria = useMemo(() => getDatePickerPanelAria(panelId), [panelId])

  // 外部值变化时同步浏览年月（对齐 plus 的 watch(modelValue)）；初始锚定已在 useState 完成
  useEffect(() => {
    if (internalValue instanceof Date) {
      setCurrentYear(internalValue.getFullYear())
      setCurrentMonth(internalValue.getMonth())
    }
  }, [internalValue])

  return {
    // 值与状态
    internalValue,
    isOpen,
    mode,
    viewMode,
    currentYear,
    currentMonth,
    decadeStart,
    tempSelection,
    // refs 与 id
    rootRef,
    panelRef,
    panelId,
    // 文案
    t,
    yearLabel,
    monthLabel,
    weekDays,
    monthName,
    displayPlaceholder,
    formatDisplay,
    dayAriaLabel,
    // 判定
    disabled,
    clearable,
    readonly,
    rangeSeparator,
    isDaySelected,
    isDayDisabled,
    dayCustomClass,
    formItemErrorMessage: formItem.errorMessage,
    // roving tabindex
    dayTabIndex,
    monthTabIndex,
    yearTabIndex,
    // 行为
    open,
    close,
    handleClear,
    confirmSelection,
    selectToday,
    toggleView,
    moveUnit,
    handleDayClick,
    handleMonthClick,
    handleYearClick,
    onTriggerKeydown,
    onDayKeydown,
    onMonthKeydown,
    onYearKeydown,
    // 数据
    calendarRows,
    monthCells,
    monthRows,
    yearCells,
    yearRows,
    // 样式
    rootClasses,
    sxStyle,
    triggerAria,
    panelAria,
  }
}

/** 定长分块（日历 7 列、月份 3 列、年份 4 列共用） */
function chunkBy<T>(items: T[], size: number): T[][] {
  const rows: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size))
  }
  return rows
}

/** 焦点落点不可达（被禁用）时向下一格找最近的可聚焦格（对齐 plus 的 resolveGridFocus） */
function resolveEnabledIndex(
  days: LhDatePickerDayData[],
  raw: number,
  isDayDisabled: (date: Date) => boolean,
): number {
  if (raw < 0 || raw >= days.length) return 0
  if (!isDayDisabled(days[raw].date)) return raw
  const next = days.findIndex((d, i) => i >= raw && !isDayDisabled(d.date))
  return next >= 0 ? next : 0
}
