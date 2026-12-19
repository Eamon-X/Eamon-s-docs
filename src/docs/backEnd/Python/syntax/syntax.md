---
title: Python 语法基础
order: 1
---

# Python 语法基础

## 代码块靠缩进，不靠括号

Python 用**缩进**表示代码块，不用 `{}`。同一块代码缩进必须一致，官方约定 **4 个空格**（不要用 Tab 混用）。

```python
# 冒号 : 表示"下面是一个代码块"
if age >= 18:
    print("成年")
    print("可以投票")   # 同一缩进 = 同一代码块
else:
    print("未成年")
```

> 缩进错了不会报"语法错"，而是逻辑直接变了，`IndentationError` / 逻辑 bug 都从这来。

## 注释

```python
# 单行注释

"""
多行字符串写在代码最前面（函数/类/模块的第一行）
会被当作文档字符串 docstring，可用 help() 或 __doc__ 查看
"""
def add(a, b):
    """返回两数之和"""   # 函数文档字符串
    return a + b
```

### docstring（文档字符串）

放在**函数 / 类 / 模块的第一条语句**位置的字符串，Python 会把它存进对象的 `__doc__` 属性，供 `help()`、IDE 提示、文档生成工具读取。它和普通注释（`#`）的区别是：`#` 注释运行时会被丢弃，docstring 会保留在对象上。

**关键规则：必须是第一条语句，放中间就只是普通字符串。**

```python
def add(a, b):
    """返回两数之和"""        # ✅ 第一条语句 → 是 docstring
    return a + b

def bad(a, b):
    x = a + b
    """返回两数之和"""        # ❌ 不是第一条 → 只是个没用的字符串字面量
    return x
```

**一行 vs 多行：**

```python
def hi():
    """打个招呼"""            # 一行：简单函数够用

def paginate(items, page=1):
    """分页返回数据。

    按页码截取列表，返回当前页数据。
    长说明或要列参数时用多行。
    """
    ...
```

**三种主流写法风格（选一种坚持用即可）：**

```python
# ① Google 风格（最易读，推荐）
def fetch(user_id, limit=10):
    """按用户 ID 获取订单列表。

    Args:
        user_id: 用户 ID
        limit: 返回条数，默认 10

    Returns:
        订单列表，查不到返回空列表

    Raises:
        ValueError: user_id 非法时
    """

# ② reST / Sphinx 风格（老式，生成文档常用）
def fetch(user_id, limit=10):
    """按用户 ID 获取订单列表。

    :param user_id: 用户 ID
    :param limit: 返回条数，默认 10
    :return: 订单列表
    :raises ValueError: user_id 非法时
    """

# ③ NumPy 风格（数据科学领域常见，最冗长）
def fetch(user_id, limit=10):
    """按用户 ID 获取订单列表。

    Parameters
    ----------
    user_id : int
        用户 ID
    limit : int
        返回条数，默认 10

    Returns
    -------
    list
        订单列表
    """
```

**怎么查看：**

```python
help(add)          # 交互式查看带格式的文档
add.__doc__        # 拿到原始字符串
```

> 模块顶部、类里面第一条语句也是同理——模块级 docstring 写在文件最开头，类级 docstring 写在 `class` 下第一行。

## 变量：动态类型，无需声明

```python
name = "张三"      # 声明的同时赋值，类型由值推断
age = 25
age = "二十五"     # ✅ 可以重新赋值为不同类型的值（动态类型）

# 多重赋值
x, y = 1, 2
x, y = y, x        # 交换两个变量，不需要临时变量

# 链式赋值
a = b = c = 0

# 常量用全大写表示"约定俗成不要改"（Python 没有真正的常量）
MAX_RETRY = 3
```

命名规范（PEP 8）：

| 对象       | 风格                  | 示例                      |
| ---------- | --------------------- | ------------------------- |
| 变量、函数 | 小写 + 下划线（常用） | `user_name`、`get_user()` |
| 类         | 大驼峰                | `UserProfile`             |
| 常量       | 全大写                | `MAX_SIZE`                |
| 私有成员   | 单下划线开头          | `_cache`                  |
| 强私有     | 双下划线开头          | `__secret`                |

## 输入输出

