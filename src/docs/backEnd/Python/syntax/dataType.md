---
title: 数据类型
order: 2
---

# 数据类型

## 总览

| 分类 | 类型        | 中文             | 可变     | 示例                            |
| ---- | ----------- | ---------------- | -------- | ------------------------------- |
| 数字 | `int`       | 整数             | 不可变   | `42`、`-7`、`10**100`（无溢出） |
|      | `float`     | 浮点数（小数）   | 不可变   | `3.14`、`1e-5`                  |
|      | `complex`   | 复数             | 不可变   | `1+2j`                          |
|      | `bool`      | 布尔值           | 不可变   | `True`、`False`                 |
| 序列 | `str`       | 字符串           | 不可变   | `"abc"`                         |
|      | `tuple`     | 元组             | 不可变   | `(1, 2)`                        |
|      | `list`      | 列表             | **可变** | `[1, 2]`                        |
|      | `range`     | 等差数列（范围） | 不可变   | `range(5)`                      |
| 映射 | `dict`      | 字典             | **可变** | `{"a": 1}`                      |
| 集合 | `set`       | 集合             | **可变** | `{1, 2}`                        |
|      | `frozenset` | 不可变集合       | 不可变   | `frozenset({1, 2})`             |
| 空值 | `NoneType`  | 空值（无类型）   | 不可变   | `None`                          |

> **可变 / 不可变是 Python 最大的坑源**：可变对象做默认参数、做函数传参、做字典键都有讲究。

## 字符串 str

```python
s = "Hello Python"

# 常用操作
s.upper()              # => HELLO PYTHON
s.lower()              # => hello python
s.strip()              # 去掉首尾空白
s.replace("Hello", "Hi")
s.split(" ")           # => ['Hello', 'Python']
"-".join(["a", "b"])   # => 'a-b'
s.startswith("Hello")  # => True
s.find("Python")       # => 6，找不到返回 -1
s.count("l")           # => 2
s[0], s[-1]            # => 'H', 'n'
s[0:5]                 # => 'Hello'  切片，左闭右开
s[::-1]                # => 'nohtyP olleH'  反转
f"{s}"                 # 格式化
len(s)                 # => 16, 字符串长度

# 常用判断
"123".isdigit()        # => True
"abc".isalpha()        # => True
"  ".isspace()         # => True

# 多行与原始字符串
text = """第一行
第二行"""
path = r"C:\Users\name"   # r 前缀：反斜杠不转义
```

## 列表 list（最常用）

```python
nums = [3, 1, 2]

# 增
nums.append(4)            # 末尾追加
nums.insert(0, 0)         # 指定位置插入
nums.extend([5, 6])       # 批量追加

# 删
nums.pop()                # 弹出末尾，返回该值
nums.pop(0)               # 弹出指定下标
nums.remove(3)            # 按值删除第一个匹配
del nums[0]               # 按下标删
nums.clear()              # 清空

# 查改
nums[0] = 99              # 改
nums.index(1)             # 找下标，找不到抛 ValueError
nums.count(2)             # 计数
len(nums)                 # => 4, 列表长度
min(nums)                 # => 1, 最小值
max(nums)                 # => 6, 最大值
sum(nums)                 # => 24, 求和

# 排序
nums.sort()                       # 原地排序，返回 None
nums.sort(reverse=True)
sorted(nums)                      # 返回新列表
nums.reverse()                    # 原地反转

# 其他
nums + [7, 8]             # 拼接，生成新列表
nums * 2                  # 重复
"x" in nums               # 成员判断
list("abc")               # => ['a', 'b', 'c']
```

> 坑：`nums = nums.append(4)` 会让 `nums` 变成 `None`，因为 `append` 返回 `None`。

## 元组 tuple

不可变序列，适合"一行记录"和函数多返回值：

```python
point = (3, 5)
x, y = point             # 解包
a, *rest = (1, 2, 3, 4)  # a=1, rest=[2, 3, 4]

def min_max(nums):
    return min(nums), max(nums)

lo, hi = min_max([3, 1, 5])   # 多返回值本质是元组

# 单元素元组必须带逗号
t = (1,)     # 正确
t = (1)      # ❌ 这是 int
```

## 字典 dict

