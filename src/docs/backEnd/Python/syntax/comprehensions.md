---
title: 推导式与生成器
order: 8
---

# 推导式与生成器

## 列表推导式

```python
# 传统写法
squares = []
for i in range(5):
    squares.append(i ** 2)      # => [0, 1, 4, 9, 16]

# 推导式：一行搞定
squares = [i ** 2 for i in range(5)]

# 带条件过滤
evens = [i for i in range(10) if i % 2 == 0]        # => [0, 2, 4, 6, 8]

# if-else 表达式（要写在 for 前面）
labels = ["even" if i % 2 == 0 else "odd" for i in range(4)]
# => ['even', 'odd', 'even', 'odd']

# 嵌套循环（顺序和写 for 一样）
pairs = [(x, y) for x in [1, 2] for y in ["a", "b"]]
# => [(1,'a'), (1,'b'), (2,'a'), (2,'b')]

# 处理嵌套列表（扁平化）
matrix = [[1, 2], [3, 4]]
flat = [n for row in matrix for n in row]     # => [1, 2, 3, 4]
```

## 字典 / 集合推导式

```python
# 字典
scores = {"语文": 90, "数学": 85}
passed = {k: v for k, v in scores.items() if v >= 90}
# => {'语文': 90}

# 交换键值
reversed_map = {v: k for k, v in scores.items()}

# 集合
words = ["a", "bb", "a"]
lengths = {len(w) for w in words}      # => {1, 2}
```

## 生成器表达式

把方括号换成圆括号，就是**惰性求值**的生成器：

```python
gen = (i ** 2 for i in range(1000000))   # 不占内存，用到才算

next(gen)      # => 0
next(gen)      # => 1
sum(gen)       # 求和（此时才开始跑）

# 常见用法：省内存地传给函数
total = sum(x * x for x in range(1_000_000))
any(x > 9 for x in nums)
max(len(w) for w in words)
```

| 写法 | 类型 | 内存 | 可重复遍历 |
| --- | --- | --- | --- |
| `[...]` | list | 一次性全部生成 | ✅ |
| `(...)` | generator | 边算边出，只占一个元素 | ❌ 只能遍历一次 |
| `{...}` | set / dict | 全部生成 | ✅ |

## yield：自定义生成器函数

```python
def countdown(n):
    while n > 0:
        yield n          # 产出值后"暂停"，下次继续
        n -= 1

for x in countdown(3):
    print(x)             # => 3  2  1
```

对比普通函数：

```python
def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.strip()     # 逐行产出，不把整个文件读进内存
```

### 无限序列

```python
def fib():
    a, b = 0, 1
    while True:              # 无限循环也没问题，按需取值
        yield a
        a, b = b, a + b

import itertools
list(itertools.islice(fib(), 8))    # => [0, 1, 1, 2, 3, 5, 8, 13]
```

### send：给生成器传值

```python
def accumulator():
    total = 0
    while True:
        value = yield total     # yield 的返回值 = send 传进来的值
        total += value

acc = accumulator()
next(acc)          # 启动生成器，=> 0
acc.send(10)       # => 10
acc.send(5)        # => 15
```

## 迭代器协议

实现了 `__iter__` 和 `__next__` 的对象就是迭代器：

```python
class Countdown:
    def __init__(self, start):
        self.cur = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.cur <= 0:
            raise StopIteration     # 表示迭代结束
        self.cur -= 1
        return self.cur + 1

list(Countdown(3))      # => [3, 2, 1]
```

> `for` 循环的本质：`iter(obj)` 拿到迭代器，反复 `next()`，直到 `StopIteration`。

## itertools 常用工具

```python
import itertools as it

it.count(10, 2)                            # 10, 12, 14, ...（无限）
it.cycle("AB")                             # A, B, A, B, ...
it.repeat("x", 3)                          # x, x, x
it.islice(range(100), 5)                   # 取前 5 个
it.chain([1, 2], [3, 4])                   # 串联 => 1,2,3,4
it.pairwise([1, 2, 3])                     # (1,2), (2,3)（3.10+）
list(it.combinations([1, 2, 3], 2))        # => [(1,2),(1,3),(2,3)]
list(it.permutations([1, 2], 2))           # => [(1,2),(2,1)]
it.groupby(sorted(data, key=key), key=key) # 分组
```

## collections 的常用容器

```python
from collections import Counter, defaultdict, deque

Counter("hello")                     # => Counter({'l': 2, 'h': 1, 'e': 1, 'o': 1})
Counter(["a", "b", "a"]).most_common(1)   # => [('a', 2)]

d = defaultdict(list)
d["x"].append(1)                     # 键不存在时自动创建空列表

q = deque([1, 2])
q.appendleft(0)      # 两端插入/弹出都是 O(1)，适合做队列
q.pop()
```

## 高频坑

```python
# ❌ 生成器只能遍历一次
gen = (x for x in range(3))
list(gen)      # => [0, 1, 2]
list(gen)      # => []  已经耗尽了

# ❌ 推导式里做副作用
[print(x) for x in range(3)]     # 能跑但风格不好，用 for 循环

# ❌ 推导式太复杂影响可读性
result = [f(x) for x in data if cond1(x) if cond2(x)]
# 超过两层的过滤/嵌套，老老实实写 for
```