### 输出：print

`print()` 默认用**空格**连接多个值，并在**末尾补一个换行符 `\n`**。每个参数的效果如下：

```python
print("hello", "world")
# 作用：一次打印多个值，默认用空格分隔，结尾自动换行
# 实际输出：hello world

print("hello", "world", sep="-")
# 作用：多值打印，sep 指定分隔符（默认是空格），这里换成连字符
# 实际输出：hello-world
```

#### print 参数

| 参数    | 默认值       | 作用                     |
| ------- | ------------ | ------------------------ |
| `sep`   | `" "`        | 多个值之间的分隔符       |
| `end`   | `"\n"`       | 结尾追加的字符，默认换行 |
| `file`  | `sys.stdout` | 输出目标，可改为文件对象 |
| `flush` | `False`      | 是否立即刷新缓冲区       |

```python
import sys
import time

# sep：多个值之间的分隔符（只在值与值之间生效，末尾不加）
print("2026", "12", "16", sep="-")      # => 2026-12-16
print("a", "b", "c", sep="")            # => abc
print(1, 2, 3, sep=", ")                # => 1, 2, 3

# end：结尾追加的字符，默认 \n；改成别的就不换行
print("加载中", end="")
print("完成")                            # => 加载中完成（同一行）
for i in range(3):
    print(i, end=" ")                    # => 0 1 2
print("结尾", end="\n---\n")             # 换行后还追加了分隔线

# file：输出目标，默认 sys.stdout（控制台）
with open("out.txt", "w", encoding="utf-8") as f:
    print("这行写进文件", file=f)         # 控制台不显示，内容进 out.txt

print("这是一条错误信息", file=sys.stderr)   # 输出到标准错误，可与正常输出分流

# flush：是否立即刷新缓冲区，默认 False（攒够或遇到换行才输出）
for i in range(3):
    print(f"\r下载中 {i + 1}/3", end="", flush=True)   # \r 回到行首，实现进度条
    time.sleep(0.5)
print()
```

> - `sep` 只在值之间加分隔符，**末尾不会补**
> - `end` 既可以用空字符串（不换行），也可以塞 `"\n---\n"` 这种"换行+附加内容"
> - `file` 只要传一个支持 `write()` 的对象，文件需以文本模式（`"w"` / `"a"`）打开
> - `flush=True` 主要用于**无换行的输出**（进度条、日志重定向到管道时），否则内容会卡在缓冲区不显示

#### print 格式化输出

实际项目里 `print` 基本都是配合 f-string 做格式化输出。下面每条 f-string 后面紧跟等价的**老写法**，方便看懂旧代码：

```python
name, age, pi = "张三", 20, 3.14159

# 基础插值
print(f"我叫{name}，今年{age}岁")        # => 我叫张三，今年20岁
print("我叫{}，今年{}岁".format(name, age))

# {} 内可以写表达式
print(f"明年 {age + 1} 岁")              # => 明年 21 岁
print("明年 {} 岁".format(age + 1))

# 保留两位小数
print(f"{pi:.2f}")                       # => 3.14
print("{:.2f}".format(pi))

# 补零到 5 位
print(f"{42:05d}")                       # => 00042
print("{:05d}".format(42))

# 百分比
print(f"{0.25:.0%}")                     # => 25%
print("{:.0%}".format(0.25))

# 按 repr 输出，字符串带引号
print(f"{name!r}")                       # => '张三'
print("{!r}".format(name))

# 调试技巧：自动带上变量名（3.8+，format 没有等价写法）
print(f"{age=}")                         # => age=20

# 按位置 / 按名字（format 的特色能力，f-string 用变量直接替代）
print("{0} 和 {1}".format("A", "B"))      # => A 和 B
print("{who} 今年 {age}".format(who="张三", age=20))

# 更老的 % 写法，新代码不建议
print("%s，%s 岁" % (name, age))          # => 张三，20 岁
```

> 优先级：**f-string > format > %**。f-string 可读性最好、性能最高，`{}` 里能直接写表达式。
>
> 注意 f-string 前面的 `f` 不能省略，忘了就变成普通字符串 `"{name}"`。

三种写法的版本要求：

