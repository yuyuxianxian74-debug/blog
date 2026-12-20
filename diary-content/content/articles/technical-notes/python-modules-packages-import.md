---
title: 'Python 学习手记｜模块、包与导入机制'
slug: 'python-modules-packages-import'
date: '2026-12-20'
category: technical-notes
status: published
excerpt: '从工具箱类比出发，结合流程图、完整代码与错题复盘，理解 Python 模块缓存、名称绑定、包初始化、导入路径及模块搜索机制。'
tags:
  - Python
  - Grill Me
  - 测试开发
projects: []
---

学习记录：2026-12-18 至 2026-12-20（截至 20 日）

> **核心思想：** Python 导入并不是复制代码。它先准备模块对象，再建立名称绑定；函数仍然保留自己定义时的全局命名空间。

前篇：**Python 学习手记｜装饰器进阶、异常处理与重试 · 2026-12-16—17**。本篇仅补充新增知识与本轮暴露的易错点，已收录的基础内容不重复展开。

## 01｜知识地图

```mermaid
flowchart TD
 A["文件与包：组织代码"] --> B["import：加载模块"]
 B --> C["sys.modules：复用模块"]
 B --> D["名称绑定：如何访问对象"]
 D --> E["共享对象与重新绑定"]
 D --> F["函数所属模块的全局作用域"]
 B --> G["__name__：入口判断"]
 A --> H["__init__.py：包初始化"]
 H --> I["绝对导入 / 相对导入"]
 I --> J["sys.path：寻找顶层模块"]
 J --> K["接口自动化工程组织"]
```

## 02｜导入模块：拿工具箱还是拿具体工具？

假设 `utils.py` 是工具箱，send 是其中一把螺丝刀。

```python
# utils.py
print("加载工具模块")

def send():
    print("发送请求")
```

| 写法 | main 中新增的名称 | 正确调用 |
| --- | --- | --- |
| `import utils` | utils（模块对象） | `utils.send()` |
| `from utils import send` | send（函数对象） | `send()` |
| `import utils as u` | u（模块对象） | `u.send()` |
| `from utils import send as s` | s（函数对象） | `s()` |

```mermaid
flowchart TD
 A["导入语句"] --> B["首次加载 utils 并执行顶层代码"]
 B --> C["import utils"]
 B --> D["from utils import send"]
 C --> E["绑定名称 utils → 模块对象"]
 D --> F["绑定名称 send → 函数对象"]
 E --> G["utils.send()"]
 F --> H["send()"]
```

两条导入方式都需要模块被加载。执行 `def` 会创建函数对象，不会直接执行函数体；顶层的函数调用、赋值和 print 则会正常执行。后续正常重复导入通常复用缓存，不会再执行顶层代码。

```python
# main.py
from utils import send
import utils
send()
utils.send()
print(send is utils.send)
```

```text
加载工具模块
发送请求
发送请求
True
```

**记忆：加载是准备工具，绑定是建立访问名称，调用才是真正使用工具。**

## 03｜跨模块变量绑定：独立的名称，共享的对象

从模块直接导入变量，不是复制对象，也不是建立一个始终追踪原模块属性的别名。

```python
# utils.py
count = 0
data = []

def update():
    global count, data
    count += 1
    data.append(100)
    data = [200]
    data.append(300)
```

```python
# main.py
import utils
from utils import count, data

utils.update()
print(count, utils.count)
print(data, utils.data)
print(data is utils.data)
```

```text
0 1
[100] [200, 300]
False
```

```text
导入时：
main.count  ─┬─→ 0
utils.count ─┘

main.data   ─┬─→ []
utils.data  ─┘

append(100) 后：
main.data   ─┬─→ [100]
utils.data  ─┘

data = [200] 并 append(300) 后：
main.data   ───→ [100]
utils.data  ───→ [200, 300]

count += 1 后：
main.count  ───→ 0
utils.count ───→ 1
```

