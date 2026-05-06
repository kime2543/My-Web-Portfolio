import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const frontendRoot = path.resolve(scriptDir, '..')
const repoRoot = path.resolve(frontendRoot, '..')
const standaloneDir = path.join(frontendRoot, '.next', 'standalone')
const standaloneSourceDir = fs.existsSync(path.join(standaloneDir, 'frontend'))
  ? path.join(standaloneDir, 'frontend')
  : standaloneDir
const staticDir = path.join(frontendRoot, '.next', 'static')
const publicDir = path.join(frontendRoot, 'public')
const frontendDistDir = path.join(frontendRoot, 'dist')
const backendDistDir = path.join(repoRoot, 'backend', 'dist')

function copyDirectory(sourceDir, targetDir) {
  fs.rmSync(targetDir, { recursive: true, force: true })
  fs.cpSync(sourceDir, targetDir, { recursive: true })
}

if (!fs.existsSync(standaloneDir)) {
  throw new Error(`Standalone build not found at ${standaloneDir}. Run "npm run build" first.`)
}

copyDirectory(standaloneSourceDir, frontendDistDir)

const nextStaticDir = path.join(frontendDistDir, '.next', 'static')
fs.mkdirSync(path.dirname(nextStaticDir), { recursive: true })
if (fs.existsSync(staticDir)) {
  fs.cpSync(staticDir, nextStaticDir, { recursive: true })
}

const publicTargetDir = path.join(frontendDistDir, 'public')
if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, publicTargetDir, { recursive: true })
}

copyDirectory(frontendDistDir, backendDistDir)

console.log(`Copied standalone build to ${frontendDistDir} and ${backendDistDir}`)