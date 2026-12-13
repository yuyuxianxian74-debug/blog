---
title: "Python 学习手记｜函数、闭包与装饰器 · 2026-12-13"
slug: python-functions-closures-decorators
date: '2026-12-13'
category: technical-notes
status: published
excerpt: "从函数传参和作用域出发，用计数器理解闭包，再逐步写出能保留参数和返回值的装饰器。"
tags: ["Python", "闭包", "装饰器"]
projects: []
---

学习日期：2026-12-13

> 💡 核心思想：变量是标签，函数也是对象。闭包保留外层变量绑定，装饰器利用闭包包装函数。

## 01｜知识地图

```mermaid
flowchart LR
 A["变量与对象"] --> B["函数传参"]
 B --> C["作用域"]
 C --> D["闭包"]
 D --> E["装饰器"]
 E --> F["通用装饰器"]
 F --> G["带参数装饰器：待验收"]
```

## 02｜函数参数与返回值

变量像标签，赋值是改变标签指向；修改可变对象则会影响所有引用该对象的变量。

```python
def change(x):
    x.append(3)

a = [1, 2]
change(a)
print(a)  # [1, 2, 3]
```

如果函数内部改为 x = \[3\]，只是让局部变量重新绑定，不会改变 a。

| 知识点 | 一句话记忆 |
| --- | --- |
| 位置参数 | 按位置传递 |
| 关键字参数 | 按形参名称传递 |
| 默认参数 | 未传入时使用默认值 |
| \*args | 收集额外位置参数，形成元组 |
| \*\*kwargs | 收集额外关键字参数，形成字典 |
| return | 将结果交给调用者；没有显式返回则正常结束时返回 None |

默认值在执行函数定义时计算，而非每次调用时计算。避免使用共享的可变默认值：

```python
def add_item(x, items=None):
    if items is None:
        items = []
    items.append(x)
    return items
```

## 03｜作用域：先确定变量归属

```mermaid
flowchart LR
 L["Local 自己"] --> E["Enclosing 外层函数"]
 E --> G["Global 全局"]
 G --> B["Built-in 内置"]
```

LEGB：普通名称读取时，先找自己的，再找外层的，再找全局的，最后找 Python 自带的。

| 写法 | 含义 |
| --- | --- |
| x = 20 | 默认重新绑定当前函数的局部变量 |
| global x | 声明操作全局变量 |
| nonlocal x | 声明操作最近的拥有 x 的外层函数变量 |

```python
x = 100
def modify():
    print(x)
    x = 20

modify()  # UnboundLocalError
```

编译阶段先分析整个函数体，确定 x 是局部变量；执行时发现 x 尚未绑定对象，直接报错。即使赋值位于不可执行的 if False 分支，也一样。

## 04｜函数对象与闭包

| 写法 | 含义 |
| --- | --- |
| f = inner | f 绑定函数对象 |
| f = inner() | f 绑定调用结果 |
| f() | 调用 f 指向的可调用对象 |

闭包就像函数携带一个背包，里面保留着它需要访问的外层变量绑定，而非值的固定副本。

```python
def counter():
    count = 0
    def add():
        nonlocal count
        count += 1
        return count
    return add

f1 = counter()
f2 = counter()
print(f1(), f1(), f2(), f1())  # 1 2 1 3
```

```mermaid
flowchart LR
 A["f1"] --> B["add 函数①"] --> C["独立 count：3"]
 D["f2"] --> E["add 函数②"] --> F["独立 count：1"]
```

闭包负责保留变量绑定；nonlocal 允许重新绑定外层变量。单纯读取外层变量不需要 nonlocal。

## 05｜装饰器：给函数套外壳

目的：在不修改原函数代码的情况下增加日志、计时等功能。

```python
def decorator(func):
    def wrapper():
        print("开始")
        func()
        print("结束")
    return wrapper

@decorator
def hello():
    print("Hello")

hello()
```

@decorator 在此等效于 hello = decorator(hello)。

```mermaid
flowchart LR
 A["原函数"] --> B["decorator 接收函数"]
 B --> C["创建并返回 wrapper"]
 C --> D["hello 重新绑定 wrapper"]
 D --> E["调用 hello()"]
 E --> F["前置 → 原函数 → 后置"]
```

装饰阶段创建包装函数并重新绑定；调用阶段才执行包装函数体。装饰一次可以调用多次。

### 多个装饰器：俄罗斯套娃

```python
@d1
@d2
def hello():
    pass

# 等效：hello = d1(d2(hello))
```

```mermaid
flowchart LR
 A["d1 前置"] --> B["d2 前置"] --> C["原函数"] --> D["d2 后置"] --> E["d1 后置"]
```

先从下往上包装，再从外向内调用，从内向外返回。普通同步函数需要等待被调用函数执行结束，才能继续执行后面的语句，不一定需要接收返回值。

## 06｜通用装饰器：参数与结果不丢失

```python
def decorator(func):
    def wrapper(*args, **kwargs):
        print("执行前")
        result = func(*args, **kwargs)
        print("执行后")
        return result
    return wrapper

@decorator
def add(a=10, b=20, c=30):
    return a + b + c

print(add(b=100))  # 140
```

```mermaid
flowchart LR
 A["实际参数 b=100"] --> B["收集：args=空元组；kwargs={b:100}"]
 B --> C["解包并调用原函数"]
 C --> D["原函数补齐默认参数"]
 D --> E["结果 140"]
 E --> F["wrapper 返回 140"]
```

| 关键语句 | 作用 |
| --- | --- |
| def wrapper(\*args, \*\*kwargs) | 打包实际传入的参数 |
| func(\*args, \*\*kwargs) | 拆包，保持原来的传参形式 |
| return result | 把原函数结果交还调用者 |
| return wrapper | 返回包装函数对象 |

易错：func(args, kwargs) 传递的是两个容器对象，不是拆包后的参数。默认参数由原函数处理，不会自动进入 wrapper 的 kwargs。只打印结果或调用原函数，不等于返回结果。

## 07｜带参数装饰器（已讲解，待验收）

```python
def repeat(n):
    def decorator(func):
        def wrapper(*args, **kwargs):
            for _ in range(n):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator
```

这里假设 n 为正整数，返回最后一次执行结果。

```mermaid
flowchart LR
 A["repeat(3)：收配置"] --> B["decorator：收原函数"] --> C["wrapper：收调用参数并执行"]
```

@repeat(3) 等效于 hello = repeat(3)(hello)。三层函数：第一层收配置，第二层收函数，第三层收参数并干活。

## 08｜错题速记与学习断点

> ⚠️ 先判断变量指向哪个函数对象，再分析参数、执行顺序与返回值。定义函数不等于调用函数；装饰阶段不等于调用阶段；打印不等于返回。

- [x] 函数参数、作用域、闭包、基础及通用装饰器：已完成当日练习与纠错。
- [ ] 带参数的装饰器：Grill Me 第 33 题待完成。
- [ ] 后续：functools.wraps，面向对象与异常处理。

学习闭环：讲解 → 逐题 Grill Me → 自主复述 → 指出不足 → 验收 → 下一知识点。
