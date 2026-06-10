#!/usr/bin/env node
/**
 * 启动前的端口预检：在 npm run dev 之前调用，确保 PORTS 中所有端口都可用。
 * 任意端口被占用，则立即失败并打印明确提示，避免 Vite 静默切换端口
 * 引发主子应用联调失效。
 *
 * 注意：Vite 默认监听 localhost，而 Node 在不同系统上对 localhost 的解析
 * 可能映射到 IPv4 (127.0.0.1) 或 IPv6 (::1)；其它进程也可能只在某一
 * 地址族上占用端口。因此预检必须分别在 IPv4 / IPv6 两个 loopback 地址上
 * 都做绑定测试，覆盖实际使用的 localhost 地址族，避免漏报。
 */
import net from 'node:net'
import { PORTS } from '../shared/ports'

type CheckResult =
  | { ok: true }
  | { ok: false; code?: string; message?: string }

type Conflict = { name: string; port: number; host: string; code?: string }

const tryListen = (
  port: number,
  host: string,
): Promise<CheckResult> =>
  new Promise(resolve => {
    const server = net.createServer()
    server.unref()
    server.once('error', (err: NodeJS.ErrnoException) => {
      resolve({ ok: false, code: err.code, message: err.message })
    })
    server.once('listening', () => {
      server.close(() => resolve({ ok: true }))
    })
    try {
      // exclusive=true 避免与已有 SO_REUSEADDR 监听共存而误判可用
      server.listen({ port, host, exclusive: true })
    } catch (err) {
      const e = err as NodeJS.ErrnoException
      resolve({ ok: false, code: e.code, message: e.message })
    }
  })

/** 探测 IPv6 loopback 是否可用：用端口 0 试绑一次 ::1 */
const detectIPv6Available = async (): Promise<boolean> => {
  const result = await tryListen(0, '::1')
  return result.ok
}

const main = async () => {
  const ipv6Available = await detectIPv6Available()
  const hosts = ipv6Available ? ['127.0.0.1', '::1'] : ['127.0.0.1']

  if (!ipv6Available) {
    console.log('[dev-preflight] 当前环境 IPv6 (::1) 不可用，仅检查 IPv4 (127.0.0.1)')
  }

  const entries = Object.entries(PORTS) as [string, number][]
  const conflicts: Conflict[] = []

  for (const [name, port] of entries) {
    for (const host of hosts) {
      const result = await tryListen(port, host)
      if (result.ok) continue
      conflicts.push({ name, port, host, code: result.code })
    }
  }

  if (conflicts.length > 0) {
    console.error('\n[dev-preflight] 端口冲突，启动已中止：')
    for (const { name, port, host, code } of conflicts) {
      const suffix = code && code !== 'EADDRINUSE' ? ` (${code})` : ''
      console.error(`  - ${name} 需要 ${port} 端口，但在 ${host} 上已被占用${suffix}`)
    }
    console.error(
      '\n请释放上述端口或修改 shared/ports.ts 后再重新执行 npm run dev。\n',
    )
    process.exit(1)
  }

  const summary = entries.map(([name, port]) => `${name}:${port}`).join(', ')
  const scope = ipv6Available ? 'IPv4+IPv6' : 'IPv4'
  console.log(`[dev-preflight] 所有端口可用 (${scope})：${summary}`)
}

main().catch(err => {
  console.error('[dev-preflight] 预检失败：', err)
  process.exit(1)
})