| 写法                                    | 引入版本                            | 现在的状态                                 |
| --------------------------------------- | ----------------------------------- | ------------------------------------------ |
| `%` 格式化                              | Python 1.x（沿用 C 的 printf 风格） | 一直可用，官方未废弃，但新代码不建议       |
| `str.format`                            | Python 2.6 / 3.0（PEP 3101）        | 3.x 全版本可用，2010~2016 年的代码全是这种 |
| f-string                                | **Python 3.6**（PEP 498）           | 3.6+ 首选写法，Python 2 完全不支持         |
| `f"{x=}"` 调试                          | **Python 3.8**                      | 仅用于调试输出                             |
| f-string 内嵌同类引号、多行表达式、注释 | **Python 3.12**（PEP 701）          | 3.12 之前受限，需要改引号或先抽成变量      |

> 版本选择建议：项目要求 3.10+（本站的推荐版本）时，可以放心用 f-string 和 `f"{x=}"`；只维护 3.6 以下的老项目或 Python 2 代码，才必须用 `format` / `%`。

#### 换行的几种写法

```python
# 1. 默认就是换行：每次 print 自动加 \n
print("第一行")
print("第二行")
# 实际输出：
# 第一行
# 第二行

# 2. 循环中不换行：把 end 改成空字符串
for i in range(3):
    print(i, end=" ")
# 实际输出：0 1 2
# （end 默认 \n，改成 " " 后同一行输出，最后没有换行）

# 3. 手动插入换行：字符串里写 \n
print("第一行\n第二行")
# 实际输出：
# 第一行
# 第二行

# 4. 多行字符串：三引号保留源码里的换行
print("""第一行
第二行""")
# 实际输出：
# 第一行
# 第二行

# 5. 输出多个空行
print()                    # 一个空行
print("\n\n")              # 内容 2 个换行 + 结尾默认换行，视觉上是两个空行
```

> 常见组合：`print(x, end="")` 不换行、`print(x, end="\t")` 制表符对齐、`print(x, end="\r")` 回到行首（进度条）。

### 输入：input

```python
name = input("请输入姓名：")
# 控制台先显示：请输入姓名：，然后等待输入，回车结束

age = int(input("请输入年龄："))
# input 的返回值永远是 str，需要数字必须自己转换
```

| 场景           | 写法                              | 说明                            |
| -------------- | --------------------------------- | ------------------------------- |
| 读字符串       | `input("提示：")`                 | 返回值是 `str`，不带换行符      |
| 读整数         | `int(input("提示："))`            | 输入非数字会抛 `ValueError`     |
| 读小数         | `float(input("提示："))`          | 输入 `abc` 同样抛 `ValueError`  |
| 一次读多个     | `a, b = input().split()`          | 按空格切成多个字符串            |
| 读一行数字列表 | `list(map(int, input().split()))` | 如输入 `1 2 3` 得到 `[1, 2, 3]` |

```python
# 典型的"读入一行两个整数"
a, b = map(int, input("输入两个数：").split())
print(f"和是 {a + b}")
# 输入：1 2
# 实际输出：和是 3
```

> `input()` 遇到 EOF（如管道结束）会抛 `EOFError`，脚本里建议配合 try/except 或判空处理。

## 运算符

```python
# 算术
7 / 2      # => 3.5   真除法，结果一定是 float
7 // 2     # => 3     整除，向下取整
7 % 2      # => 1     取余
2 ** 10    # => 1024  幂运算

# 成员与身份
"a" in "abc"    # => True
"id" in user    # 判断字典键
x is None       # 判断是否同一个对象（None 判断只用 is）
```

### 链式比较（数学式写法）

Python 允许像数学一样连写比较符，**中间变量只计算一次**：

```python
x = 2

if 1 < x < 3:              # 等价于 1 < x and x < 3
    print("x 在 1 和 3 之间")   # => x 在 1 和 3 之间

# 可以链式任意多个比较符
1 < 2 < 3 < 4              # => True
1 < 2 > 0                  # => True   等价于 1 < 2 and 2 > 0
1 <= x <= 10               # 判断范围的常用写法
a == b == c                # 三个值都相等
```

