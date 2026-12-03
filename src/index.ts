/**
 * @lh-ui/react —— lh-ui 家族 web 血脉的 React UI 层
 *
 * 唯一运行时依赖 @lh-ui/share：组件纯逻辑（core）、样式（styles）、主题（theme）、
 * 文案（locales）全部来自 share，本库只写响应式胶水、JSX 与命令式服务。
 *
 * 样式按需引入（与 lh-ui/vue2 对齐，不在本文件注入全量样式）：
 *
 * ```ts
 * import '@lh-ui/react/theme.css'          // 主题变量（必需）
 * import '@lh-ui/react/style/button'       // 组件样式（按需）
 * import '@lh-ui/react/theme-dark.css'     // 暗色预设（可选）
 * ```
 *
 * 无 install 机制：全部为命名导出，按需引入即可。
 */

// ── 组件 ────────────────────────────────────────────────────────────────
export {
  LhConfigProvider,
  useLhConfigProvider,
  useLhConfigContext,
  LhConfigContext,
  type LhConfigProviderProps,
  type LhConfigContextValue,
  type LhThemeableComponent,
} from './components/config-provider'

export {
  LhButton,
  useLhButton,
  type LhButtonProps,
  type LhButtonType,
  type LhButtonSize,
} from './components/button'

export { LhIcon, useLhIcon, type LhIconProps, type LhIconSize } from './components/icon'

export { LhTag, useLhTag, type LhTagProps, type LhTagSize } from './components/tag'

export { LhLink, useLhLink, type LhLinkProps } from './components/link'

export { LhText, useLhText, type LhTextProps } from './components/text'

export {
  LhAutoComplete,
  useLhAutoComplete,
  type LhAutoCompleteProps,
  type LhAutoCompleteInstance,
  type LhAutocompleteOption,
} from './components/autocomplete'

export {
  LhMentions,
  useLhMentions,
  type LhMentionsProps,
  type LhMentionsInstance,
  type LhMentionOption,
} from './components/mentions'

export {
  LhCheckbox,
  LhCheckboxGroup,
  useLhCheckbox,
  useLhCheckboxGroup,
  LhCheckboxGroupContext,
  type LhCheckboxProps,
  type LhCheckboxSize,
  type LhCheckboxGroupProps,
  type LhCheckboxGroupContextValue,
} from './components/checkbox'

export {
  LhRadio,
  LhRadioGroup,
  useLhRadio,
  useLhRadioGroup,
  LhRadioGroupContext,
  type LhRadioProps,
  type LhRadioSize,
  type LhRadioGroupProps,
  type LhRadioGroupContextValue,
} from './components/radio'

export { LhSwitch, useLhSwitch, type LhSwitchProps, type LhSwitchSize } from './components/switch'

export { LhRate, useLhRate, type LhRateProps } from './components/rate'

export { LhSlider, useLhSlider, type LhSliderProps, type LhSliderValue } from './components/slider'

export {
  LhInput,
  useLhInput,
  LH_INPUT_TYPE_CONST,
  type LhInputProps,
  type LhInputSize,
  type LhInputType,
} from './components/input'

export {
  LhInputNumber,
  useLhInputNumber,
  type LhInputNumberProps,
  type LhInputNumberSize,
} from './components/input-number'

export {
  LhForm,
  LhFormItem,
  useLhForm,
  useLhFormItem,
  LhFormContext,
  LhFormItemContext,
  DEFAULT_FORM_CONTEXT,
  DEFAULT_FORM_ITEM_CONTEXT,
  type LhFormProps,
  type LhFormItemProps,
  type LhFormContextValue,
  type LhFormItemContextValue,
  type LhFormInstance,
  type LhFormItemInstance,
  type LhFormLabelPosition,
  type LhFormRule,
} from './components/form'

export {
  LhSelect,
  useLhSelect,
  type LhSelectProps,
  type LhSelectSize,
  type LhSelectInstance,
  type LhSelectOption,
} from './components/select'

export {
  LhColorPicker,
  useLhColorPicker,
  type LhColorPickerProps,
  type LhColorPickerInstance,
} from './components/color-picker'

export {
  LhInputTag,
  useLhInputTag,
  type LhInputTagProps,
  type LhInputTagInstance,
} from './components/input-tag'

export {
  LhCountdown,
  useLhCountdown,
  type LhCountdownProps,
  type LhCountdownInstance,
} from './components/countdown'

export {
  LhCarousel,
  useLhCarousel,
  type LhCarouselProps,
  type LhCarouselInstance,
} from './components/carousel'

