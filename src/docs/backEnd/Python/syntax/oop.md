---
title: 面向对象
order: 5
---

# 面向对象

## 类与实例

```python
class User:
    # 类属性：所有实例共享
    species = "human"

    # 构造方法：创建实例时自动调用
    # 第一个参数是 self，代表实例本身
    def __init__(self, name, age):
        # 实例属性：每个实例各自一份
        self.name = name
        self.age = age

    def introduce(self):                 # 实例方法，第一个参数是 self
        return f"我是{self.name}，{self.age}岁"

u = User("张三", 20)
print(u.introduce())     # => 我是张三，20岁
print(u.name)            # 访问实例属性
print(User.species)      # 访问类属性
```

## 三种方法

```python
class User:
    count = 0                     # 类属性

    def __init__(self, name):
        self.name = name
        User.count += 1

    def greet(self):              # 实例方法：能读写实例和类
        return f"hi {self.name}"

    @classmethod
    def from_dict(cls, data):     # 类方法：常用于"备用构造函数"
        return cls(data["name"])

    @staticmethod
    def is_valid(name):           # 静态方法：和类/实例都无关
        return bool(name.strip())

u = User.from_dict({"name": "李四"})
User.is_valid("  ")               # => False
```

| 方法 | 第一个参数 | 能访问 | 典型用途 |
| --- | --- | --- | --- |
| 实例方法 | `self` | 实例 + 类 | 业务逻辑 |
| `@classmethod` | `cls` | 类（不含实例） | 工厂方法 |
| `@staticmethod` | 无 | 什么都不自动传 | 工具函数 |

## 封装：单下划线 vs 双下划线

```python
class Account:
    def __init__(self):
        self.name = "公开"          # 公开
        self._balance = 0           # 约定私有，外部仍可访问
        self.__password = "123"     # 名称改写为 _Account__password

a = Account()
print(a._balance)         # ✅ 能访问，但不该访问
print(a.__password)       # ❌ AttributeError
print(a._Account__password)   # ⚠️ 能强行访问，Python 不做真私有
```

## 继承与 super()

```python
class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

# 子类：继承父类的属性和方法，括号里是要继承的父类名
# 子类可以重写父类的方法，也可以添加新的方法
# 子类可以调用父类的构造方法，也可以不调用。子类没有构造方法时，会自动调用父类的构造方法。
class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name)          # 调用父类初始化
        self.breed = breed

    def speak(self):                    # 方法重写
        return f"{self.name}：汪！"

class Cat(Animal):
    def speak(self):
        return f"{self.name}：喵~"

for a in [Dog("旺财", "柴犬"), Cat("咪咪")]:
    print(a.speak())       # 多态：同一接口不同实现
```

### 多继承与 MRO

```python
class A:
    def hi(self):
        print("A")

class B(A):
    pass

class C(A):
    def hi(self):
        print("C")

class D(B, C):
    pass

D().hi()            # => C
print(D.__mro__)    # (D, B, C, A, object)，按 MRO 顺序查找
```

> 多继承容易踩坑，优先用**组合**（把一个对象作为属性）而不是继承。

## 魔术方法

让对象支持内置操作：

```python
class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __repr__(self):              # 调试用，print 列表时看到的形式
        return f"Vector({self.x}, {self.y})"

    def __str__(self):               # print(obj) 时显示
        return f"({self.x}, {self.y})"

    def __add__(self, other):        # 支持 v1 + v2
        return Vector(self.x + other.x, self.y + other.y)

    def __eq__(self, other):         # 支持 ==
        return (self.x, self.y) == (other.x, other.y)

    def __len__(self):               # 支持 len()
        return 2

    def __iter__(self):              # 支持 for / 解包
        yield self.x
        yield self.y

    def __call__(self):              # 像函数一样调用 v()
        return self.x + self.y
```

常用对照：

| 魔术方法 | 触发时机 |
| --- | --- |
| `__init__` | 创建实例 |
| `__str__` / `__repr__` | `str()` / `print()` / 调试显示 |
| `__eq__` / `__lt__` | `==` / `<` |
| `__len__` | `len()` |
| `__getitem__` | `obj[key]` |
| `__iter__` | `for x in obj` |
| `__contains__` | `x in obj` |
| `__enter__` / `__exit__` | `with` 语句 |
| `__call__` | `obj()` |

## property：把方法当属性用

```python
class Circle:
    def __init__(self, r):
        self._r = r

    @property
    def r(self):
        return self._r

    @r.setter
    def r(self, value):
        if value <= 0:
            raise ValueError("半径必须大于 0")
        self._r = value

    @property
    def area(self):
        return 3.14159 * self._r ** 2

c = Circle(2)
print(c.area)      # 像属性一样访问，不用加括号
c.r = 3            # 走 setter 校验
```

## dataclass：少写样板代码

```python
from dataclasses import dataclass, field

@dataclass
class User:
    name: str
    age: int = 0
    tags: list = field(default_factory=list)   # 可变默认值必须用 factory

u = User("张三", 20)
print(u)        # => User(name='张三', age=20, tags=[])
print(u == User("张三", 20))   # => True，自动生成 __eq__
```

`@dataclass` 自动生成 `__init__`、`__repr__`、`__eq__`，省掉一堆样板。

## __slots__：限制属性、省内存

```python
class Point:
    __slots__ = ("x", "y")     # 只能有这两个属性

    def __init__(self, x, y):
        self.x, self.y = x, y

p = Point(1, 2)
p.z = 3     # ❌ AttributeError
```

## 类属性可变对象是共享的（坑）

```python
class Bad:
    items = []          # ❌ 所有实例共享这一个列表

a, b = Bad(), Bad()
a.items.append(1)
print(b.items)          # => [1]，被意外影响

class Good:
    def __init__(self):
        self.items = []  # ✅ 每个实例独立
```