```python
user = {"id": 1, "name": "张三"}

# 读
user["name"]                 # 键不存在会抛 KeyError
user.get("age")              # => None，不抛异常 ✅ 推荐
user.get("age", 0)           # => 0，给默认值

# 增改
user["age"] = 20
user.update({"city": "北京", "age": 21})   # 批量增改

# 删
user.pop("age")              # 删除并返回值
del user["city"]
user.clear()

# 遍历
for k in user:               # 遍历键
    ...
for k, v in user.items():    # 键值对 ✅ 最常用
    ...
for v in user.values():      # 遍历值
    ...

# 其他常用
user.keys(), user.values(), user.items()
"id" in user                 # 判断键是否存在
len(user)                    # => 2, 键值对数量
setdefault("phone", "无")    # 键不存在则设默认值并返回
{**user, "email": "a@b.c"}   # 合并字典（后面的覆盖前面）
```

## 集合 set

无序、元素唯一，适合去重和集合运算：

```python
a = {1, 2, 3}
b = {2, 3, 4}

a | b      # 并集 => {1, 2, 3, 4}
a & b      # 交集 => {2, 3}
a - b      # 差集 => {1}
a ^ b      # 对称差 => {1, 4}

a.add(5)
a.discard(1)     # 不存在也不报错
a.remove(1)      # 不存在会抛 KeyError
len(a)

list(set([1, 1, 2, 2, 3]))   # 去重 => [1, 2, 3]
```

> `set` 元素必须可哈希：`list`、`dict` 不能放进 set（可用 `tuple` 代替）。
>
> 空集合写 `set()`，`{}` 是空字典。

## 查类型：type / isinstance

```python
# type(x) 返回对象本身的类型（一个"类对象"）
type(42)                 # => <class 'int'>
type(3.14)               # => <class 'float'>
type("hi")               # => <class 'str'>
type([1, 2])             # => <class 'list'>
type(True)               # => <class 'bool'>
type(None)               # => <class 'NoneType'>

# 直接打印类型名
print(type(42).__name__) # => 'int'

# 判断是否是精确的某类型（不考虑继承关系）
type(42) is int          # => True
type(True) is int        # => False （bool 不是 int，虽然 bool 继承自 int）

# isinstance(x, 类型) 会考虑继承，推荐用这个
isinstance(42, int)      # => True
isinstance(True, int)    # => True （bool 是 int 的子类）
isinstance([1, 2], list) # => True

# 一次判断多种类型（传元组）
isinstance("hi", (str, int))   # => True
isinstance(3.14, (int, float)) # => True

# 比较两个对象是不是同一种类型
type([1]) == type((2,))        # => False （list != tuple）
type([1]) is type((2,))        # => False
```

> **判类型一律优先用 `isinstance`，少用 `type` 比较**：
> - `isinstance` 认继承：子类也算父类，`True` 同时是 `bool` 和 `int`
> - `type` 不认继承：只看"是不是精确的那个类"
> - 判空值用 `x is None`，不要用 `type(x) is NoneType`

### type 的第二个身份：动态创建类

`type` 不只是查类型，它本身就是**所有类的元类**，可以用它在运行时生成一个新类：

```python
# 等价于：class Dog: ...
Dog = type("Dog", (), {"kind": "动物", "bark": lambda self: "汪汪"})

d = Dog()
d.kind      # => '动物'
d.bark()    # => '汪汪'
```

> 实际开发里动态建类几乎用不到，了解即可；遇到 `type(name, bases, dict)` 这种三参数调用，知道它在造类就行。

## 类型转换

```python
int("42")          # => 42
int(3.9)           # => 3，直接截断，不是四舍五入
float("1.5")       # => 1.5
str(42)            # => '42'
bool("")           # => False
bool("0")          # => True（非空字符串都是 True）
list("abc")        # => ['a', 'b', 'c']
tuple([1, 2])      # => (1, 2)
set([1, 1, 2])     # => {1, 2}
dict([("a", 1)])   # => {'a': 1}
```

## 深浅拷贝

```python
import copy

a = [[1, 2], [3, 4]]

b = a                # 只是别名，改 b 等于改 a
c = a.copy()         # 浅拷贝：外层新对象，内层仍共享
d = copy.deepcopy(a) # 深拷贝：完全独立

c[0][0] = 99
print(a[0][0])       # => 99，浅拷贝被影响了！
d[0][0] = 0
print(a[0][0])       # => 99，深拷贝互不影响
```

## 注意事项

```python
1 == 1.0        # True  值相等
1 is 1.0        # False 不是同一对象
[] == []        # True  内容相等
[] is []        # False 不同对象

a = None
if a is None:   # ✅ 判空一律用 is
None == None      # True
None != 0      # True
None != ""      # True
None != False      # True

x = 256
y = 256
x is y          # True  —— 小整数 [-5, 256] 被缓存

x = 257
y = 257
x is y          # 可能是 False —— 不要依赖 is 判数值相等
```
