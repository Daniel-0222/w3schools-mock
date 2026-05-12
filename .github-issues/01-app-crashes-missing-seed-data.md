### 描述

应用启动时崩溃，报错找不到 `seed_data` 模块，无法正常运行。

### 复现步骤

1. 在项目目录下运行 `python app.py`
2. 观察终端输出

### 期望行为

应用正常启动，数据库初始化并填充示例数据，可以在浏览器中访问网站。

### 实际行为

应用立即崩溃，终端显示 `ModuleNotFoundError: No module named 'seed_data'`，无法启动服务器。

### 补充信息

- 每次启动都会复现
- 项目中缺少 `seed_data.py` 文件，但 `app.py` 中引用了它
