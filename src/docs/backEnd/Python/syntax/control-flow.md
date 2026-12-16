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

## for 循环：遍历一切可迭代对象

Python 的 `for` 是 `for ... in 可迭代对象`，没有 C 风格的 `for(i=0;i<n;i++)`：

```python
fruits = ["apple", "banana", "cherry"]

for f in fruits:
    print(f)

# 需要下标时用 enumerate，别用 range(len(...))
for i, f in enumerate(fruits):
    print(i, f)

for i, f in enumerate(fruits, start=1):   # 下标从 1 开始
    print(i, f)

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
