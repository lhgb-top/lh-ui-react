/**
 * TimePicker 胶水层：share/core/time-picker 纯函数 + 时分秒状态机 + 列步进
 *
 * 对应 plus 的 packages/components/time-picker/src/index.vue 的 <script setup> 部分。
 * 定位（useLhPopper）/ 点击外部 / 过渡由 TimePicker.tsx 侧承接，本层只管状态与语义。
 *
 * 键盘与滚轮行为逐条对齐 plus：触发器 Enter / Space / ArrowDown 开面板并把焦点
 * 放进小时列，Escape 关闭；列内 ArrowUp / ArrowDown 按 step 步进时刻（含回绕与
 * 范围收敛）、ArrowLeft / ArrowRight 在时分秒列间跳焦、Enter / Space 确认、
 * Escape 关闭并归还焦点。
 */
import { useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  clampTimeValue,
  createDateTime,
  extractTime,
  filterTimeColumnByRange,
  formatTime,
  generateTimeColumn,
  getHourRange,
  getTimePickerClassNames,
  getTimePickerPanelAria,
  getTimePickerTriggerAria,
  isValidTime,
  wrapTimeValueInRange,
} from '@lh-ui/share/core/time-picker'
import { isActivationKey, isEscapeKey, LH_KEYS, sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import { LhFormItemContext } from '../form/context'
import type { KeyboardEvent } from 'react'
import type { LhTimePickerProps } from './types'

/** 时间列类型（小时 / 分钟 / 秒） */
export type LhTimeColumnType = 'hour' | 'minute' | 'second'

export function useLhTimePicker(props: LhTimePickerProps, updatePosition?: () => void) {
  const {
    size = 'medium',
    disabled = false,
    clearable = true,
    placeholder,
    format = 'HH:mm:ss',
    readonly = true,
    arrowControl = false,
    start = 0,
    end = 24,
    stepHour = 1,
    stepMinute = 1,
    stepSecond = 1,
    onChange,
  } = props

  const formItem = useContext(LhFormItemContext)
  const { t } = useLhLocale()

  const [internalValue, setInternalValue] = useControlled<Date | null>({
    value: props.value,
    defaultValue: props.defaultValue ?? null,
  })

  const [isOpen, setIsOpen] = useState(false)
  // isOpen 的同步镜像：focus 重试流据此放弃「已关闭但仍在退场动画里的面板」抢焦点
  const isOpenRef = useRef(false)
  useEffect(() => {
    isOpenRef.current = isOpen
  }, [isOpen])
  /** 当前悬停（--selecting）的列，仅服务列头高亮样式 */
  const [selecting, setSelecting] = useState<LhTimeColumnType | null>(null)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const hourBodyRef = useRef<HTMLDivElement | null>(null)
  const minuteBodyRef = useRef<HTMLDivElement | null>(null)
  const secondBodyRef = useRef<HTMLDivElement | null>(null)
  const panelId = `lh-time-picker-panel-${useId()}`

  // —— 小时列有效范围（core 纯函数：start/end 与 0~23 求交集） ——
  const hourRange = useMemo(() => getHourRange(start, end), [start, end])

  // —— 时分秒状态 ——
  // 初始锚定：有合法 Date 值落在选中值，否则归零（对齐 plus 的 watch(modelValue, immediate)）
  const initTime =
    internalValue instanceof Date && !isNaN(internalValue.getTime())
      ? extractTime(internalValue)
      : null
  const [hour, setHour] = useState(() =>
    initTime ? clampTimeValue(initTime.hours, hourRange.start, hourRange.end) : 0,
  )
  const [minute, setMinute] = useState(() => initTime?.minutes ?? 0)
  const [second, setSecond] = useState(() => initTime?.seconds ?? 0)

  /** 焦点搬运计数：面板挂载晚一帧（过渡 hook 二次渲染），effect 内未就绪时重试 */
  const [focusTick, setFocusTick] = useState(0)

  // 外部值变化时同步时分秒（对齐 plus 的 watch(modelValue)）；初始锚定已在 useState 完成
  useEffect(() => {
    if (internalValue instanceof Date && !isNaN(internalValue.getTime())) {
      const time = extractTime(internalValue)
      // 超出 start/end 范围的选中小时收敛回可选区间（默认全量程时保持原值）
      setHour(clampTimeValue(time.hours, hourRange.start, hourRange.end))
      setMinute(time.minutes)
      setSecond(time.seconds)
    }
    // hourRange 仅在渲染闭包中读取当前值，plus 的 watch 亦只挂 modelValue
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [internalValue])

  // —— 列数据（core 纯函数） ——
  const showSecond = format.includes('ss')

  /** 键盘可达的列顺序：不含秒时只有时分两列（与模板条件渲染同源） */
  const columnOrder = useMemo<LhTimeColumnType[]>(
    () => (showSecond ? ['hour', 'minute', 'second'] : ['hour', 'minute']),
    [showSecond],
  )

  const hourOptions = useMemo(
    () =>
      filterTimeColumnByRange(
        generateTimeColumn('hour', stepHour),
        hourRange.start,
        hourRange.end,
      ).map((c) => ({ ...c, isSelected: c.value === hour })),
    [stepHour, hourRange, hour],
  )

  const minuteOptions = useMemo(
    () =>
      generateTimeColumn('minute', stepMinute).map((c) => ({
        ...c,
        isSelected: c.value === minute,
      })),
    [stepMinute, minute],
  )

  const secondOptions = useMemo(
    () =>
      generateTimeColumn('second', stepSecond).map((c) => ({
        ...c,
        isSelected: c.value === second,
      })),
    [stepSecond, second],
  )

  // —— 显隐 ——
  /** 把面板内部列同步回当前绑定值，避免上一轮未确认关闭后的残留态被新开的面板看到 */
  const syncColumnsFromModel = useCallback(() => {
    if (internalValue instanceof Date && !isNaN(internalValue.getTime())) {
      const time = extractTime(internalValue)
      setHour(clampTimeValue(time.hours, hourRange.start, hourRange.end))
      setMinute(time.minutes)
      setSecond(time.seconds)
    }
  }, [internalValue, hourRange])

  const open = useCallback(() => {
    if (disabled) return
    syncColumnsFromModel()
    setIsOpen(true)
  }, [disabled, syncColumnsFromModel])

  const close = useCallback(() => setIsOpen(false), [])

  /** 关闭并把焦点归还触发器（键盘提交 / Escape 路径） */
  const closeWithFocusBack = useCallback(() => {
    setIsOpen(false)
    rootRef.current?.querySelector<HTMLElement>('.lh-time-picker__input')?.focus()
  }, [])

  /** 打开面板并把焦点送进小时列（触发器键盘路径；面板晚一帧挂载，由 focusTick effect 兑现） */
  const openWithFocus = useCallback(() => {
    setIsOpen(true)
    setFocusTick((v) => v + 1)
  }, [])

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
      hourBodyRef.current?.focus()
    }
    focusNow(0)
    return () => {
      if (retryTimer) clearTimeout(retryTimer)
    }
  }, [focusTick, updatePosition])

  // —— 值提交 ——
  const handleClear = useCallback(() => {
    setInternalValue(null)
    onChange?.(null)
    setIsOpen(false)
  }, [setInternalValue, onChange])

  const confirmSelection = useCallback(() => {
    if (!isValidTime(hour, minute, second)) return
    const newDate = createDateTime(internalValue, hour, minute, second)
    setInternalValue(newDate)
    onChange?.(newDate)
    closeWithFocusBack()
  }, [hour, minute, second, internalValue, setInternalValue, onChange, closeWithFocusBack])

  // —— 选择与步进 ——
  const handleSelect = useCallback((type: LhTimeColumnType, value: number) => {
    if (type === 'hour') setHour(value)
    else if (type === 'minute') setMinute(value)
    else setSecond(value)
  }, [])

  /** 「此刻」：当前时间同样收敛到 start/end 范围内（默认全量程时保持原值） */
  const selectNow = useCallback(() => {
    const now = new Date()
    setHour(clampTimeValue(now.getHours(), hourRange.start, hourRange.end))
    setMinute(now.getMinutes())
    setSecond(now.getSeconds())
  }, [hourRange])

  /**
   * 步进一档（滚轮 / 箭头按钮 / 方向键共用同一套数值逻辑，对齐 plus 的 onWheel）：
   * 时按范围回绕（wrapTimeValueInRange 收拢回 start/end），分 / 秒全量程回绕
   */
  const stepColumn = useCallback(
    (type: LhTimeColumnType, direction: 1 | -1) => {
      if (type === 'hour') {
        setHour((h) =>
          wrapTimeValueInRange(
            (h + direction * stepHour + 24) % 24,
            hourRange.start,
            hourRange.end,
          ),
        )
      } else if (type === 'minute') {
        setMinute((m) => (m + direction * stepMinute + 60) % 60)
      } else {
        setSecond((s) => (s + direction * stepSecond + 60) % 60)
      }
    },
    [stepHour, stepMinute, stepSecond, hourRange],
  )

  /** 把焦点移到指定列的 listbox 主体（左右方向键跨列跳焦） */
  const focusColumn = useCallback((type: LhTimeColumnType) => {
    const refs = {
      hour: hourBodyRef,
      minute: minuteBodyRef,
      second: secondBodyRef,
    } as const
    refs[type].current?.focus()
  }, [])

  // —— 面板就绪后的副作用：滚轮接管 + 初始滚动定位 ——
  useEffect(() => {
    if (!isOpen) return
    let timer: ReturnType<typeof setTimeout> | null = null
    let disposed = false
    const offs: (() => void)[] = []

    /** 把列体内当前激活项滚到可视中部（plus 的 scrollToActive） */
    const scrollToActive = (body: HTMLElement | null) => {
      body
        ?.querySelector('.lh-time-picker-panel__column-item--active')
        ?.scrollIntoView({ block: 'center' })
    }

    const attach = () => {
      if (disposed) return
      const hourEl = hourBodyRef.current
      const minuteEl = minuteBodyRef.current
      const secondEl = showSecond ? secondBodyRef.current : null
      if (!hourEl || !minuteEl || (showSecond && !secondEl)) {
        // 面板首次打开要等过渡 hook 挂载（晚一帧）；未就绪时排到下一任务重试
        timer = setTimeout(attach)
        return
      }
      // 滚轮接管：React 根节点的 wheel 监听是 passive（preventDefault 失效），
      // 列体内的原生滚动会与步进后的 scrollIntoView 打架，改挂非 passive 原生监听
      const targets: [HTMLElement, LhTimeColumnType][] = [
        [hourEl, 'hour'],
        [minuteEl, 'minute'],
      ]
      if (secondEl) targets.push([secondEl, 'second'])
      for (const [el, type] of targets) {
        const onWheel = (event: WheelEvent) => {
          event.preventDefault()
          stepColumn(type, event.deltaY > 0 ? 1 : -1)
        }
        el.addEventListener('wheel', onWheel, { passive: false })
        offs.push(() => el.removeEventListener('wheel', onWheel))
      }
      // 打开面板时把各列激活项滚进可视区（plus 仅在步进后滚动，此处补上首次定位）
      scrollToActive(hourEl)
      scrollToActive(minuteEl)
      scrollToActive(secondEl)
    }
    attach()

    return () => {
      disposed = true
      if (timer) clearTimeout(timer)
      offs.forEach((off) => off())
    }
  }, [isOpen, showSecond, stepColumn])

  // 步进后把激活项滚进可视区（等价 plus 的 onWheel → scrollToActive）；
  // 打开瞬间的初始定位由上面面板就绪 effect 负责，isOpen 不进依赖
  useEffect(() => {
    if (!isOpen) return
    const scrollToActive = (body: HTMLElement | null) => {
      body
        ?.querySelector('.lh-time-picker-panel__column-item--active')
        ?.scrollIntoView({ block: 'center' })
    }
    scrollToActive(hourBodyRef.current)
    scrollToActive(minuteBodyRef.current)
    scrollToActive(secondBodyRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hour, minute, second])

  // —— 键盘（逐条对齐 plus） ——
  /**
   * 列键盘：与滚轮共用 stepColumn 的数值逻辑
   * - 上 / 下：按 step 增减时刻（含回绕与范围收敛）
   * - 左 / 右：在时分秒列之间跳焦
   * - Enter / Space：确认当前时刻并关闭（键盘用户无需再 Tab 到底部按钮）
   * - Escape：关闭并把焦点还给触发器
   */
  const onColumnKeydown = useCallback(
    (event: KeyboardEvent<HTMLElement>, type: LhTimeColumnType) => {
      if (event.key === LH_KEYS.ArrowUp) {
        event.preventDefault()
        stepColumn(type, -1)
      } else if (event.key === LH_KEYS.ArrowDown) {
        event.preventDefault()
        stepColumn(type, 1)
      } else if (event.key === LH_KEYS.ArrowRight || event.key === LH_KEYS.ArrowLeft) {
        const idx = columnOrder.indexOf(type)
        const nextIdx = event.key === LH_KEYS.ArrowRight ? idx + 1 : idx - 1
        if (nextIdx >= 0 && nextIdx < columnOrder.length) {
          event.preventDefault()
          focusColumn(columnOrder[nextIdx]!)
        }
      } else if (isActivationKey(event)) {
        event.preventDefault()
        confirmSelection()
      } else if (isEscapeKey(event)) {
        event.preventDefault()
        closeWithFocusBack()
      }
    },
    [stepColumn, columnOrder, focusColumn, confirmSelection, closeWithFocusBack],
  )

  /**
   * 触发器键盘：Enter / Space / ArrowDown 开面板并把焦点放进小时列，
   * Escape 关面板（点击外部之外的纯键盘关闭路径）
   */
  const onTriggerKeydown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (disabled) return
      if (isEscapeKey(event)) {
        if (isOpen) {
          event.preventDefault()
          closeWithFocusBack()
        }
      } else if (isActivationKey(event) || event.key === LH_KEYS.ArrowDown) {
        if (!isOpen) {
          event.preventDefault()
          openWithFocus()
        }
      }
    },
    [disabled, isOpen, closeWithFocusBack, openWithFocus],
  )

  // —— 展示 ——
  /** 占位文案：优先 props，缺省把 format 的 HH / mm / ss 转成语言包的时 / 分 / 秒 */
  const displayPlaceholder =
    placeholder ||
    format
      .replace('HH', t('timepicker.hour', '时'))
      .replace('mm', t('timepicker.minute', '分'))
      .replace('ss', t('timepicker.second', '秒'))

  const formatDisplay = useMemo(() => {
    // 触发器回显只看绑定值：面板内未确认的改动（点列改动 → 点外部/Esc 关闭）不计入，
    // 否则触发器会显示一个从未提交的时间、与 v-model 矛盾。范围外小时按可选区间收敛
    if (!internalValue) return ''
    if (!(internalValue instanceof Date) || isNaN(internalValue.getTime())) return ''
    const time = extractTime(internalValue)
    const hours = clampTimeValue(time.hours, hourRange.start, hourRange.end)
    return formatTime(hours, time.minutes, time.seconds, format)
  }, [internalValue, hourRange, format])

  const rootClasses = useMemo(
    () => getTimePickerClassNames({ size, disabled, visible: isOpen }).join(' '),
    [size, disabled, isOpen],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const triggerAria = useMemo(
    () => getTimePickerTriggerAria(isOpen, panelId),
    [isOpen, panelId],
  )
  const panelAria = useMemo(() => getTimePickerPanelAria(panelId), [panelId])

  /** 各列 listbox 的语义文案（aria-label） */
  const columnLabels = useMemo(
    () => ({
      hour: t('timepicker.hourLabel', '小时'),
      minute: t('timepicker.minuteLabel', '分钟'),
      second: t('timepicker.secondLabel', '秒'),
    }),
    // t 引用稳定，语言切换靠 useLhLocale 的 version 订阅触发重渲染
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  return {
    // 值与状态
    internalValue,
    isOpen,
    hour,
    minute,
    second,
    showSecond,
    columnOrder,
    hourOptions,
    minuteOptions,
    secondOptions,
    selecting,
    setSelecting,
    // refs 与 id
    rootRef,
    panelRef,
    hourBodyRef,
    minuteBodyRef,
    secondBodyRef,
    panelId,
    // 文案
    t,
    displayPlaceholder,
    formatDisplay,
    columnLabels,
    // 判定
    disabled,
    clearable,
    readonly,
    arrowControl,
    formItemErrorMessage: formItem.errorMessage,
    // 行为
    open,
    close,
    handleClear,
    handleSelect,
    selectNow,
    confirmSelection,
    stepColumn,
    focusColumn,
    onColumnKeydown,
    onTriggerKeydown,
    // 样式
    rootClasses,
    sxStyle,
    triggerAria,
    panelAria,
  }
}
