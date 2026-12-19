---
title: 函数
order: 4
---

# 函数

## 基本定义

```python
def greet(name, times=1):
    """打招呼 times 次（docstring）"""
    return f"你好，{name}~" * times

print(greet("张三"))          # => 你好，张三~
print(greet("张三", 2))       # => 你好，张三~你好，张三~
```

- 没有 `return` 时函数返回 `None`
- 返回值可以多个，本质是元组：`return a, b` 等价 `return (a, b)`

```python
def min_max(nums):
    return min(nums), max(nums)

lo, hi = min_max([3, 1, 5])
```

## 参数的五种形态

```python
# 1. 位置参数：按顺序传
def f1(a, b):
    ...

# 2. 关键字参数：调用时指定参数名，顺序随意
f1(b=2, a=1)

# 3. 默认参数：必须放在无默认值参数后面
def f2(a, b=10):
    ...

# 4. 可变位置参数 *args：收集成元组
def f3(*args):
    print(args)        # => (1, 2, 3)

f3(1, 2, 3)

# 5. 可变关键字参数 **kwargs：收集成字典
def f4(**kwargs):
    print(kwargs)      # => {'name': '张三', 'age': 20}

f4(name="张三", age=20)
```

### 参数顺序

```
def f(位置参数, *args, 仅关键字参数, **kwargs)
```

```python
def f(a, b=2, *args, c, d=4, **kwargs):
    ...

f(1, 3, 5, 6, c=7, e=8)
# a=1  b=3  args=(5,6)  c=7  d=4  kwargs={'e': 8}
```

`*` 单独出现表示"后面的参数必须用关键字传"：

```python
def create(name, *, age, city="北京"):
    ...

create("张三", 20)                  # ❌ TypeError
create("张三", age=20)              # ✅
```

### 解包传参

```python
nums = [1, 2, 3]
def add3(a, b, c):
    return a + b + c

add3(*nums)                    # 列表解包
add3(**{"a": 1, "b": 2, "c": 3})   # 字典解包
```

## ⚠️ 可变默认参数（经典大坑）

```python
# ❌ 默认值只在定义时创建一次，所有调用共享同一个列表
def append_item(item, bucket=[]):
    bucket.append(item)
    return bucket

append_item(1)    # => [1]
append_item(2)    # => [1, 2]  期望是 [2]

# ✅ 用 None 做默认值，函数内部再创建
def append_item(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket
```

## 作用域：LEGB

查找顺序：**L**ocal（函数内） → **E**nclosing（外层函数） → **G**lobal（模块） → **B**uiltin（内置）

```python
count = 0

def increase():
    global count      # 声明要改全局变量
    count += 1

def outer():
    n = 0
    def inner():
        nonlocal n    # 声明要改外层函数的变量
        n += 1
    inner()
    return n
```

> 只读全局变量不需要 `global`；一旦赋值就会被当作局部变量，必须显式声明。

## lambda：匿名函数

```python
lambda 参数1, 参数2, ...: 函数返回的表达式
```

```python
square = lambda x: x ** 2
square(5)          # => 25

# 主要用途：作为 key / 回调传进去，不用单独 def 一个函数
sorted(users, key=lambda u: u["age"])   # 作用：按 age 字段排序  => 新 list（排序副本，原列表不变）
filter(lambda x: x > 0, nums)           # 作用：过滤出大于 0 的元素  => <filter object>（惰性迭代器）
list(filter(lambda x: x > 0, nums))     # => [3, 5]  要 list() 才能看到内容

list(map(lambda x: x * 2, nums))        # 作用：每个数乘 2  => [2, 4, 6, 8]
max(users, key=lambda u: u["age"])      # 作用：找年龄最大的用户  => {'name': '李四', 'age': 30}

pairs = [(1, 3), (2, 1), (3, 2)]
sorted(pairs, key=lambda p: p[1])       # 作用：按元组第二个值升序  => [(2, 1), (3, 2), (1, 3)]

from functools import reduce
reduce(lambda acc, x: acc + x, nums)    # 作用：累加所有元素  => 10
```

> `filter` / `map` / `zip` 返回的都是**惰性迭代器**，直接打印是 `<filter object at 0x...>`，要用 `list()` 展开；`sorted` 因为必须读完才能排序，所以直接返回 list。
>
> 逻辑超过一行就别用 lambda，改用 `def`，可读性更好。

