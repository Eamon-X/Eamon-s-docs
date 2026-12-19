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

## 绝对导入 vs 相对导入

还是用这个目录结构举例：

```
myapp/
├── __init__.py
├── main.py
├── services/
│   ├── __init__.py
│   ├── user.py          ← 假设我们在这里写导入
│   └── order.py
└── utils/
    ├── __init__.py
    └── helper.py
```

### 绝对导入：从最顶层包名开始写全路径

不管你在哪个文件里，都从项目根的包名 `myapp` 写起：

```python
# services/user.py 里
from myapp.services.order import create_order   # 导入同级模块
from myapp.utils.helper import fmt               # 导入别的子包
```

- ✅ 推荐，路径唯一、不会歧义
- 缺点：包名改了要全文替换，但现在工具都能批量改

### 相对导入：用点号表示「相对于当前文件的位置」

点号 `.` 表示**当前文件所在的包**，每多一个点就往上走一级：

```python
# services/user.py 里（当前在 services 包里）
from . import order                 # .  = 当前包 services       → services.order
from .order import create_order     # .  = 同级                   → from services.order
from ..utils.helper import fmt      # .. = 上一级 myapp          → from myapp.utils.helper
from .. import utils                # ..utils 也能写成这样
```

记法：

| 写法 | 含义 | 对照上面的目录 |
| --- | --- | --- |
| `.` | 当前包 | `services` |
| `..` | 上一级包 | `myapp` |
| `...` | 上两级包 | `myapp` 的父级（很少用） |

> 初学者常把 `.` 当成「当前目录」——更准确的说法是「**当前模块所在的包**」。`user.py` 在 `services/` 里，所以 `.` 指 `services` 这个包，不是指 `user.py` 自己。

### 相对导入的两个铁律

1. **只能在包内部用**：必须有父包（即 `__name__` 里带 `.`，如 `myapp.services.user`），Python 才知道 `.` 指哪里
2. **不能直接运行脚本**：如果你 `python services/user.py` 直接跑这个文件，此时 `__name__ == "__main__"`，Python 不知道它属于哪个包，相对导入就会报：

```
ImportError: attempted relative import with no known parent package
```

**正确运行方式是从包外启动，让它走包导入：**

```bash
# ✅ 用 -m 以模块方式运行（从项目根目录执行）
python -m myapp.services.user

# ✅ 或在入口文件 main.py 里导入它，再 python main.py
# main.py
from myapp.services.user import get_user
```

> 一句话总结：**绝对导入无脑推荐**（路径写全、不易错）；相对导入适合包内部模块互相引用，前提是这个文件是「被当作包的一部分导入」，而不是「被直接运行」。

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

## 引入第三方库

第三方库不在标准库里，装在 `site-packages`（搜索路径的最后一项）。使用分两步：

```bash
# 1. 安装（建议先激活虚拟环境，见下一节）
pip install requests
```

```python
# 2. 引入，和导入标准库写法完全一样
import requests
resp = requests.get("https://example.com")
```

### 最容易踩的坑：安装名 ≠ 导入名

`pip install` 的名字和 `import` 的名字**经常不一样**，新手最容易在这里卡住。装完 `pip install xxx` 却 `import xxx` 报错 `ModuleNotFoundError`，多半就是这个原因：

| `pip install` | `import` | 说明 |
| --- | --- | --- |
| `pyyaml` | `yaml` | YAML 解析 |
| `python-dateutil` | `dateutil` | 日期工具 |
| `opencv-python` | `cv2` | 计算机视觉 |
| `Pillow` | `PIL` | 图像处理 |
| `scikit-learn` | `sklearn` | 机器学习 |
| `beautifulsoup4` | `bs4` | HTML 解析 |
| `PyMySQL` | `pymysql` | MySQL 驱动 |
| `python-magic` | `magic` | 文件类型识别 |

> 查一个库真正的导入名：去 PyPI（pypi.org）搜安装名，看项目描述或源码，或者 `pip show 安装名` 后看它装了哪些文件。

### 常用第三方库速查

| 领域 | 库 | 用途 |
| --- | --- | --- |
| HTTP 请求 | `requests` / `httpx` | 发 HTTP 请求，后者支持异步 |
| Web 框架 | `fastapi` / `flask` / `django` | 写接口和网站 |
| 数据处理 | `pandas` / `numpy` | 表格数据、数值计算 |
| 数据库 | `sqlalchemy` / `pymysql` / `psycopg2` | ORM / MySQL / PostgreSQL 驱动 |
| 测试 | `pytest` | 单元测试 |
| 环境变量 | `python-dotenv` | 从 `.env` 加载配置 |
| 日志增强 | `loguru` | 比标准 `logging` 更易用 |

> 安装和版本锁定（`requirements.txt` / `pyproject.toml`）见下一节「虚拟环境与依赖」。

## 虚拟环境与依赖

### 为什么需要虚拟环境

Python 的第三方库默认装在**全局**的 `site-packages` 里。如果不隔离，会出两个问题：

1. **版本冲突**：项目 A 需要 `requests 2.x`，项目 B 需要 `requests 3.x`，全局只能装一个，另一个就跑不起来
2. **污染全局**：装一堆库后版本混乱，换台机器无法复现，别人拿到你的代码不知道该装哪些

**虚拟环境**就是给每个项目单独建一个「隔离的 Python 环境」：有自己独立的解释器副本和 `site-packages`，A 项目装的库不影响 B 项目。本质上就是项目目录下的一个文件夹（通常叫 `.venv`），激活后 `python` / `pip` 都指向这个隔离环境。

**依赖**就是项目用到的第三方库清单，用 `requirements.txt` 或 `pyproject.toml` 记录下来，换机器时一键安装就能复现环境。

```bash
# 创建（在项目根目录执行，生成 .venv 文件夹）
python -m venv .venv

# 激活——激活后命令行前缀会出现 (.venv)
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

# 激活后再 pip install，库就装进 .venv 而不是全局
pip install requests
pip install "django>=5,<6"
pip install -r requirements.txt   # 按清单批量装

# 导出当前环境装了哪些库及版本，交给别人复现
pip freeze > requirements.txt

# 退出虚拟环境，回到全局
deactivate
```

> `.venv` 文件夹不要提交到 Git（加进 `.gitignore`），它可以随时用 `requirements.txt` 重建。提交的是依赖清单，不是环境本身。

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
| `unittest` | 单元测试框架（详见 [单元测试](../testing)） |

## 模块重载（调试用）

```python
import importlib
import mymodule

importlib.reload(mymodule)   # 修改源码后热重载
```

> 改代码后正常做法是重启进程；reload 只适合临时调试，容易残留旧状态。
