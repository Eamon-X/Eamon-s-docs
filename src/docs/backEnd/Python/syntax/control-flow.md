---
title: 条件与循环
order: 3
---

# 条件与循环

## if / elif / else

```python
score = 85

if score >= 90:
    print("优秀")
elif score >= 80:          # 注意是 elif，不是 else if
    print("良好")
elif score >= 60:
    print("及格")
else:
    print("不及格")

# 比较：支持链式写法
if 1 < age <= 100:
    print("年龄在 1-100 之间")   # 等价于 1 < age and age <= 100
```

Python 没有 `switch`，多分支用 `elif` 或 `match`。`else` 不是必需的，且**必须有冒号**。

### 三元表达式

```python
level = "成年" if age >= 18 else "未成年"
```

### match / case（3.10+）

结构模式匹配，比一长串 `elif` 清晰：

```python
def handle(cmd):
    match cmd.split():
        case ["go", direction]:
            print(f"向 {direction} 移动")
        case ["look"]:
            print("环顾四周")
        case ["quit" | "exit"]:          # 或条件
            print("退出")
        case _:                          # 兜底，等价于 else
            print("未知命令")
```

#### 和其他语言 switch 的区别

外形像 switch，但内核完全不同：

| | C/Java 的 switch | Python 的 match/case |
| --- | --- | --- |
| 匹配方式 | **值相等比较**（`x == 常量`） | **结构模式匹配**（匹配形状 + 解构） |
| 能解构数据吗 | 不能 | 能，匹配列表/字典/类并提取内部值 |
| 能按类型匹配吗 | 不能 | `case int():` 可以 |
| 命中后行为 | **默认贯穿**，要 `break` 才停 | **只命中第一个**，自动停止，无需 break |
| 加额外条件 | 不行 | 可加 `if` 守卫 |
| case 后必须是常量吗 | 是（编译期常量） | 可以是变量、表达式 |

一句话：**switch 只能问「是不是这个值」，match 能问「是不是这个结构，并把里面的东西取出来」。**

```python
match data:
    case [name, age]:                      # 解构：必须两个元素，分别取出
        print(f"{name}, {age}")
    case [first, *rest]:                   # 第一个 + 剩余（任意多个）
        print(f"头:{first}, 尾:{rest}")
    case {"name": n, "age": a} if a > 18:  # 匹配字典 + 条件守卫
        print(f"{n} 成年了")
    case int():                            # 按类型匹配
        print("是个整数")
    case _:                                # 都不命中时的兜底
        print("不认识的数据")
```

> ⚠️ 没有 fall-through：命中某个 `case` 后**自动停止**，不会像 C switch 那样往下贯穿，所以不用写 `break`。Python 的 match 更像一串 `if/elif/else`，只是借了 switch 的外形。

## for 循环：遍历一切可迭代对象

Python 的 `for` 是 `for ... in 可迭代对象`，没有 C 风格的 `for(i=0;i<n;i++)`：

```python
for 变量名 in 可迭代对象:
    # 对每个变量做一些事情
```

```python
fruits = ["apple", "banana", "cherry"]

for f in fruits:
    print(f)                 # => apple, banana, cherry

# 需要下标时用 enumerate，别用 range(len(...))
for i, f in enumerate(fruits):
    print(i, f)             # => 0 apple, 1 banana, 2 cherry

for i, f in enumerate(fruits, start=1):   # 下标从 1 开始
    print(i, f)             # => 1 apple, 2 banana, 3 cherry

# 遍历字典
for key, value in user.items():
    ...

# 同时遍历多个序列
for name, age in zip(names, ages):
    ...

# 固定次数
for i in range(5):        # 0,1,2,3,4
    ...
range(2, 10, 2)           # 2,4,6,8（左闭右开，步长 2）
range(5, 0, -1)           # 5,4,3,2,1 倒序
```

### range：生成整数序列

`range` 是内置的**整数序列生成器**，最常配合 `for` 做固定次数循环或按数字遍历。它是惰性的不可变序列，不会一次性生成全部数字，所以 `range(1000000)` 也不占内存。

三种调用方式：

| 写法 | 参数 | 产生的序列 |
| --- | --- | --- |
| `range(stop)` | 只给终点 | `0 ~ stop-1` |
| `range(start, stop)` | 起点、终点 | `start ~ stop-1` |
| `range(start, stop, step)` | 加步长 | `start, start+step, ...`（不超过 stop） |

```python
range(5)              # => 0,1,2,3,4        （默认从 0 开始，步长 1）
range(2, 6)           # => 2,3,4,5          （左闭右开，不含 6）
range(2, 10, 2)       # => 2,4,6,8          （步长 2）
range(5, 0, -1)       # => 5,4,3,2,1        （负步长 = 倒序）

# range 本身不是列表，直接打印看不到内容
range(5)              # => range(0, 5)
list(range(5))        # => [0, 1, 2, 3, 4]   要 list() 才展开

# 倒序方向要对，没有 step 就走不下去
range(5, 0)           # => 空（默认 +1，但 5 > 0，生成不了）
range(5, 0, -1)       # => 5,4,3,2,1        必须给负步长
```

> `step` 不能为 0，否则抛 `ValueError`。

## while 循环

```python
count = 0
while count < 5:
    print(count)
    count += 1        # 别忘自增，否则死循环
```

## break / continue / pass

```python
for n in nums:
    if n < 0:
        continue      # 跳过本次，进入下一次
    if n == 100:
        break         # 直接跳出整个循环
    print(n)

if ready:
    pass              # 占位，什么都不做（保持代码块完整）
else:
    pass
```

## for-else：循环正常结束才执行

`else` 在**没有被 break 打断**时执行，常用于"查找"：

```python
for user in users:
    if user["name"] == "张三":
        print("找到了")
        break
else:
    print("没找到")     # 循环跑完都没 break 才会执行
```

## 海象运算符 `:=`（3.8+）

在表达式里同时赋值，减少重复计算：

```python
# 传统写法
line = f.readline()
while line:
    print(line)
    line = f.readline()

# 海象写法
while line := f.readline():
    print(line)

# 在判断里取值
if (n := len(items)) > 10:
    print(f"太多了：{n} 个")
```

## 循环里别做的事

```python
# ❌ 遍历时修改列表
for item in items:
    if item < 0:
        items.remove(item)      # 会跳过元素，结果不可预期

# ✅ 遍历副本，或直接生成新列表
for item in items[:]:
    if item < 0:
        items.remove(item)

items = [x for x in items if x >= 0]   # 更推荐
```

```python
# ❌ 在循环里做字符串拼接
s = ""
for w in words:
    s += w            # 每次都新建字符串，O(n²)

# ✅ 用 join
s = "".join(words)
```
