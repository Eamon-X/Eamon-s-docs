---
title: 异常处理
order: 6
---

# 异常处理

## 基本结构

```python
try:
    n = int(input("请输入数字："))
    result = 10 / n
except ValueError:
    print("输入的不是数字")
except ZeroDivisionError:
    print("除数不能为 0")
except Exception as e:                 # 兜底，能捕获所有普通异常
    print(f"未知错误：{e}")
else:
    print("没出错才会执行：", result)    # try 全部成功才走这里
finally:
    print("无论如何都会执行，适合放清理代码")
```

执行顺序：

| 分支 | 何时执行 |
| --- | --- |
| `try` | 总是 |
| `except` | 对应类型异常发生时 |
| `else` | try 内无异常 |
| `finally` | 总是（包括出现未捕获异常、`return` 之前） |

## 捕获多个异常

```python
# 元组写法
try:
    ...
except (ValueError, TypeError) as e:
    print(e)

# 分组处理
except (KeyError, IndexError):
    print("数据不存在")
except OSError as e:
    print("IO 错误", e)
```

## raise：主动抛异常

```python
def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("金额必须大于 0")
    if amount > balance:
        raise ValueError(f"余额不足：{balance}")
    return balance - amount

# 重新抛出（记录日志后继续往上抛）
try:
    withdraw(100, 200)
except ValueError as e:
    print("记录日志：", e)
    raise                     # 保留原始堆栈
```

### raise from：带因果链

```python
try:
    config = load_file("config.json")
except FileNotFoundError as e:
    raise RuntimeError("配置加载失败") from e

# 打印时会显示：The above exception was the direct cause of ...
```

## 自定义异常

```python
class AppError(Exception):
    """所有业务异常的基类"""

class ValidationError(AppError):
    def __init__(self, field, msg):
        self.field = field
        super().__init__(f"{field}: {msg}")

class NotFoundError(AppError):
    pass

try:
    raise ValidationError("age", "不能为负数")
except ValidationError as e:
    print(e)            # => age: 不能为负数
    print(e.field)      # => age
```

> 建议给项目定义一棵异常树，最外层统一 `except AppError` 处理，方便映射成 HTTP 状态码。

## 常见内置异常

| 异常 | 触发场景 |
| --- | --- |
| `ValueError` | 类型对但值不合法：`int("abc")` |
| `TypeError` | 类型不对：`"a" + 1` |
| `KeyError` | 字典键不存在：`d["x"]` |
| `IndexError` | 下标越界：`[1][5]` |
| `AttributeError` | 属性不存在：`"a".foo` |
| `ZeroDivisionError` | 除以 0 |
| `FileNotFoundError` | 文件不存在 |
| `ImportError` | 导入失败 |
| `StopIteration` | 迭代器耗尽 |

异常都是 `BaseException` 的子类，一般只捕获 `Exception`，**不要**捕获 `BaseException`（会把 `KeyboardInterrupt`、`SystemExit` 一起吞掉）。

## EAFP 风格

Python 更推崇"先做，出错再处理"（Easier to Ask Forgiveness than Permission）：

```python
# ✅ EAFP：推荐
try:
    value = data["key"]
except KeyError:
    value = None

# vs LBYL（先检查再做）
if "key" in data:
    value = data["key"]
else:
    value = None

# 更简洁的等价写法
value = data.get("key")
```

但"检查很便宜且常见"时，LBYL 也没问题，比如 `if not items:`。

## 用 logging 记录异常

```python
import logging

logger = logging.getLogger(__name__)

try:
    risky()
except Exception:
    logger.exception("risky 执行失败")   # 自动带上完整堆栈
```

## 高频坑

```python
# ❌ 吞异常：出错了完全不知道
try:
    do_something()
except Exception:
    pass

# ❌ 捕获范围过大，把编程错误也盖住了
try:
    result = compute()
except Exception:
    result = 0        # 可能掩盖了 NameError、TypeError 等 bug

# ✅ 只捕获预期内的异常
try:
    result = compute()
except (ValueError, KeyError) as e:
    logger.warning("数据异常：%s", e)
    result = 0
```