## 闭包

内层函数记住外层函数的变量：

```python
def make_counter():
    n = 0
    def counter():
        nonlocal n
        n += 1
        return n
    return counter

c = make_counter()
c()   # => 1
c()   # => 2
```

## 装饰器

装饰器的本质：**不修改原函数代码，在它外面包一层，加上额外功能**。它建立在「闭包」和「函数是对象」之上。

### 第一步：最简单的装饰器

先不考虑参数和返回值，只看骨架：

```python
def my_deco(func):          # ① 接收一个函数作为参数
    def wrapper():          # ② 内层函数 = 包装后的新版本
        print("调用前")
        func()              # ③ 调用原函数
        print("调用后")
    return wrapper          # ④ 把包装后的函数返回出去

@my_deco                    # 等价于：hello = my_deco(hello)
def hello():
    print("hello")

hello()
# 实际输出：
# 调用前
# hello
# 调用后
```

`@my_deco` 这行只是语法糖，它做的事就是 `hello = my_deco(hello)` —— 把 `hello` 传进 `my_deco`，再用返回的 `wrapper` 覆盖原来的 `hello`。所以之后调用 `hello()`，实际跑的是 `wrapper()`。

### 第二步：支持任意参数和返回值

上面的 `wrapper` 写死了无参数、不返回值。要让它能包装**任何**函数，用 `*args, **kwargs`（含义见上文「参数」节）接住所有参数，并把原函数的返回值传出去：

```python
def my_deco(func):
    def wrapper(*args, **kwargs):       # 接住任意参数
        print("调用前")
        result = func(*args, **kwargs)  # 原样转发给原函数
        print("调用后")
        return result                   # 把原函数的返回值传出去
    return wrapper

@my_deco
def add(a, b):
    return a + b

add(2, 3)        # 调用前 / 调用后 / 返回 5
```

### 第三步：@wraps 保留原函数信息

包装后 `add.__name__` 会变成 `wrapper`（因为 `add` 实际指向的是 `wrapper`），调试和日志会受影响。用 `functools.wraps` 把原函数的名字、docstring 等拷过来：

```python
from functools import wraps

def my_deco(func):
    @wraps(func)                 # 把 func 的名字/docstring 复制给 wrapper
    def wrapper(*args, **kwargs):
        ...
    return wrapper
```

> `@wraps` 基本是装饰器的标配，不写不算错，但会丢失元信息。

### 第四步：实战例子 —— 计时

```python
import time
from functools import wraps

def timer(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        print(f"{func.__name__} 耗时 {time.time() - start:.4f}s")
        return result
    return wrapper

@timer
def slow():
    time.sleep(0.1)

slow()   # 输出：slow 耗时 0.1001s
```

### 带参数的装饰器（为什么是三层嵌套）

普通装饰器 `@timer` 不用带自己的参数。如果想写 `@retry(times=5)` 这种带配置的装饰器，就需要**三层**：

```python
def retry(times=3):            # 第 1 层：接收装饰器自己的参数
    def decorator(func):       # 第 2 层：接收被装饰的函数
        @wraps(func)
        def wrapper(*args, **kwargs):   # 第 3 层：真正执行的包装
            for i in range(times):
                try:
                    return func(*args, **kwargs)
                except Exception:
                    if i == times - 1:
                        raise
        return wrapper
    return decorator

@retry(times=5)
def fetch():
    ...
```

为什么三层？因为 `@retry(times=5)` 实际上是两步：

```
fetch = retry(times=5)(fetch)
        └─────┬──────┘
        先算出一个装饰器，再用它包装 fetch
```

- `retry(times=5)` 先执行，返回内层的 `decorator`（这一步消耗掉配置参数 `times`）
- 然后 `decorator(fetch)` 再执行，返回 `wrapper`
- 最终 `fetch` 指向 `wrapper`，`times=5` 被闭包记住了

> 记忆口诀：**不带参数两层（接收 func + 执行），带参数三层（接收配置 + 接收 func + 执行）**。

## 函数也是对象

```python
def hi():
    print("hi")

f = hi            # 赋值给变量
f()               # => hi

handlers = {"hi": hi}      # 放进字典分发
handlers["hi"]()
```