| 操作 | 实际行为 | 其他名称能看到变化吗？ |
| --- | --- | --- |
| 整数 count += 1 | 重新绑定 count | 不会自动跟随 |
| 列表 data.append(100) | 原地修改共享对象 | 会 |
| data = [200] | 重新绑定 data | 不会自动跟随 |

整数是不可变对象，列表是可变对象。判断结果不能只看类型，还要看操作究竟是修改对象还是重新绑定名称。append 本身返回 None，但会修改列表；不要把 append 的返回值当成列表。

## 04｜global 与跨模块函数作用域

global 解决的是**名称属于什么作用域**的问题，不负责赋值，也不把变量变成整个程序共享的全局变量。

```python
# utils.py
x = 100

def run():
    print(x)

def update():
    global x
    x = 300
```

```python
# main.py
import utils
from utils import run
x = 200
run()             # 100
utils.update()
run()             # 300
x = 400
run()             # 300
```

```text
main 房间                 utils 房间
x → 400                   x → 300
run ──────────────────→ run 函数
                           │
                           └── 读取自己房间中的 x
```

调用位置不会改变普通函数定义时所属的全局命名空间。

| 函数内的操作 | 是否需要 global（目标为操作模块变量） |
| --- | --- |
| print(x) | 不需要 |
| data.append(100) | 不需要，修改对象 |
| x = 300 | 需要，重新绑定全局名称 |
| x += 1（整数） | 需要，重新绑定全局名称 |
| global x | 只声明作用域，不创建变量 |

### 易混淆：NameError 与 UnboundLocalError

假设不存在全局 x，下列函数分别独立调用：

```python
def f1():
    print(x)

def f2():
    print(x)
    x = 100

def f3():
    global x
    print(x)
    x = 100
```

| 调用 | 异常 | 原因 |
| --- | --- | --- |
| f1() | NameError | 适用作用域中找不到 x |
| f2() | UnboundLocalError | x 已判定为局部名称，但尚未绑定对象 |
| f3() | NameError | global 只声明作用域；全局 x 仍不存在 |

Python 编译函数时会分析名称作用域，即使赋值藏在 `if False:` 中，也可能使名称被判定为局部变量。这是前几次 Grill Me 中反复纠正的误区。UnboundLocalError 是 NameError 的子类。

## 05｜`__name__` 与 `__main__`：避免导入时误执行

假设请求工具需要在开发时自测，却不希望其他测试文件一导入它就发送请求。

```python
# request_util.py
print("加载请求工具")

def send():
    print("发送请求")

if __name__ == "__main__":
    send()
```

```mermaid
flowchart TD
 A["request_util.py"] --> B["作为入口运行"]
 A --> C["被其他模块导入"]
 B --> D["__name__ = __main__"]
 C --> E["__name__ = request_util"]
 D --> F["执行条件块中的 send()"]
 E --> G["跳过条件块"]
```

| 操作 | 输出 |
| --- | --- |
| python `request_util.py` | 加载请求工具；发送请求 |
| import request_util | 加载请求工具（首次） |
| request_util.send() | 发送请求 |

入口判断仅控制 if 块，不能阻止模块其他顶层代码。函数内部读取的 `__name__` 也来自函数定义所在的模块，而不是调用者所在的模块。

## 06｜包与 `__init__.py`：给工具分类

模块像一本书，包像一个书架。普通包的 `__init__.py` 是初始化入口，可以是空文件；现代 Python 也支持没有它的命名空间包，本篇以普通包为主。

```text
project/              项目根目录
├── main.py
└── utils/            普通包
    ├── __init__.py
    ├── request.py
    └── log.py
```

假设 `request.py` 定义了 send()，`main.py` 只有 `import utils`。

| `__init__.py` 中的内容 | request 子模块是否加载 | 可用调用方式 |
| --- | --- | --- |
| 空文件 | 否（无其他导入） | 暂不能访问 request.send |
| from . import request | 是 | utils.request.send() |
| from .request import send | 是 | utils.send()；utils.request.send() |
| from .request import send as s | 是 | utils.s()；utils.request.send() |

