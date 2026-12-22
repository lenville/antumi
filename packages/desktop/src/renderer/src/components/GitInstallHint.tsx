import { useCore } from '../core-store'
import { t } from '../i18n'
import { CopyButton } from './CopyButton'

// Keep the clipboard limited to known commands, even when connected to a newer core. apt-get
// first refreshes its package lists: a fresh container has none and cannot find git.
const commands = new Map([
  ['xcode-select', ['xcode-select --install']],
  ['winget', ['winget install --id Git.Git -e']],
  ['apt-get', ['apt-get update', 'apt-get install git']],
  ['dnf', ['dnf install git']],
  ['pacman', ['pacman -S git']],
  ['apk', ['apk add git']],
  ['zypper', ['zypper install git']],
  ['yum', ['yum install git']]
])

export function GitInstallHint() {
  const installer = useCore((s) => s.environment?.checks.find((check) => check.tool === 'git')?.gitInstaller)
  const steps = installer && commands.get(installer.manager)
  if (!steps) return <span>{t('environmentText.installGitWithYourSystemPackageManager')}</span>
  const text = steps.map((step) => installer.sudo ? `sudo ${step}` : step).join(' && ')
  return <><code>{text}</code><CopyButton text={text} label={t('InstalledAgentsSettings.copyCommand')} /></>
}
