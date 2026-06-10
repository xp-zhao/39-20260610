import { createServer } from 'net'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { execSync } from 'child_process'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const registryPath = resolve(__dirname, '../shared/src/apps-registry.json')
const registry = JSON.parse(readFileSync(registryPath, 'utf-8'))

const allApps = [registry.mainApp, ...registry.subApps]

function checkPort(port) {
  return new Promise((resolve) => {
    const server = createServer()
    server.once('error', () => {
      server.close()
      resolve(false)
    })
    server.once('listening', () => {
      server.close()
      resolve(true)
    })
    server.listen(port, '127.0.0.1')
  })
}

function getProcessOnPort(port) {
  const isWin = process.platform === 'win32'
  try {
    let output
    if (isWin) {
      output = execSync(`netstat -ano | findstr :${port} | findstr LISTENING`, {
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      }).trim()
      if (!output) return null
      const lines = output.split('\n')
      const pid = lines[0].trim().split(/\s+/).pop()
      let processName = ''
      try {
        processName = execSync(`tasklist /FI "PID eq ${pid}" /FO CSV /NH`, {
          encoding: 'utf-8',
          stdio: ['pipe', 'pipe', 'pipe']
        }).trim().split(',')[0].replace(/"/g, '')
      } catch {}
      return { pid, name: processName || 'unknown' }
    } else {
      output = execSync(`lsof -i :${port} -t -sTCP:LISTEN`, {
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      }).trim()
      if (!output) return null
      const pid = output.split('\n')[0].trim()
      let processName = ''
      try {
        processName = execSync(`ps -p ${pid} -o comm=`, {
          encoding: 'utf-8',
          stdio: ['pipe', 'pipe', 'pipe']
        }).trim()
      } catch {}
      return { pid, name: processName || 'unknown' }
    }
  } catch {
    return null
  }
}

async function main() {
  console.log('')
  console.log('\x1b[36m%s\x1b[0m', '🔍  正在检查端口占用情况...')
  console.log('\x1b[36m%s\x1b[0m', '─'.repeat(50))
  console.log('')

  const results = []

  for (const app of allApps) {
    const available = await checkPort(app.port)
    results.push({ ...app, available })
  }

  const occupied = results.filter(r => !r.available)
  const free = results.filter(r => r.available)

  for (const app of free) {
    console.log('  \x1b[32m✔\x1b[0m  %s  端口 \x1b[33m%d\x1b[0m  可用', app.name.padEnd(14), app.port)
  }

  if (occupied.length > 0) {
    console.log('')
    for (const app of occupied) {
      const proc = getProcessOnPort(app.port)
      const procInfo = proc ? ` (PID: ${proc.pid}, ${proc.name})` : ''
      console.log('  \x1b[31m✘\x1b[0m  %s  端口 \x1b[33m%d\x1b[0m  已被占用%s', app.name.padEnd(14), app.port, procInfo)
    }

    console.log('')
    console.log('\x1b[36m%s\x1b[0m', '─'.repeat(50))
    console.log('\x1b[31m%s\x1b[0m', '❌  端口检查未通过，无法启动开发服务器')
    console.log('')
    console.log('\x1b[33m%s\x1b[0m', '💡  解决方案:')
    console.log('')
    console.log('   1. 释放被占用的端口:')
    for (const app of occupied) {
      const proc = getProcessOnPort(app.port)
      if (proc) {
        const killCmd = process.platform === 'win32'
          ? `taskkill /PID ${proc.pid} /F`
          : `kill ${proc.pid}`
        console.log('      \x1b[37m%s\x1b[0m  →  \x1b[36m%s\x1b[0m', `端口 ${app.port}`, killCmd)
      }
    }
    console.log('')
    console.log('   2. 或修改 \x1b[36mshared/src/apps-registry.json\x1b[0m 中的端口配置')
    console.log('')
    process.exit(1)
  }

  console.log('')
  console.log('\x1b[36m%s\x1b[0m', '─'.repeat(50))
  console.log('\x1b[32m%s\x1b[0m', '✅  所有端口检查通过，正在启动开发服务器...')
  console.log('')
}

main()
