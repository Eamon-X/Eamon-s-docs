---
title: 并发编程
order: 10
---

# 并发编程

## 先理解 GIL

CPython 有 **全局解释器锁（GIL）**：同一时刻只有一个线程能执行 Python 字节码。

| 任务类型 | 瓶颈 | 有效方案 |
| --- | --- | --- |
| **I/O 密集**（网络、文件、数据库） | 等待 | 多线程 / asyncio |
| **CPU 密集**（计算、图像处理） | 算力 | 多进程 |

> 多线程在 I/O 等待时会释放 GIL，所以并发有效；纯计算时多线程反而因为争抢 GIL 变慢。

## 多线程 threading

```python
import threading
import time

def download(url, results):
    time.sleep(1)                  # 模拟网络请求
    results.append(f"{url} done")

results = []
threads = [
    threading.Thread(target=download, args=(f"url{i}", results))
    for i in range(5)
]

for t in threads:
    t.start()

for t in threads:
    t.join()                       # 等所有线程结束

print(results)                     # 5 条结果
```

### 线程池（推荐）

```python
from concurrent.futures import ThreadPoolExecutor

def fetch(i):
    time.sleep(0.5)
    return i * 2

with ThreadPoolExecutor(max_workers=10) as pool:
    results = list(pool.map(fetch, range(100)))
    # 或逐个拿结果
    futures = [pool.submit(fetch, i) for i in range(10)]
    for f in futures:
        print(f.result())          # 会阻塞到有结果
```

## 多进程 multiprocessing

绕开 GIL，真并行：

```python
from concurrent.futures import ProcessPoolExecutor

def cpu_task(n):
    return sum(i * i for i in range(n))

if __name__ == "__main__":        # Windows 下必须有这个保护
    with ProcessPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(cpu_task, [10**6] * 4))
```

> 多进程的代价：进程创建开销大、数据要序列化（pickle）传输、共享状态麻烦。适合"重计算、数据量适中"的场景。

## 异步 asyncio

单线程内用事件循环调度协程，适合**大量并发的 I/O**（爬虫、API 聚合）：

```python
import asyncio

async def fetch(name, sec):
    print(f"开始 {name}")
    await asyncio.sleep(sec)          # await 让出控制权，不阻塞其他任务
    print(f"结束 {name}")
    return name

async def main():
    # 并发执行，总耗时 ≈ 最慢的那个（1.5s），而不是 1+1.5+2
    results = await asyncio.gather(
        fetch("A", 1),
        fetch("B", 1.5),
        fetch("C", 2),
    )
    print(results)                    # => ['A', 'B', 'C']

asyncio.run(main())                   # 程序入口用 asyncio.run
```

### 任务与超时

```python
async def main():
    task = asyncio.create_task(fetch("A", 5))   # 后台跑
    await asyncio.sleep(1)
    task.cancel()                               # 取消

    try:
        await asyncio.wait_for(fetch("B", 10), timeout=2)
    except asyncio.TimeoutError:
        print("超时")
```

### 常见错误

```python
# ❌ 协程函数忘了 await，什么都没发生
fetch("A", 1)             # RuntimeWarning: coroutine was never awaited

# ✅
await fetch("A", 1)

# ❌ 在协程里调用阻塞函数，会卡住整个事件循环
async def bad():
    time.sleep(1)         # 阻塞！

# ✅ 用异步版本，或丢到线程里
async def good():
    await asyncio.sleep(1)

async def good2():
    await asyncio.to_thread(blocking_io)   # 3.9+
```

## 线程安全

多个线程同时改同一个变量会有竞态：

```python
import threading

counter = 0
lock = threading.Lock()

def increase():
    global counter
    for _ in range(100_000):
        with lock:            # 加锁保护
            counter += 1

ts = [threading.Thread(target=increase) for _ in range(4)]
for t in ts: t.start()
for t in ts: t.join()

print(counter)      # 加锁后一定是 400000，不加锁通常会少
```

其他同步原语：

| 工具 | 用途 |
| --- | --- |
| `Lock` | 互斥访问共享资源 |
| `RLock` | 可重入锁，同一线程可重复获取 |
| `Event` | 线程间通知 |
| `Queue` | 线程安全队列，生产者-消费者 |
| `Semaphore` | 限制同时访问的线程数 |

```python
from queue import Queue

q = Queue()
q.put(1)
item = q.get()      # 队列空时阻塞
q.task_done()
q.join()            # 等所有任务处理完
```

## 怎么选

| 场景 | 方案 |
| --- | --- |
| 少量 I/O 并发、代码简单 | `ThreadPoolExecutor` |
| 海量 I/O 并发（上千连接） | `asyncio` |
| CPU 密集计算 | `ProcessPoolExecutor` |
| 定时/后台小任务 | `threading.Timer`、APScheduler |
| 分布式任务 | Celery、RQ（需要消息队列） |

> 经验法则：**先写同步代码，确认性能瓶颈后再上并发**。并发会显著增加调试难度。
