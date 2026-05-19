# 项目规则

## 项目背景

这是一个物流运输管理系统 TMS 后台。

正式技术栈：
- Vue 3
- Vite
- TypeScript
- Element Plus
- Art Design Pro

## Codex 开发要求

1. 所有页面使用 Vue3 + TypeScript。
2. 保持 Art Design Pro 当前模板风格。
3. 不要使用 React。
4. 不要使用 Next.js。
5. 不要使用 shadcn/ui。
6. 不要使用 Tailwind CSS。
7. 不要随意新增依赖。
8. 不要破坏已有登录、权限、布局、主题功能。
9. 页面优先使用 Element Plus 组件。
10. 列表页统一包含：搜索区、操作按钮区、表格、分页、新增/编辑抽屉、详情抽屉。
11. mock 数据可以放在页面同目录 mock.ts。
12. 类型定义可以放在页面同目录 types.ts。
13. 页面代码要清晰，方便后续接后端接口。

## TMS 核心业务流程

货主下单
→ 订单管理
→ 调度分配
→ 生成运单
→ 装货
→ 运输中
→ 卸货
→ 运费结算
→ 应收应付
→ 开票核销
→ 统计报表