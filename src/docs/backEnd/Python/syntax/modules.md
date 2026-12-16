---
title: 模块与包
order: 7
---

# 模块与包

## 模块 = 一个 .py 文件

```python
# utils.py
def add(a, b):
    return a + b

PI = 3.14159

if __name__ == "__main__":
    # 只有直接运行 python utils.py 时才会执行
    # 被 import 时不会执行
    print(add(1, 2))
```

```python
# main.py
import utils                    # 导入整个模块
print(utils.add(1, 2))
print(utils.PI)

from utils import add, PI       # 导入指定成员
print(add(1, 2))

from utils import add as plus   # 起别名
import numpy as np

from utils import *             # ⚠️ 导入所有公开成员，容易污染命名空间，不推荐
```

## `if __name__ == "__main__"`

- 直接运行：`__name__ == "__main__"`
- 被导入：`__name__ == "模块名"`

用途：让文件既能当模块用，又能当脚本跑。

```python
def main():
    print("程序入口")

if __name__ == "__main__":
    main()
```

## 包 = 带 `__init__.py` 的目录（3.3+ 可省略，但建议保留）

```
myapp/
├── __init__.py          # 包初始化
├── main.py
├── services/
│   ├── __init__.py
│   ├── user.py
│   └── order.py
└── utils/
    ├── __init__.py
    └── helper.py
```

```python
# 绝对导入 ✅ 推荐
from myapp.services.user import get_user
from myapp.utils.helper import fmt

# 相对导入：只在包内部使用
from .user import get_user        # 同级
from ..utils.helper import fmt    # 上一级
```

> 相对导入不能用于"直接运行的脚本"，否则报 `ImportError: attempted relative import with no known parent package`。

`__init__.py` 可以控制包的对外接口：

```python
# myapp/services/__init__.py
from .user import get_user
from .order import create_order

__all__ = ["get_user", "create_order"]   # 配合 from services import * 使用
```

## 模块搜索路径

```python
import sys
print(sys.path)          # 列表：依次在这些目录里找模块
```

顺序：当前脚本目录 → `PYTHONPATH` → 标准库 → `site-packages`（第三方包）

常见问题：

```python
# 同名文件遮蔽标准库，比如自己建了 random.py / json.py
# 表现：ImportError 或导入到自己的文件
```

## 虚拟环境与依赖

```bash
# 创建
python -m venv .venv

# 激活
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

# 安装
pip install requests
pip install "django>=5,<6"
pip install -r requirements.txt

# 导出依赖
pip freeze > requirements.txt

# 退出
deactivate
```

### 现代项目写法：pyproject.toml

```toml
[project]
name = "myapp"
version = "0.1.0"
requires-python = ">=3.10"
dependencies = [
    "requests>=2.31",
    "fastapi>=0.100",
]
```

```bash
pip install -e .        # 以可编辑模式安装当前项目
```

## 常用标准库

| 模块 | 用途 |
| --- | --- |
| `os` / `pathlib` | 路径与文件系统 |
| `sys` | 解释器相关，argv、path |
| `json` | JSON 序列化 |
| `re` | 正则表达式 |
| `datetime` | 日期时间 |
| `random` | 随机数 |
| `math` / `statistics` | 数学与统计 |
| `collections` | `Counter`、`defaultdict`、`deque` |
| `itertools` / `functools` | 迭代工具、装饰器工具 |
| `logging` | 日志 |
| `argparse` | 命令行参数 |
| `typing` | 类型注解 |
| `subprocess` | 调用外部命令 |
| `threading` / `asyncio` | 并发 |
| `sqlite3` | 内置轻量数据库 |

## 模块重载（调试用）

```python
import importlib
import mymodule

importlib.reload(mymodule)   # 修改源码后热重载
```

> 改代码后正常做法是重启进程；reload 只适合临时调试，容易残留旧状态。
