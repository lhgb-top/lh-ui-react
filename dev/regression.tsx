/**
 * 回归测试区：把 docs/demos 下的全部 demo 逐一铺在同一页上，
 * 供浏览器逐区做用户视角的交互回归。
 *
 * demo 文件本身只依赖 @lh-ui/react（dev alias 解析到 src/ 源码），
 * 直接引入即可，不为测试重写场景。样式 import 与 App.tsx 保持一致
 * （全量组件样式，新增组件在此按字母序追加）。
 *
 * 顶层挂一个错误收集器：除页面 JS 异常外，还拦截 console.error，
 * 把 React 开发期警告（key / props / effect deps 等）一并收进 window.__errs，
 * 每个测试区结束后读取核对。
 */
import { createRoot } from 'react-dom/client'
import { lhlocale } from '@lh-ui/react'
import {
  DEMO_ZH,
  DEMO_EN,
  DEMO_ZH_TW,
  DEMO_JA,
  DEMO_KO,
  DEMO_ES,
  DEMO_AR,
  DEMO_FR,
  DEMO_RU,
} from '../docs/src/locale/demo-messages'

// demo 文案注册（docs.* 命名空间）：与 docs 站 init.ts 同构——dev 沙箱此前
// 未初始化，t('docs.*') 全部回退成字面路径；支持 ?locale=en 等查询参切换
lhlocale.add('zh-CN', DEMO_ZH)
lhlocale.add('en-US', DEMO_EN)
lhlocale.add('zh-TW', DEMO_ZH_TW)
lhlocale.add('ja-JP', DEMO_JA)
lhlocale.add('ko-KR', DEMO_KO)
lhlocale.add('es', DEMO_ES)
lhlocale.add('ar', DEMO_AR)
lhlocale.add('fr-FR', DEMO_FR)
lhlocale.add('ru', DEMO_RU)
const QUERY_LOCALE_MAP: Record<string, string> = {
  zh: 'zh-CN',
  'zh-CN': 'zh-CN',
  en: 'en-US',
  'zh-TW': 'zh-TW',
  ja: 'ja-JP',
  ko: 'ko-KR',
  es: 'es',
  ar: 'ar',
  fr: 'fr-FR',
  ru: 'ru',
}
const queryLocale = new URLSearchParams(window.location.search).get('locale') ?? ''
lhlocale.setLocale(
  (QUERY_LOCALE_MAP[queryLocale] ?? 'zh-CN') as Parameters<typeof lhlocale.setLocale>[0],
)

import './sandbox.css'

import '@lh-ui/share/styles/theme/common/var.scss'
import '@lh-ui/share/styles/action-sheet'
import '@lh-ui/share/styles/affix'
import '@lh-ui/share/styles/alert'
import '@lh-ui/share/styles/anchor'
import '@lh-ui/share/styles/autocomplete'
import '@lh-ui/share/styles/avatar'
import '@lh-ui/share/styles/backtop'
import '@lh-ui/share/styles/badge'
import '@lh-ui/share/styles/barcode'
import '@lh-ui/share/styles/breadcrumb'
import '@lh-ui/share/styles/button'
import '@lh-ui/share/styles/calendar'
import '@lh-ui/share/styles/card'
import '@lh-ui/share/styles/carousel'
import '@lh-ui/share/styles/cascader'
import '@lh-ui/share/styles/chart'
import '@lh-ui/share/styles/checkbox'
import '@lh-ui/share/styles/circle-progress'
import '@lh-ui/share/styles/collapse'
import '@lh-ui/share/styles/color-picker'
import '@lh-ui/share/styles/config-provider'
import '@lh-ui/share/styles/countdown'
import '@lh-ui/share/styles/date-picker'
import '@lh-ui/share/styles/descriptions'
import '@lh-ui/share/styles/dialog'
import '@lh-ui/share/styles/divider'
import '@lh-ui/share/styles/drawer'
import '@lh-ui/share/styles/dropdown'
import '@lh-ui/share/styles/empty'
import '@lh-ui/share/styles/ellipsis'
import '@lh-ui/share/styles/floating-panel'
import '@lh-ui/share/styles/form'
import '@lh-ui/share/styles/grid'
import '@lh-ui/share/styles/highlight'
import '@lh-ui/share/styles/icon'
import '@lh-ui/share/styles/image'
import '@lh-ui/share/styles/image-preview'
import '@lh-ui/share/styles/input'
import '@lh-ui/share/styles/input-number'
import '@lh-ui/share/styles/input-tag'
import '@lh-ui/share/styles/layout'
import '@lh-ui/share/styles/link'
import '@lh-ui/share/styles/list'
import '@lh-ui/share/styles/loading'
import '@lh-ui/share/styles/mentions'
import '@lh-ui/share/styles/menu'
import '@lh-ui/share/styles/message'
import '@lh-ui/share/styles/navbar'
import '@lh-ui/share/styles/notice-bar'
import '@lh-ui/share/styles/notification'
import '@lh-ui/share/styles/pagination'
import '@lh-ui/share/styles/popconfirm'
import '@lh-ui/share/styles/popover'
import '@lh-ui/share/styles/progress'
import '@lh-ui/share/styles/pull-refresh'
import '@lh-ui/share/styles/qrcode'
import '@lh-ui/share/styles/radio'
import '@lh-ui/share/styles/rate'
import '@lh-ui/share/styles/result'
import '@lh-ui/share/styles/search'
import '@lh-ui/share/styles/segmented'
import '@lh-ui/share/styles/select'
import '@lh-ui/share/styles/signature'
import '@lh-ui/share/styles/skeleton'
import '@lh-ui/share/styles/slider'
import '@lh-ui/share/styles/space'
import '@lh-ui/share/styles/spinner'
import '@lh-ui/share/styles/statistic'
import '@lh-ui/share/styles/steps'
import '@lh-ui/share/styles/switch'
import '@lh-ui/share/styles/tabbar'
import '@lh-ui/share/styles/table'
import '@lh-ui/share/styles/tabs'
import '@lh-ui/share/styles/tag'
import '@lh-ui/share/styles/text'
import '@lh-ui/share/styles/time-picker'
import '@lh-ui/share/styles/timeline'
import '@lh-ui/share/styles/tooltip'
import '@lh-ui/share/styles/transfer'
import '@lh-ui/share/styles/tree'
import '@lh-ui/share/styles/tree-select'
import '@lh-ui/share/styles/upload'
import '@lh-ui/share/styles/virtual-list'
import '@lh-ui/share/styles/watermark'

