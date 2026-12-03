/**
 * Tabbar 组件（薄渲染层）
 *
 * 渲染规则与各端 tabbar 契约一一对应：
 * div.lh-tabbar（role=tablist）> button.lh-tabbar__item[role=tab]
 *   > __icon（LhIcon，激活态图标切换）+ __text + __badge / __dot。
 * fixed + placeholder 时前置 __placeholder 占位防塌陷。
 * 键盘可达：button 原生聚焦 / Enter / Space；禁用项 disabled 置灰。
 */
import { LhIcon } from '../icon'
import { useLhTabbar } from './use-tabbar'
import type { LhIconName } from '@lh-ui/share/core/icon'
import type { LhTabbarProps } from './types'

export function LhTabbar(props: LhTabbarProps) {
  const { rootClasses, placeholderHeight, sxStyle, itemViewModels, items, handleSelect } =
    useLhTabbar(props)

  return (
    <>
      {placeholderHeight > 0 ? (
        <div
          className="lh-tabbar__placeholder"
          style={{ height: `${placeholderHeight}px` }}
        />
      ) : null}
      <div
        className={rootClasses}
        style={sxStyle}
        role="tablist"
        aria-label={props.label ?? '底部标签栏'}
      >
        {itemViewModels.map((vm) => {
          const item = items[vm.index]
          return (
            <button
              key={vm.index}
              type="button"
              role="tab"
              aria-selected={vm.active}
              aria-label={vm.ariaLabel}
              aria-disabled={item.disabled === true}
              className={vm.classNames}
              disabled={item.disabled === true}
              onClick={() => handleSelect(vm.index)}
            >
              {vm.iconName ? (
                <LhIcon name={vm.iconName as LhIconName} className="lh-tabbar__icon" />
              ) : null}
              <span className="lh-tabbar__text">{item.text}</span>
              {vm.badgeText === 'dot' ? (
                <span className="lh-tabbar__dot" />
              ) : vm.badgeText ? (
                <span className="lh-tabbar__badge">{vm.badgeText}</span>
              ) : null}
            </button>
          )
        })}
      </div>
    </>
  )
}

LhTabbar.displayName = 'LhTabbar'
