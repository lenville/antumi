// Builds and signs packages/pty-ohos/build/pty.node for HarmonyOS PC. The addon is loaded by the
// host's Node process outside the app sandbox: libc++ must be linked statically (libc++_shared.so
// is not on its search path) and the ELF must carry a binary signature, or the device refuses to
// map it. Run `pnpm --filter @antumi/pty-ohos build`.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const pkg = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const build = path.join(pkg, 'build')
const output = path.join(build, 'pty.node')

function fail(message) {
  throw new Error(`[build-pty-ohos] ${message}`)
}

function nativeSdk() {
  if (process.env.OHOS_SDK_NATIVE) return process.env.OHOS_SDK_NATIVE
  const candidates = []
  if (process.env.DEVECO_SDK_HOME) {
    candidates.push(path.join(process.env.DEVECO_SDK_HOME, 'default/openharmony/native'))
    candidates.push(path.join(process.env.DEVECO_SDK_HOME, 'openharmony/native'))
  }
  if (process.platform === 'darwin') candidates.push('/Applications/DevEco-Studio.app/Contents/sdk/default/openharmony/native')
  for (const candidate of candidates) {
    if (existsSync(path.join(candidate, 'build/cmake/ohos.toolchain.cmake'))) return candidate
  }
  fail('set OHOS_SDK_NATIVE or DEVECO_SDK_HOME to an OHOS SDK with the native toolchain')
}

function nodeInclude() {
  if (process.env.NODE_INCLUDE) return process.env.NODE_INCLUDE
  const candidates = [
    path.resolve(path.dirname(process.execPath), '../include/node'),
    '/Applications/DevEco-Studio.app/Contents/tools/node/include/node'
  ]
  const cellar = path.join(homedir(), '.harmonybrew', 'Cellar', 'node')
  try {
    for (const version of readdirSync(cellar).sort().reverse()) candidates.push(path.join(cellar, version, 'include/node'))
  } catch {
    // No harmonybrew install here; the other candidates still apply.
  }
  for (const candidate of candidates) {
    if (existsSync(path.join(candidate, 'node_api.h'))) return candidate
  }
  fail('set NODE_INCLUDE to a directory holding node_api.h')
}

function java() {
  const candidates = []
  if (process.env.JAVA_HOME) candidates.push(path.join(process.env.JAVA_HOME, 'bin/java'))
  if (process.platform === 'darwin') candidates.push('/Applications/DevEco-Studio.app/Contents/jbr/Contents/Home/bin/java')
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate
  }
  if (spawnSync('java', ['-version'], { stdio: 'ignore' }).error === undefined) return 'java'
  fail('set JAVA_HOME to a JDK, or install binary-sign-tool on PATH')
}

function signer(sdk) {
  // HarmonyOS PC's DevBox ships the tool as a command; DevEco Studio's SDK ships the jar.
  if (spawnSync('binary-sign-tool', ['help'], { stdio: 'ignore' }).error === undefined) {
    return { command: 'binary-sign-tool', prefix: [] }
  }
  const jar = path.resolve(sdk, '../toolchains/lib/binary-sign-tool.jar')
  if (existsSync(jar)) return { command: java(), prefix: ['-jar', jar] }
  fail(`no binary-sign-tool: install DevBox's command or find ${jar}`)
}

const sdk = nativeSdk()
const cmake = existsSync(path.join(sdk, 'build-tools/cmake/bin/cmake'))
  ? path.join(sdk, 'build-tools/cmake/bin/cmake')
  : 'cmake'
const ninja = path.join(sdk, 'build-tools/cmake/bin/ninja')
const configure = [
  '-S', pkg,
  '-B', build,
  `-DCMAKE_TOOLCHAIN_FILE=${path.join(sdk, 'build/cmake/ohos.toolchain.cmake')}`,
  '-DOHOS_ARCH=arm64-v8a',
  '-DCMAKE_BUILD_TYPE=Release',
  `-DNODE_INCLUDE=${nodeInclude()}`
]
if (existsSync(ninja)) configure.push('-G', 'Ninja', `-DCMAKE_MAKE_PROGRAM=${ninja}`)

execFileSync(cmake, configure, { stdio: 'inherit' })
execFileSync(cmake, ['--build', build], { stdio: 'inherit' })
if (!existsSync(output)) fail(`cmake did not produce ${output}`)

const tool = signer(sdk)
const signed = `${output}.signed`
rmSync(signed, { force: true })
execFileSync(tool.command, [...tool.prefix, 'sign', '-inFile', output, '-outFile', signed, '-selfSign', '1'], { stdio: 'inherit' })
if (!existsSync(signed)) fail('binary-sign-tool did not write a signed binding')
renameSync(signed, output)
console.log(`[build-pty-ohos] built and signed ${path.relative(pkg, output)}`)