import ActionSheetBasic from '../docs/demos/action-sheet/basic'
import AffixBasic from '../docs/demos/affix/basic'
import AlertBasic from '../docs/demos/alert/basic'
import AnchorBasic from '../docs/demos/anchor/basic'
import AutocompleteBasic from '../docs/demos/autocomplete/basic'
import AutocompleteFeatures from '../docs/demos/autocomplete/features'
import AvatarBasic from '../docs/demos/avatar/basic'
import BacktopBasic from '../docs/demos/backtop/basic'
import BadgeBasic from '../docs/demos/badge/basic'
import BarcodeBasic from '../docs/demos/barcode/basic'
import BreadcrumbBasic from '../docs/demos/breadcrumb/basic'
import ButtonBasic from '../docs/demos/button/basic'
import ButtonSize from '../docs/demos/button/size'
import CalendarBasic from '../docs/demos/calendar/basic'
import CardBasic from '../docs/demos/card/basic'
import CarouselBasic from '../docs/demos/carousel/basic'
import CascaderBasic from '../docs/demos/cascader/basic'
import ChartBasic from '../docs/demos/chart/basic'
import CheckboxBasic from '../docs/demos/checkbox/basic'
import CircleProgressBasic from '../docs/demos/circle-progress/basic'
import CollapseBasic from '../docs/demos/collapse/basic'
import ColorPickerBasic from '../docs/demos/color-picker/basic'
import ConfigProviderBasic from '../docs/demos/config-provider/basic'
import CountdownBasic from '../docs/demos/countdown/basic'
import DatePickerBasic from '../docs/demos/date-picker/basic'
import DescriptionsBasic from '../docs/demos/descriptions/basic'
import DialogBasic from '../docs/demos/dialog/basic'
import DividerBasic from '../docs/demos/divider/basic'
import DrawerBasic from '../docs/demos/drawer/basic'
import DropdownBasic from '../docs/demos/dropdown/basic'
import EllipsisBasic from '../docs/demos/ellipsis/basic'
import EmptyBasic from '../docs/demos/empty/basic'
import FloatingPanelBasic from '../docs/demos/floating-panel/basic'
import FormBasic from '../docs/demos/form/basic'
import GridBasic from '../docs/demos/grid/basic'
import HighlightBasic from '../docs/demos/highlight/basic'
import IconBasic from '../docs/demos/icon/basic'
import ImageBasic from '../docs/demos/image/basic'
import ImagePreviewBasic from '../docs/demos/image-preview/basic'
import IndexBarBasic from '../docs/demos/index-bar/basic'
import InputBasic from '../docs/demos/input/basic'
import InputFeatures from '../docs/demos/input/features'
import InputLabelPosition from '../docs/demos/input/label-position'
import InputNumberBasic from '../docs/demos/input-number/basic'
import InputTagBasic from '../docs/demos/input-tag/basic'
import LayoutBasic from '../docs/demos/layout/basic'
import LinkBasic from '../docs/demos/link/basic'
import ListBasic from '../docs/demos/list/basic'
import LoadingBasic from '../docs/demos/loading/basic'
import MentionsBasic from '../docs/demos/mentions/basic'
import MenuBasic from '../docs/demos/menu/basic'
import MessageBasic from '../docs/demos/message/basic'
import NavbarBasic from '../docs/demos/navbar/basic'
import NoticeBarBasic from '../docs/demos/notice-bar/basic'
import NotificationBasic from '../docs/demos/notification/basic'
import PaginationBasic from '../docs/demos/pagination/basic'
import PopconfirmBasic from '../docs/demos/popconfirm/basic'
import PopoverBasic from '../docs/demos/popover/basic'
import ProgressBasic from '../docs/demos/progress/basic'
import PullRefreshBasic from '../docs/demos/pull-refresh/basic'
import QrcodeBasic from '../docs/demos/qrcode/basic'
import RadioBasic from '../docs/demos/radio/basic'
import RateBasic from '../docs/demos/rate/basic'
import ResultBasic from '../docs/demos/result/basic'
import SearchBasic from '../docs/demos/search/basic'
import SegmentedBasic from '../docs/demos/segmented/basic'
import SelectBasic from '../docs/demos/select/basic'
import SignatureBasic from '../docs/demos/signature/basic'
import SkeletonBasic from '../docs/demos/skeleton/basic'
import SliderBasic from '../docs/demos/slider/basic'
import SpaceBasic from '../docs/demos/space/basic'
import SpinnerBasic from '../docs/demos/spinner/basic'
import StatisticBasic from '../docs/demos/statistic/basic'
import StepsBasic from '../docs/demos/steps/basic'
import SwitchBasic from '../docs/demos/switch/basic'
import TabbarBasic from '../docs/demos/tabbar/basic'
import TableBasic from '../docs/demos/table/basic'
import TabsBasic from '../docs/demos/tabs/basic'
import TagBasic from '../docs/demos/tag/basic'
import TextBasic from '../docs/demos/text/basic'
import TextFeatures from '../docs/demos/text/features'
import TimePickerBasic from '../docs/demos/time-picker/basic'
import TimelineBasic from '../docs/demos/timeline/basic'
import TooltipBasic from '../docs/demos/tooltip/basic'
import TransferBasic from '../docs/demos/transfer/basic'
import TreeBasic from '../docs/demos/tree/basic'
import TreeSelectBasic from '../docs/demos/tree-select/basic'
import UploadBasic from '../docs/demos/upload/basic'
import VirtualListBasic from '../docs/demos/virtual-list/basic'
import WatermarkBasic from '../docs/demos/watermark/basic'

