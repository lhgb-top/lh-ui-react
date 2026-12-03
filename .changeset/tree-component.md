---
'@lh-ui/react': minor
---

新增 Tree 树形控件组件：消费 `@lh-ui/share/core/tree` 纯函数（拍平 flattenTree、勾选级联 toggleCheckKeys、半选 getNodeCheckState、懒加载合并 mergeLoadedChildren / isNodeLoadable、键盘导航 moveTreeFocus 全部复用 core，不复制逻辑），三组键态（展开 / 选中 / 勾选）各自独立受控 / 非受控双模——plus 的 `v-model:expanded-keys` 等受控 v-model 映射为 React 惯用的「受控 prop（expandedKeys / selectedKeys / checkedKeys）+ default 值 + onXxxChange 回调」三件套，传键组即受控；`showCheckbox` 级联勾选与半选回溯、`checkStrictly` 父子不联动、`multiple` 多选、`expandOnClickNode` 点击展开（默认开启与 plus 显式缺省一致）、`lazy` + `load` 懒加载（resolve 提交子节点并自动展开、reject 或抛错取消、加载中箭头旋转）；键盘对齐 APG tree pattern（↑/↓ 循环跳禁用、→ 展开进首子、← 收起回父级、Home/End 首末、Enter 激活、Space 勾选或激活，roving tabindex + 焦点查询限定组件根内避免多实例串扰）；plus 的 `#node` / `#empty` 作用域插槽对应 `renderNode` / `renderEmpty` 渲染函数；类名 BEM 与 aria 属性全量对齐 plus（role="tree"/treeitem/checkbox，半选 aria-checked="mixed"）；API 与 `@lh-ui/vue3` 的 `LhTree` 同名同义；附九语言文档、demo 与单测。
