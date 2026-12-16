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
square = lambda x: x ** 2
square(5)          # => 25

# 主要用途：作为 key / 回调
sorted(users, key=lambda u: u["age"])
filter(lambda x: x > 0, nums)
```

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

"不修改原函数代码，给它加上额外功能"：

```python
import time
from functools import wraps

def timer(func):
    @wraps(func)                    # 保留原函数名和 docstring
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        print(f"{func.__name__} 耗时 {time.time() - start:.4f}s")
        return result
    return wrapper

@timer                              # 等价于 slow = timer(slow)
def slow():
    time.sleep(0.1)

slow()
```

带参数的装饰器（三层嵌套）：

```python
def retry(times=3):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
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

> `@wraps` 不能省，否则 `func.__name__` 会变成 `wrapper`，调试和日志都会受影响。

## 文档字符串与类型注解

```python
def paginate(items: list, page: int = 1, size: int = 20) -> dict:
    """
    分页

    :param items: 全量数据
    :param page: 页码，从 1 开始
    :param size: 每页条数
    :return: {"total": int, "data": list}
    """
    total = len(items)
    start = (page - 1) * size
    return {"total": total, "data": items[start:start + size]}
```

```python
help(paginate)       # 查看文档
paginate.__doc__     # 原始字符串
```

## 函数也是对象

```python
def hi():
    print("hi")

f = hi            # 赋值给变量
f()               # => hi

handlers = {"hi": hi}      # 放进字典分发
handlers["hi"]()
```