> ⚠️ 链式比较比手写 `and` 更安全：`1 < f() < 3` 里 `f()` 只调用一次，而 `1 < f() and f() < 3` 会调用两次。如果函数有副作用或开销大，差别就很大。

### 逻辑运算与短路求值

```python
# 基本真假表
True and False    # => False
True or False     # => True
not True          # => False
not 0             # => True（0 是假，取反为真）
```

**`and` / `or` 不返回 `True`/`False`，而是返回参与运算的某个操作数本身**（这是 Python 最容易忽略的点）：

```python
# and：遇到第一个假值就返回它，否则返回最后一个
0 and 5           # => 0     （0 是假，短路，直接返回 0）
[] and "x"        # => []    （空列表是假，短路返回 []）
5 and 0           # => 0     （5 真，继续算，返回 0）
5 and 7           # => 7     （都真，返回最后一个 7）

# or：遇到第一个真值就返回它，否则返回最后一个
0 or 5            # => 5     （0 假，继续，返回 5）
"" or "默认值"     # => '默认值'（空串假，返回后面的）
5 or 0            # => 5     （5 真，短路返回 5）
0 or ""           # => ''    （都假，返回最后一个）

# not：一定会返回真正的 bool（True / False）
not 5             # => False
not 0             # => True
```

**短路求值**：`and` 左边为假就不算右边，`or` 左边为真就不算右边，避免空指针报错：

```python
user = None
if user and user.is_active:   # user 为 None → 短路，不会访问 user.is_active，不报错
    print("活跃用户")

name = ""
display = name or "匿名"       # => '匿名'（经典：用 or 取默认值）
```

**运算符优先级：`not` > `and` > `or`**，不确定就加括号：

```python
True or False and False        # => True（先算 and，等价于 True or (False and False)）
(True or False) and False      # => False
```

> 用 `or` 取默认值有个坑：`x = value or default`，当 `value` 是 `0`、`""`、`False` 这类"合法但为假"的值时也会被替换成 default。要只在 `None` 时取默认，用 `x if value is None else value`（或 3.8+ 的海象运算符配合判断）。

## 真值规则

Python 里"空"就是假，不用显式比较长度：

| 值                              | 真假 |
| ------------------------------- | ---- |
| `0`、`0.0`                      | 假   |
| `""`、`[]`、`{}`、`()`、`set()` | 假   |
| `None`                          | 假   |
| 其他（含 `"0"`、`-1`）          | 真   |

```python
items = []
if not items:          # 推荐：判断空
    print("列表为空")

if len(items) == 0:    # 不推荐，等价但啰嗦
    print("列表为空")
```

## 类型注解（可选，不影响运行）

```python
def greet(name: str, times: int = 1) -> str:
    return f"你好，{name}" * times

# 变量注解
scores: list[int] = [90, 85]
mapping: dict[str, int] = {"数学": 90}

# 联合类型（3.10+）
def find(uid: int) -> str | None:
    ...

# 完整实战：参数注解 + 默认值 + 返回值注解，配合 docstring（docstring 写法见上「注释」节）
def paginate(items: list, page: int = 1, size: int = 20) -> dict:
    """分页返回当前页数据。"""
    total = len(items)
    start = (page - 1) * size
    return {"total": total, "data": items[start:start + size]}
```

> 注解只是给编辑器和类型检查工具（mypy、pyright）看的，运行时**不会**强制校验。

## 常用内置函数

```python
len([1, 2, 3])        # => 3
type(1)               # => <class 'int'>
isinstance(1, int)    # => True，判断类型推荐用这个
int("42")             # 类型转换
str(42), float("1.5"), bool(0)
sum([1, 2, 3])        # => 6
max([1, 5, 2]), min([1, 5, 2])
sorted([3, 1, 2])     # => [1, 2, 3]，返回新列表
sorted(users, key=lambda u: u["age"], reverse=True)
abs(-3), round(3.567, 2)   # => 3, 3.57
range(5)                   # => 0,1,2,3,4
enumerate(["a", "b"])      # => (0,'a'), (1,'b')
zip([1, 2], ["a", "b"])    # => (1,'a'), (2,'b')
```

## 一行式：三元表达式

```python
level = "成年" if age >= 18 else "未成年"
```
