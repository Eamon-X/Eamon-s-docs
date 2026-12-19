---
title: 单元测试
order: 2
---

# 单元测试

## unittest：标准库自带的测试框架

`unittest` 是 Python **标准库**里的单元测试框架，不用安装，风格类似 Java 的 JUnit。适合不能装第三方依赖的环境，或维护已有的 unittest 老项目。

### 基本结构

写一个继承 `unittest.TestCase` 的类，**方法名以 `test_` 开头**就是一个测试用例：

```python
# test_math.py
import unittest


def add(a, b):
    return a + b


class TestAdd(unittest.TestCase):
    def test_add_positive(self):
        self.assertEqual(add(1, 2), 3)          # 相等断言

    def test_add_zero(self):
        self.assertEqual(add(0, 0), 0)

    def test_add_negative(self):
        self.assertNotEqual(add(1, 2), 0)       # 不相等断言


if __name__ == "__main__":
    unittest.main()       # 直接运行此文件
```

运行：

```bash
python -m unittest test_math.py        # 运行指定文件
python -m unittest                     # 自动发现并运行当前目录所有 test_*.py
python -m unittest -v                  # -v 显示每个用例的详细结果
```

输出形如：

```
...
----------------------------------------------------------------------
Ran 3 tests in 0.000s

OK
```

### setUp / tearDown：测试前后的准备与清理

每个测试用例运行前会调 `setUp`，运行后调 `tearDown`，用来准备和清理资源（数据库连接、临时文件等）：

```python
class TestUser(unittest.TestCase):
    def setUp(self):
        # 每个用例开始前执行
        self.user = {"name": "张三", "age": 20}

    def tearDown(self):
        # 每个用例结束后执行（即使断言失败也会跑）
        self.user = None

    def test_name(self):
        self.assertEqual(self.user["name"], "张三")

    def test_age(self):
        self.assertEqual(self.user["age"], 20)
```

| 钩子 | 执行时机 |
| --- | --- |
| `setUp` | 每个测试方法**前** |
| `tearDown` | 每个测试方法**后**（失败也执行） |
| `setUpClass` | 整个类**开始前**（用 `@classmethod`，只跑一次） |
| `tearDownClass` | 整个类**结束后**（用 `@classmethod`，只跑一次） |

### 常用断言方法

| 方法 | 作用 | 等价 |
| --- | --- | --- |
| `assertEqual(a, b)` | a == b | `assert a == b` |
| `assertNotEqual(a, b)` | a != b | `assert a != b` |
| `assertTrue(x)` | x 为真 | `assert x` |
| `assertFalse(x)` | x 为假 | `assert not x` |
| `assertIsNone(x)` | x is None | `assert x is None` |
| `assertIn(a, b)` | a in b | `assert a in b` |
| `assertRaises(E)` | 期望抛出异常 E | 见下 |

测异常用 `assertRaises`，通常配合 `with`：

```python
def divide(a, b):
    return a / b


class TestDivide(unittest.TestCase):
    def test_divide_by_zero(self):
        with self.assertRaises(ZeroDivisionError):
            divide(1, 0)        # 这里抛 ZeroDivisionError 才算通过
```

## pytest：更主流的选择

`pytest` 是第三方库（`pip install pytest`），现在是 Python 测试的事实标准。它兼容 unittest，但写起来简洁得多：

```python
# test_math.py（pytest 风格，不用写类、不用继承）
def add(a, b):
    return a + b


def test_add():
    assert add(1, 2) == 3        # 直接用原生 assert，pytest 会给详细报错


def test_divide_by_zero():
    import pytest
    with pytest.raises(ZeroDivisionError):
        divide(1, 0)
```

运行：

```bash
pytest                # 自动发现并运行所有 test_*.py / *_test.py
pytest -v             # 详细输出
pytest test_math.py   # 只跑指定文件
```

### unittest vs pytest

| 对比项 | unittest | pytest |
| --- | --- | --- |
| 是否需安装 | 否（标准库） | 是（`pip install pytest`） |
| 写法 | 必须继承 `TestCase`、方法 `test_` 开头 | 函数或类都行，函数名 `test_` 开头 |
| 断言 | 用 `assertEqual` 等一堆方法 | 直接用原生 `assert` |
| 报错信息 | 一般 | 详细（自动显示期望值与实际值的 diff） |
| 生态 | 老项目多 | 插件丰富、社区活跃 |
| 适用 | 不能装依赖 / 维护老代码 | 新项目首选 |

> 结论：**新项目直接用 pytest**；只有在无法安装第三方库（如受限环境）或维护已有 unittest 项目时才用 unittest。