export {
  LhCascader,
  useLhCascader,
  type LhCascaderProps,
  type LhCascaderSize,
  type LhCascaderInstance,
  type LhCascaderNode,
  type LhCascaderItemConfig,
} from './components/cascader'

export { LhDatePicker, useLhDatePicker, type LhDatePickerProps } from './components/date-picker'

export {
  LhTimePicker,
  useLhTimePicker,
  type LhTimePickerProps,
  type LhTimeColumnType,
} from './components/time-picker'

export {
  LhDialog,
  useLhDialog,
  DIALOG_TRANSITION_DURATION,
  type LhDialogProps,
  type LhDialogPosition,
  type LhDialogInstance,
} from './components/dialog'

export {
  LhTooltip,
  useLhTooltip,
  TOOLTIP_TRANSITION_DURATION,
  type LhTooltipProps,
  type LhTooltipPlacement,
  type LhTooltipTrigger,
  type LhTooltipEffect,
  type LhTooltipType,
  type LhTooltipInstance,
} from './components/tooltip'

// ── Wave A：布局与反馈基础件 ────────────────────────────────────────────
export {
  LhDivider,
  useLhDivider,
  type LhDividerProps,
  type LhDividerDirection,
  type LhDividerLabelPosition,
} from './components/divider'

export {
  LhSpace,
  useLhSpace,
  type LhSpaceProps,
  type LhSpaceAlignment,
  type LhSpaceSizeInput,
} from './components/space'

export {
  LhRow,
  LhCol,
  useLhRow,
  useLhCol,
  type LhRowProps,
  type LhColProps,
  type LhRowJustify,
  type LhRowAlign,
  type LhBreakpointSizes,
  type LhColSize,
  type LhGridBreakpoint,
  type LhGridSpan,
} from './components/grid'

export { LhCard, useLhCard, type LhCardProps, type LhCardShadow } from './components/card'

export { LhEmpty, useLhEmpty, type LhEmptyProps } from './components/empty'

export { LhBadge, useLhBadge, type LhBadgeProps, type LhBadgeType } from './components/badge'

export {
  LhProgress,
  useLhProgress,
  type LhProgressProps,
  type LhProgressType,
  type LhProgressStatus,
} from './components/progress'

export {
  LhAvatar,
  useLhAvatar,
  type LhAvatarProps,
  type LhAvatarSize,
  type LhAvatarShape,
  type LhAvatarFit,
} from './components/avatar'

export { LhStatistic, useLhStatistic, type LhStatisticProps } from './components/statistic'

export {
  LhChart,
  useLhChart,
  type LhChartProps,
  type LhChartType,
  type LhChartData,
  type LhChartLegendItem,
} from './components/chart'

export {
  LhSkeleton,
  LhSkeletonItem,
  useLhSkeleton,
  useLhSkeletonItem,
  type LhSkeletonProps,
  type LhSkeletonItemProps,
  type LhSkeletonVariant,
} from './components/skeleton'

export { LhAlert, useLhAlert, type LhAlertProps, type LhAlertType } from './components/alert'

export { LhResult, useLhResult, type LhResultProps } from './components/result'

export {
  LhSpinner,
  useLhSpinner,
  type LhSpinnerProps,
  type LhSpinnerSize,
} from './components/spinner'

export {
  LhSegmented,
  useLhSegmented,
  type LhSegmentedProps,
  type LhSegmentedInput,
  type LhSegmentedOption,
  type LhSegmentedValue,
} from './components/segmented'

export {
  LhImage,
  LhImageViewer,
  useLhImage,
  type LhImageProps,
  type LhImageViewerProps,
  type LhImageFit,
} from './components/image'

export {
  LhDescriptions,
  LhDescriptionsItem,
  useLhDescriptions,
  type LhDescriptionsProps,
  type LhDescriptionsItemProps,
} from './components/descriptions'

// ── Table 表格 ─────────────────────────────────────────────────────────
export {
  LhTable,
  useLhTable,
  type LhTableProps,
  type LhTableColumn,
  type LhTableRow,
  type LhTableSortOrder,
  type LhTableAlign,
  type LhTableFilterOption,
} from './components/table'

// ── Wave B：导航组件 ────────────────────────────────────────────────────
export {
  LhBreadcrumb,
  LhBreadcrumbItem,
  useLhBreadcrumb,
  LhBreadcrumbContext,
  type LhBreadcrumbProps,
  type LhBreadcrumbItemProps,
  type LhBreadcrumbContextValue,
} from './components/breadcrumb'

export {
  LhPagination,
  useLhPagination,
  type LhPaginationProps,
  type LhPaginationRangeItem,
  type LhPaginationRangeItemType,
} from './components/pagination'