// 错误收集（在组件挂载前挂好，首批渲染的警告才不会漏）
;(globalThis as Record<string, unknown>).__errs = [] as string[]
const errs: string[] = (globalThis as Record<string, unknown>).__errs as string[]
window.addEventListener('error', (e) => errs.push(`[error] ${e.message}`))
window.addEventListener('unhandledrejection', (e) =>
  errs.push(`[rejection] ${String(e.reason)}`),
)
const rawConsoleError = console.error
console.error = (...args: unknown[]) => {
  errs.push(`[console.error] ${args.map(String).join(' ')}`)
  rawConsoleError(...args)
}

interface Section {
  title: string
  Demo: React.ComponentType
}

const sections: Section[] = [
  { title: 'action-sheet/basic', Demo: ActionSheetBasic },
  { title: 'affix/basic', Demo: AffixBasic },
  { title: 'alert/basic', Demo: AlertBasic },
  { title: 'anchor/basic', Demo: AnchorBasic },
  { title: 'autocomplete/basic', Demo: AutocompleteBasic },
  { title: 'autocomplete/features', Demo: AutocompleteFeatures },
  { title: 'avatar/basic', Demo: AvatarBasic },
  { title: 'backtop/basic', Demo: BacktopBasic },
  { title: 'badge/basic', Demo: BadgeBasic },
  { title: 'barcode/basic', Demo: BarcodeBasic },
  { title: 'breadcrumb/basic', Demo: BreadcrumbBasic },
  { title: 'button/basic', Demo: ButtonBasic },
  { title: 'button/size', Demo: ButtonSize },
  { title: 'calendar/basic', Demo: CalendarBasic },
  { title: 'card/basic', Demo: CardBasic },
  { title: 'carousel/basic', Demo: CarouselBasic },
  { title: 'cascader/basic', Demo: CascaderBasic },
  { title: 'chart/basic', Demo: ChartBasic },
  { title: 'checkbox/basic', Demo: CheckboxBasic },
  { title: 'circle-progress/basic', Demo: CircleProgressBasic },
  { title: 'collapse/basic', Demo: CollapseBasic },
  { title: 'color-picker/basic', Demo: ColorPickerBasic },
  { title: 'config-provider/basic', Demo: ConfigProviderBasic },
  { title: 'countdown/basic', Demo: CountdownBasic },
  { title: 'date-picker/basic', Demo: DatePickerBasic },
  { title: 'descriptions/basic', Demo: DescriptionsBasic },
  { title: 'dialog/basic', Demo: DialogBasic },
  { title: 'divider/basic', Demo: DividerBasic },
  { title: 'drawer/basic', Demo: DrawerBasic },
  { title: 'dropdown/basic', Demo: DropdownBasic },
  { title: 'empty/basic', Demo: EmptyBasic },
  { title: 'ellipsis/basic', Demo: EllipsisBasic },
  { title: 'floating-panel/basic', Demo: FloatingPanelBasic },
  { title: 'form/basic', Demo: FormBasic },
  { title: 'grid/basic', Demo: GridBasic },
  { title: 'highlight/basic', Demo: HighlightBasic },
  { title: 'icon/basic', Demo: IconBasic },
  { title: 'image/basic', Demo: ImageBasic },
  { title: 'image-preview/basic', Demo: ImagePreviewBasic },
  { title: 'index-bar/basic', Demo: IndexBarBasic },
  { title: 'input/basic', Demo: InputBasic },
  { title: 'input/features', Demo: InputFeatures },
  { title: 'input/label-position', Demo: InputLabelPosition },
  { title: 'input-number/basic', Demo: InputNumberBasic },
  { title: 'input-tag/basic', Demo: InputTagBasic },
  { title: 'layout/basic', Demo: LayoutBasic },
  { title: 'link/basic', Demo: LinkBasic },
  { title: 'list/basic', Demo: ListBasic },
  { title: 'loading/basic', Demo: LoadingBasic },
  { title: 'mentions/basic', Demo: MentionsBasic },
  { title: 'menu/basic', Demo: MenuBasic },
  { title: 'message/basic', Demo: MessageBasic },
  { title: 'navbar/basic', Demo: NavbarBasic },
  { title: 'notice-bar/basic', Demo: NoticeBarBasic },
  { title: 'notification/basic', Demo: NotificationBasic },
  { title: 'pagination/basic', Demo: PaginationBasic },
  { title: 'popconfirm/basic', Demo: PopconfirmBasic },
  { title: 'popover/basic', Demo: PopoverBasic },
  { title: 'progress/basic', Demo: ProgressBasic },
  { title: 'pull-refresh/basic', Demo: PullRefreshBasic },
  { title: 'qrcode/basic', Demo: QrcodeBasic },
  { title: 'radio/basic', Demo: RadioBasic },
  { title: 'rate/basic', Demo: RateBasic },
  { title: 'result/basic', Demo: ResultBasic },
  { title: 'search/basic', Demo: SearchBasic },
  { title: 'segmented/basic', Demo: SegmentedBasic },
  { title: 'select/basic', Demo: SelectBasic },
  { title: 'signature/basic', Demo: SignatureBasic },
  { title: 'skeleton/basic', Demo: SkeletonBasic },
  { title: 'slider/basic', Demo: SliderBasic },
  { title: 'space/basic', Demo: SpaceBasic },
  { title: 'spinner/basic', Demo: SpinnerBasic },
  { title: 'statistic/basic', Demo: StatisticBasic },
  { title: 'steps/basic', Demo: StepsBasic },
  { title: 'switch/basic', Demo: SwitchBasic },
  { title: 'tabbar/basic', Demo: TabbarBasic },
  { title: 'table/basic', Demo: TableBasic },
  { title: 'tabs/basic', Demo: TabsBasic },
  { title: 'tag/basic', Demo: TagBasic },
  { title: 'text/basic', Demo: TextBasic },
  { title: 'text/features', Demo: TextFeatures },
  { title: 'time-picker/basic', Demo: TimePickerBasic },
  { title: 'timeline/basic', Demo: TimelineBasic },
  { title: 'tooltip/basic', Demo: TooltipBasic },
  { title: 'transfer/basic', Demo: TransferBasic },
  { title: 'tree/basic', Demo: TreeBasic },
  { title: 'tree-select/basic', Demo: TreeSelectBasic },
  { title: 'upload/basic', Demo: UploadBasic },
  { title: 'virtual-list/basic', Demo: VirtualListBasic },
  { title: 'watermark/basic', Demo: WatermarkBasic },
]

function RegressionApp() {
  return (
    <>
      <header className="sandbox-header">
        <h1>lh-ui-react 回归测试区</h1>
        <p>docs/demos 全部场景同页铺开（90 项），逐区做用户视角交互回归。</p>
      </header>
      {sections.map(({ title, Demo }) => (
        <section className="sandbox-section" key={title} data-section={title}>
          <h2>{title}</h2>
          <Demo />
        </section>
      ))}
    </>
  )
}

createRoot(document.getElementById('root')!).render(<RegressionApp />)
