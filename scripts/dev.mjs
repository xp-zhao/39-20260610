import { spawn } from 'child_process'
import { initRuntimePorts, loadRuntimePorts } from './port-utils.mjs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const projectRoot = resolve(__dirname, '..')

const apps = [
  { name: 'main-app', workspace: 'main-app' },
  { name: 'sub-app-1', workspace: 'sub-app-1' },
  { name: 'sub-app-2', workspace: 'sub-app-2' },
  { name: 'sub-app-3', workspace: 'sub-app-3' },
]

function colorize(text, color) {
  const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    gray: '\x1b[90m',
  }
  return colors[color] + text + colors.reset
}

const appColors = ['cyan', 'green', 'yellow', 'magenta', 'blue']

function runApp(app, index) {
  const color = appColors[index % appColors.length]
  const prefix = colorize(`[${app.name}]`, color)

  const child = spawn('npm', ['run', 'dev', '--workspace', app.workspace], {
    cwd: projectRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true,
    env: {
      ...process.env,
      FORCE_COLOR: '1',
    },
  })

  child.stdout.on('data', (data) => {
    const lines = data.toString().split('\n')
    lines.forEach((line) => {
      if (line.trim()) {
        console.log(`${prefix} ${line}`)
      }
    })
  })

  child.stderr.on('data', (data) => {
    const lines = data.toString().split('\n')
    lines.forEach((line) => {
      if (line.trim()) {
        console.log(`${prefix} ${colorize(line, 'red')}`)
      }
    })
  })

  child.on('error', (err) => {
    console.error(`${prefix} ${colorize('Error:', 'red')}`, err)
  })

  child.on('close', (code) => {
    console.log(`${prefix} ${colorize(`exited with code ${code}`, code === 0 ? 'green' : 'red')}`)
  })

  return child
}

async function main() {
  console.log(colorize('🚀 Starting development servers...\n', 'bright'))

  console.log(colorize('📋 Resolving available ports...', 'blue'))
  await initRuntimePorts()
  const ports = loadRuntimePorts()

  console.log()
  console.log(colorize('📝 Port assignments:', 'blue'))
  for (const app of apps) {
    const port = ports[app.name]
    console.log(`  ${colorize(app.name, 'cyan')}: http://localhost:${port}`)
  }
  console.log()

  console.log(colorize('▶️  Starting apps...\n', 'blue'))

  const children = apps.map((app, index) => runApp(app, index))

  process.on('SIGINT', () => {
    console.log('\n' + colorize('🛑 Shutting down all servers...', 'yellow'))
    children.forEach((child) => {
      child.kill('SIGINT')
    })
    process.exit(0)
  })

  process.on('SIGTERM', () => {
    console.log('\n' + colorize('🛑 Shutting down all servers...', 'yellow'))
    children.forEach((child) => {
      child.kill('SIGTERM')
    })
    process.exit(0)
  })
}

main().catch((err) => {
  console.error(colorize('❌ Failed to start dev servers:', 'red'), err)
  process.exit(1)
})
