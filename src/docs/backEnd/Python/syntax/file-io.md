---
title: 文件读写
order: 9
---

# 文件读写

## 基本读写

```python
# 写
with open("demo.txt", "w", encoding="utf-8") as f:
    f.write("第一行\n")
    f.write("第二行\n")

# 读

with open("demo.txt", "r", encoding="utf-8") as f:
    content = f.read()          # 一次性读全部，返回 str
    print(content)
```

> **永远用 `with`**：它会自动关闭文件，即使中途抛异常也不会泄漏句柄。

## 三种读法的区别

假设 `demo.txt` 内容是：

```
第一行
第二行
```

| 方法 | 返回值 | 结果示例 | 适用场景 |
| --- | --- | --- | --- |
| `f.read()` | `str`（整个文件一个字符串） | `'第一行\n第二行\n'` | 文件不大、需要整体处理 |
| `f.readline()` | `str`（一行，含末尾 `\n`） | `'第一行\n'` | 只想读一行 |
| `f.readlines()` | `list[str]`（每行一个元素，含 `\n`） | `['第一行\n', '第二行\n']` | 需要按行随机访问（小文件） |

注意一个坑：**文件指针会移动**。读完一次后指针在末尾，接着调别的读方法会读空：

```python
with open("demo.txt", "r", encoding="utf-8") as f:
    a = f.read()       # 读到全部，指针到末尾
    b = f.readline()   # => ''  已经空了！
```

需要重新读就 `f.seek(0)` 把指针移回开头，或重新打开。

### 带参数读：限制读取量

`read()` 和 `readline()` 都能传一个数字 `size`，限制每次读多少：

```python
with open("demo.txt", "r", encoding="utf-8") as f:
    f.read(5)        # 只读前 5 个字符（文本模式）/ 5 个字节（二进制模式）
    f.readline(10)   # 读一行，但最多读 10 个字符，超过截断
```

| 调用 | 参数含义 | 不传时 |
| --- | --- | --- |
| `f.read(size)` | 最多读 `size` 个字符（文本）或字节（二进制） | 读全部 |
| `f.readline(size)` | 读一行，最多 `size` 个字符 | 读完整一行 |
| `f.readlines(sizehint)` | 读到约 `sizehint` 字节为止，返回若干行的列表 | 读全部行 |

`size` 是**上限**不是精确值：遇到换行或文件末尾会提前结束。典型用途是按固定块读大文件（比如每次读 8KB），避免一次性载入内存。

### 大文件怎么读：直接迭代文件对象

`readlines()` 会把整个文件读进内存，**大文件（几百 MB 以上）千万别用**。正确做法是直接 `for` 迭代文件对象，Python 会逐行读，内存里始终只有一行：

```python
with open("big.log", "r", encoding="utf-8") as f:
    for line in f:            # 逐行读，内存友好
        line = line.rstrip("\n")   # 去掉末尾换行
        process(line)
```

> 这是读大文件的标准写法，比 `readlines()` 省内存得多，而且代码更简洁。

## 打开模式

| 模式 | 含义 | 文件不存在 | 已有内容 |
| --- | --- | --- | --- |
| `r` | 只读（默认） | 报 `FileNotFoundError` | 保留 |
| `w` | 只写 | 创建 | **清空** |
| `a` | 追加 | 创建 | 保留，末尾追加 |
| `x` | 独占创建 | 创建 | 存在则报错 |
| `r+` | 读写 | 报错 | 保留，从头覆盖 |
| `rb` / `wb` | 二进制读写 | 同上 | 同上 |

```python
# 追加
with open("log.txt", "a", encoding="utf-8") as f:
    f.write("新日志\n")

# 二进制（图片、压缩包等）
with open("demo.png", "rb") as f:
    data = f.read()          # 返回 bytes
```

> 不加 `encoding` 时用系统默认编码（Windows 下常是 GBK），跨平台处理中文务必显式写 `encoding="utf-8"`。

## 逐行读取

```python
# ✅ 文件对象本身可迭代，内存友好
with open("big.log", encoding="utf-8") as f:
    for line in f:
        print(line.rstrip())      # rstrip 去掉行尾 \n

# readlines：一次性读进列表，大文件不要用
with open("demo.txt", encoding="utf-8") as f:
    lines = f.readlines()         # ['第一行\n', '第二行\n']
```

## 常用文件操作

```python
import os
from pathlib import Path

# 判断
os.path.exists("demo.txt")
os.path.isfile("demo.txt")
os.path.isdir("logs")

# pathlib 写法（推荐，3.4+）
p = Path("demo.txt")
p.exists()
p.parent                  # 所在目录
p.suffix                  # '.txt'
p.stem                    # 'demo'
p.rename("new.txt")
p.unlink()                # 删除文件
p.mkdir(parents=True, exist_ok=True)   # 创建目录

# 遍历目录
for f in Path(".").glob("*.py"):
    print(f)

for f in Path(".").rglob("**/*.py"):    # 递归
    print(f)

# 文件大小
os.path.getsize("demo.txt")
```

## JSON 读写

```python
import json

data = {"name": "张三", "tags": ["a", "b"], "age": 20}

# 写
with open("data.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
    # ensure_ascii=False：中文不转义成 \uXXXX

# 读
with open("data.json", encoding="utf-8") as f:
    data = json.load(f)

# 字符串与对象互转
json.dumps(data)                 # dict -> str
json.loads('{"a": 1}')           # str -> dict
```

## CSV 读写

```python
import csv

# 写
with open("users.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["id", "name"])
    writer.writerows([[1, "张三"], [2, "李四"]])

# 读
with open("users.csv", encoding="utf-8", newline="") as f:
    reader = csv.DictReader(f)          # 用表头当键
    for row in reader:
        print(row["name"])
```

> Windows 下写 CSV 记得加 `newline=""`，否则会出现空行。

## 临时文件与目录

```python
import tempfile

with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False) as f:
    f.write("临时内容")
    print(f.name)          # 文件路径

with tempfile.TemporaryDirectory() as d:
    print(d)               # 退出 with 时自动删除整个目录
```

## 常见错误

| 错误 | 原因 | 解决 |
| --- | --- | --- |
| `FileNotFoundError` | 路径不对或没创建 | 用绝对路径排查，或先 `mkdir` |
| `UnicodeDecodeError` | 编码不匹配 | 显式指定 `encoding="utf-8"` |
| `PermissionError` | 文件被占用/无权限 | 关闭其他程序，检查权限 |
| 文件内容为空 | 用 `w` 覆盖了旧内容 | 确认是 `w` 还是 `a` |
| 中文乱码 | 写入和读取编码不一致 | 两边都写 `encoding="utf-8"` |

## 大文件处理建议

```python
# ✅ 流式处理，内存恒定
with open("huge.log", encoding="utf-8") as f:
    for line in f:
        process(line)

# ❌ 一次性读入，几个 G 的文件直接打爆内存
content = open("huge.log", encoding="utf-8").read()
```
