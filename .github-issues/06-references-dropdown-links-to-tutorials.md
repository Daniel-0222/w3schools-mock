### 描述

References 下拉面板中的链接指向了教程页面而非参考手册页面。

### 复现步骤

1. 打开应用任意页面
2. 点击顶部导航栏中的 "References" 链接
3. 在弹出面板中点击 "HTML Reference"

### 期望行为

点击 "HTML Reference" 应导航到 HTML 参考手册页面（如标签列表、属性参考等），与教程页面是不同的内容。

### 实际行为

点击后导航到 `/html/default.asp`，即 HTML 教程首页，与 Tutorials 下拉面板中的链接目标相同。所有 Reference 链接都指向了对应语言的教程页面。
