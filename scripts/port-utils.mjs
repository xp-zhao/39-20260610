import net from 'net'
import fs from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const projectRoot = resolve(__dirname, '..')

export function checkPort(port, host = '127.0.0.1') {
  return new Promise((resolve, reject) => {
    const server = net.createServer()

    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(false)
      } else {
        reject(err)
      }
    })

    server.once('listening', () => {
      server.close()
      resolve(true)
    })

    server.listen(port, host)
  })
}

export async function findAvailablePort(startPort, host = '127.0.0.1', maxAttempts = 100) {
  let port = startPort
  for (let i = 0; i < maxAttempts; i++) {
    const isAvailable = await checkPort(port, host)
    if (isAvailable) {
      return port
    }
    port++
  }
  throw new Error(`Could not find an available port after ${maxAttempts} attempts starting from ${startPort}`)
}

export function loadBasePorts() {
  const portsPath = resolve(projectRoot, 'config/ports.json')
  const portsJson = fs.readFileSync(portsPath, 'utf-8')
  return JSON.parse(portsJson)
}

export async function resolveAppPorts() {
  const basePorts = loadBasePorts()
  const resolvedPorts = {}

  for (const [appName, basePort] of Object.entries(basePorts)) {
    const availablePort = await findAvailablePort(basePort)
    resolvedPorts[appName] = availablePort
    if (availablePort !== basePort) {
      console.log(`[port-utils] ${appName}: port ${basePort} is occupied, using ${availablePort} instead`)
    } else {
      console.log(`[port-utils] ${appName}: using port ${availablePort}`)
    }
  }

  return resolvedPorts
}

export function saveRuntimePorts(ports) {
  const runtimeDir = resolve(projectRoot, '.runtime')
  if (!fs.existsSync(runtimeDir)) {
    fs.mkdirSync(runtimeDir, { recursive: true })
  }

  const runtimePortsPath = resolve(runtimeDir, 'ports.json')
  fs.writeFileSync(runtimePortsPath, JSON.stringify(ports, null, 2))
  console.log(`[port-utils] Runtime ports saved to ${runtimePortsPath}`)
  return runtimePortsPath
}

export function loadRuntimePorts() {
  const runtimePortsPath = resolve(projectRoot, '.runtime/ports.json')
  if (!fs.existsSync(runtimePortsPath)) {
    return null
  }
  const portsJson = fs.readFileSync(runtimePortsPath, 'utf-8')
  return JSON.parse(portsJson)
}

export function getAppEntry(appName, ports, host = 'localhost') {
  const port = ports[appName]
  if (!port) {
    throw new Error(`Port not found for app: ${appName}`)
  }
  return `http://${host}:${port}/`
}

export async function initRuntimePorts() {
  const ports = await resolveAppPorts()
  saveRuntimePorts(ports)
  return ports
}

export default {
  checkPort,
  findAvailablePort,
  loadBasePorts,
  resolveAppPorts,
  saveRuntimePorts,
  loadRuntimePorts,
  getAppEntry,
  initRuntimePorts,
}