export {
  LhTabs,
  LhTabPane,
  useLhTabs,
  LhTabsContext,
  type LhTabsProps,
  type LhTabPaneProps,
  type LhTabsContextValue,
  type LhTabsType,
  type LhTabsPosition,
} from './components/tabs'

export {
  LhSteps,
  LhStep,
  useLhSteps,
  LhStepsContext,
  type LhStepsProps,
  type LhStepProps,
  type LhStepsContextValue,
  type LhStepsDirection,
  type LhStepStatus,
} from './components/steps'

// ── Timeline 时间线 ─────────────────────────────────────────────────────
export {
  LhTimeline,
  LhTimelineItem,
  useLhTimeline,
  type LhTimelineProps,
  type LhTimelineItemProps,
  type LhTimelineMode,
  type LhTimelineType,
} from './components/timeline'

// ── Anchor 锚点 ─────────────────────────────────────────────────────────
export {
  LhAnchor,
  useLhAnchor,
  type LhAnchorProps,
  type LhAnchorItem,
  type LhFlatAnchorItem,
} from './components/anchor'

// ── Menu 导航菜单 ───────────────────────────────────────────────────────
export {
  LhMenu,
  LhMenuItem,
  LhSubMenu,
  LhMenuItemGroup,
  useLhMenu,
  LhMenuContext,
  SUBMENU_TRANSITION_DURATION,
  type LhMenuProps,
  type LhMenuItemProps,
  type LhSubMenuProps,
  type LhMenuItemGroupProps,
  type LhMenuContextValue,
  type LhMenuMode,
} from './components/menu'

// ── Wave C：浮层与反馈组件 ──────────────────────────────────────────────
export {
  LhPopover,
  useLhPopover,
  POPOVER_TRANSITION_DURATION,
  type LhPopoverProps,
  type LhPopoverPlacement,
  type LhPopoverInstance,
} from './components/popover'

export {
  LhPopconfirm,
  useLhPopconfirm,
  POPCONFIRM_TRANSITION_DURATION,
  type LhPopconfirmProps,
  type LhPopconfirmPlacement,
  type LhPopconfirmInstance,
} from './components/popconfirm'

export {
  LhDrawer,
  useLhDrawer,
  DRAWER_TRANSITION_DURATION,
  type LhDrawerProps,
  type LhDrawerInstance,
} from './components/drawer'

export {
  LhDropdown,
  LhDropdownItem,
  useLhDropdown,
  LhDropdownContext,
  DROPDOWN_TRANSITION_DURATION,
  type LhDropdownProps,
  type LhDropdownItemProps,
  type LhDropdownInstance,
  type LhDropdownContextValue,
  type LhDropdownPlacement,
  type LhDropdownTrigger,
} from './components/dropdown'

export { LhAffix, useLhAffix, type LhAffixProps } from './components/affix'

export { LhBacktop, useLhBacktop, type LhBacktopProps } from './components/backtop'

export {
  LhCollapse,
  LhCollapseItem,
  useLhCollapse,
  useLhCollapseItem,
  LhCollapseContext,
  type LhCollapseProps,
  type LhCollapseItemProps,
  type LhCollapseContextValue,
  type LhCollapseKey,
} from './components/collapse'

// ── Tree 树形控件 ───────────────────────────────────────────────────────
export {
  LhTree,
  useLhTree,
  type LhTreeProps,
  type LhTreeFlatItem,
  type LhTreeNode,
  type LhTreeCheckState,
  type LhFlatTreeNode,
} from './components/tree'

// ── TreeSelect 树形选择器 ───────────────────────────────────────────────
// LhTreeNode 类型已随上方 Tree 块导出（同一 share 声明），此处不再重复导出
export {
  LhTreeSelect,
  useLhTreeSelect,
  type LhTreeSelectProps,
  type LhTreeSelectInstance,
} from './components/tree-select'

// ── Transfer 穿梭框 ─────────────────────────────────────────────────────
export {
  LhTransfer,
  useLhTransfer,
  type LhTransferProps,
  type LhTransferDirection,
  type LhTransferItem,
  type LhTransferSide,
} from './components/transfer'

// ── Layout 布局组件族 ───────────────────────────────────────────────────
export {
  LhLayout,
  LhLayoutHeader,
  LhLayoutAside,
  LhLayoutMain,
  LhLayoutFooter,
  useLhLayout,
  useLhLayoutSection,
  LhLayoutContext,
  type LhLayoutProps,
  type LhLayoutSectionProps,
  type LhLayoutAsideProps,
  type LhLayoutContextValue,
} from './components/layout'