```mermaid
flowchart TD
 A["main: import utils"] --> B["执行 utils/__init__.py"]
 B --> C{"是否主动导入子模块？"}
 C -->|否| D["仅初始化包"]
 C -->|是| E["加载 request.py"]
 E --> F["子模块成为 utils.request"]
 E --> G["若导入具体函数：给 utils 绑定快捷名称"]
```

快捷入口不删除原有路径，也不复制函数。例如：

```python
# utils/__init__.py
from .request import send as s

# main.py
import utils
utils.s()
utils.request.send()
print(utils.s is utils.request.send)  # True
```

如果 main 想直接使用 s()，还需写 `from utils import s`。仅仅在 `__init__.py` 中导入 s，不会将该名称自动放入 main。

## 07｜绝对导入与相对导入

绝对导入类似写完整地址；相对导入类似说“同一个部门”或“上一级部门”。项目根目录是工程组织概念，顶层包是包层级的起点，不必相同。

```text
project/                 项目根目录
└── api/                  顶层包
    ├── __init__.py
    ├── config.py
    └── utils/
        ├── __init__.py
        └── http/
            ├── __init__.py
            └── request.py ← 当前模块
```

在 `request.py` 中：

| 符号 | 完整包名 |
| --- | --- |
| . | api.utils.http（当前所属包） |
| .. | api.utils（父包） |
| ... | api（再上一级） |

```python
# api/config.py
timeout = 5

# api/utils/http/request.py
from ...config import timeout
# 等价的绝对导入：from api.config import timeout

def send():
    print(timeout)
```

绝对导入从顶层模块或包写起，不是仅从当前子目录写起。相对导入依据包层级，而不单纯是文件系统目录。

### 直接运行文件与 -m 运行模块

假设 utils/`request.py` 中写了 `from .log import write_log`，且 utils 是普通包，从项目根目录执行：

| 运行方式 | `__name__` | `__package__`（本例） | 相对导入 |
| --- | --- | --- | --- |
| `python utils/request.py` | `__main__` | None | 失败 |
| python -m utils.request | `__main__` | utils | 成功 |

第一种把文件作为独立脚本，缺少包归属信息，无法确定 . 指向谁。第二种按模块运行，保留包归属，因此可正常相对导入。这里假设正常 Python 环境且没有手动设置包信息。

## 08｜sys.path 与 sys.modules：地图和已经拿到的工具箱

假设电脑里有两份同名工具：

```text
D:/project/
├── main.py
├── utils.py           工具箱 A
└── tools/
    └── utils.py       工具箱 B
```

| 机制 | 通俗理解 | 职责 |
| --- | --- | --- |
| sys.path | 寻找工具的地图 | 普通顶层模块查找时的目录清单 |
| sys.modules | 已拿到的工具箱 | 按模块全名保存已加载模块对象 |

```mermaid
flowchart TD
 A["import utils"] --> B{"sys.modules 已有 utils？"}
 B -->|有| C["复用现有模块"]
 B -->|无| D["启动查找机制"]
 D --> E["普通文件模块：按 sys.path 顺序查找"]
 E -->|找到| F["创建模块并登记缓存，执行顶层代码"]
 E -->|找不到| G["ModuleNotFoundError"]
 F --> H["建立名称绑定"]
 C --> H
```

这是普通文件模块的简化流程；Python 还有内置模块、其他查找器以及包的 `__path__` 等机制。正常环境中 sys.path 可能包含脚本所在目录、标准库目录、第三方库目录。

```python
# project/utils.py
print("加载A")
def run():
    print("我是A")

# project/tools/utils.py
print("加载B")
def run():
    print("我是B")
```

```python
# main.py：情形一
import sys
sys.path.insert(0, "D:/project/tools")
from utils import run
run()
import utils
utils.run()
print(run is utils.run)
```

```text
加载B
我是B
我是B
True
```

```python
# main.py：情形二，独立的新进程
import sys
import utils
utils.run()
sys.path.insert(0, "D:/project/tools")
import utils
utils.run()
```