// ── Calendar 日历面板 ───────────────────────────────────────────────────
export {
  LhCalendar,
  useLhCalendar,
  type LhCalendarProps,
  type LhCalendarValue,
  type LhCalendarMode,
  type LhCalendarRange,
  type LhCalendarSelection,
} from './components/calendar'

// ── Upload 上传 ─────────────────────────────────────────────────────────
export {
  LhUpload,
  useLhUpload,
  LH_UPLOAD_MAX_SIZE,
  type LhUploadProps,
  type LhUploadFile,
  type LhUploadFileStatus,
  type LhUploadRequest,
} from './components/upload'

// ── VirtualList 虚拟列表 ────────────────────────────────────────────────
export { LhVirtualList, useLhVirtualList, type LhVirtualListProps } from './components/virtual-list'

// ── List 滚动列表 ───────────────────────────────────────────────────────
export { LhList, useLhList, type LhListProps } from './components/list'
export { LhSearch, useLhSearch, type LhSearchProps } from './components/search'
export { LhPullRefresh, useLhPullRefresh, type LhPullRefreshProps } from './components/pull-refresh'
export {
  LhIndexBar,
  LhIndexBarGroup,
  LhIndexBarItem,
  useLhIndexBar,
  LhIndexBarContext,
  type LhIndexBarProps,
  type LhIndexBarGroupProps,
  type LhIndexBarItemProps,
  type LhIndexBarContextValue,
} from './components/index-bar'
export { LhWatermark, useLhWatermark, type LhWatermarkProps } from './components/watermark'
export {
  LhCircleProgress,
  useLhCircleProgress,
  type LhCircleProgressProps,
  type LhCircleProgressFormatter,
  type LhCircleProgressLinecap,
} from './components/circle-progress'
export { LhEllipsis, useLhEllipsis, type LhEllipsisProps } from './components/ellipsis'
export { LhHighlight, useLhHighlight, type LhHighlightProps } from './components/highlight'
export {
  LhImagePreview,
  useLhImagePreview,
  type LhImagePreviewProps,
  type LhImagePreviewRef,
} from './components/image-preview'
export {
  LhQrcode,
  useLhQrcode,
  type LhQrcodeProps,
  type LhQrcodeEccLevel,
} from './components/qrcode'
export {
  LhSignature,
  useLhSignature,
  type LhSignatureProps,
  type LhSignatureRef,
  type LhSignaturePoint,
} from './components/signature'
export {
  LhFloatingPanel,
  useLhFloatingPanel,
  type LhFloatingPanelProps,
  type LhFloatingPanelAnchor,
} from './components/floating-panel'
export { LhNavbar, useLhNavbar, type LhNavbarProps } from './components/navbar'
export {
  LhTabbar,
  useLhTabbar,
  TABBAR_HEIGHT,
  type LhTabbarProps,
  type LhTabbarItem,
} from './components/tabbar'
export {
  LhActionSheet,
  useLhActionSheet,
  type LhActionSheetProps,
  type LhActionSheetItem,
} from './components/action-sheet'
export {
  LhNoticeBar,
  useLhNoticeBar,
  type LhNoticeBarProps,
  type LhNoticeBarMode,
} from './components/notice-bar'
export {
  LhBarcode,
  useLhBarcode,
  type LhBarcodeProps,
  type LhBarcodeType,
} from './components/barcode'

// ── Hooks ───────────────────────────────────────────────────────────────
export {
  useIsomorphicLayoutEffect,
  useLhNamespace,
  useLhSize,
  useLhDisabled,
  useLhComponentTheme,
  useLhTheme,
  useLhPresetTheme,
  useLhZIndex,
  useLhOverlayStack,
  useLhBreakpoint,
  useControlled,
  useTransition,
  useLhPopper,
  useLhClickOutside,
  useLhFocusTrap,
  useLhTrigger,
  type LhThemeType,
  type LhTransitionPhase,
  type UseLhPopperOptions,
  type UseLhClickOutsideOptions,
  type UseLhFocusTrapOptions,
  type LhTriggerType,
  type UseLhTriggerOptions,
} from './hooks'

// ── 国际化 ──────────────────────────────────────────────────────────────
export {
  useLhLocale,
  lhlocale,
  zhCN,
  enUS,
  type LhLocaleType,
  type LhLocaleMessages,
  type LhLocalePath,
  type LhTranslate,
  type LhTranslateArray,
} from './locale'

// ── 命令式服务 ──────────────────────────────────────────────────────────
export {
  message,
  notification,
  loading,
  destroyContainer,
  type LhMessageOptions,
  type LhNotificationOptions,
  type LhLoadingOptions,
} from './imperative'

// ── 主题与常量（转发 share，保 ./theme 与 ./constants 子路径） ──────────
export * from './theme'
export * from './constants'