```text
加载A
我是A
我是A
```

| 先后顺序 | 结果 |
| --- | --- |
| 先把 tools 放到搜索路径首位，再首次导入 | 加载 B |
| 先加载 A，再修改搜索路径 | 正常再次导入复用 A |

以上假设首次导入前没有同名缓存，初始项目根目录优先，且无其他查找器干扰。insert(0, ...) 添加到列表开头，append(...) 添加到末尾；修改搜索路径不等于清除缓存。在真实工程中应优先规范启动方式与包结构，而不是到处手动插入路径。

## 09｜前篇补充：return 与异常的小细节

前篇已经解释了异常传播；本轮补充了一个容易忽略的执行细节：return 后面的表达式必须先正常计算，才能完成返回。

```python
def request():
    return 100 / 0

try:
    print(request())
except ZeroDivisionError:
    print("计算失败")
print("继续执行")
```

输出：

```text
计算失败
继续执行
```

return 表达式产生异常时，正常返回未发生；外层捕获后不会回到函数继续执行。正常结束且没有显式 return 的函数才返回 None。

## 10｜错题复盘与速查

| 曾经混淆的点 | 正确理解 |
| --- | --- |
| import 具体函数就只加载函数 | 首次仍加载整个所属模块 |
| 导入模块就能直接写内部函数名 | 要看当前命名空间实际绑定了什么 |
| int 可变、list 不可变 | 恰好相反 |
| append 返回 None，所以原列表变成 None | 返回值和对象修改是两回事 |
| global 会自动创建全局变量 | 只声明名称的作用域 |
| 函数在 main 调用就使用 main 的全局变量 | 全局命名空间由定义位置决定 |
| `__name__` 判断是否在模块内部调用 | 是模块名；入口模块为 `__main__` |
| 导入包就自动加载所有子模块 | 普通包只执行初始化文件；子模块按需加载 |
| `__init__.py` 暴露函数后原访问路径消失 | 快捷路径与原路径可同时存在 |
| 绝对导入可以从任意子包名开始 | 应从可搜索的顶层包/模块描述路径 |
| 修改 sys.path 后再次导入切换为同名新模块 | 正常导入优先复用缓存 |
| 重复 import 会再次打印模块顶层信息 | 正常重复导入不重新执行顶层代码 |

## 11｜面向 Jeepay 的工程实践

```text
jeepay_test/
├── main.py             调试入口
├── config/
│   ├── __init__.py
│   └── settings.py     URL、超时配置
├── utils/
│   ├── __init__.py
│   ├── request_util.py 请求封装
│   └── log_util.py     日志工具
└── tests/              后续放测试用例
```

- [ ] 独立创建上述目录，写一个 `settings.py` 配置变量及 `log_util.py` 日志函数。
- [ ] 在 `request_util.py` 中分别尝试绝对导入、相对导入，观察路径区别。
- [ ] 通过 `main.py` 调用请求工具；确保导入时不提前发送请求。
- [ ] 验证 `__init__.py` 快捷入口和原始路径是否指向同一函数。
- [ ] 在两个不同目录下创建同名练习模块，观察 sys.path 与缓存的关系。
- [ ] 进入 requests，独立发送 GET/POST 请求并断言响应。
- [ ] 前篇遗留：独立完成重试装饰器并验证成功、重试耗尽、非重试异常。

以上为后续实践任务，尚未执行验收。

> 截至 12 月 20 日：模块加载、缓存、包初始化、导入路径、名称绑定的代码阅读和复述已完成；搜索路径与缓存的优先顺序仍值得在独立实践中验证。下一步转向小型工程与 requests，而非继续孤立地背语法。

**学习规范（新版）：** 先讲透知识及解题前置条件，以通俗实例、流程图和完整代码演示；之后逐题 Grill Me，仅检验已讲过的知识，给出完整题目与执行条件；最后自主复述、纠错验收。难度来自理解与综合运用，而不是未知信息、猜测或信息过载。
