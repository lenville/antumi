import { useState } from 'react'
import Markdown, { type Components } from 'react-markdown'
import nativeZh from '../../../../../../docs/branding/pets/creating-your-pet.md?raw'
import nativeEn from '../../../../../../docs/branding/pets/creating-your-pet.en.md?raw'
import codexZh from '../../../../../../docs/branding/pets/codex-pet-guide.md?raw'
import codexEn from '../../../../../../docs/branding/pets/codex-pet-guide.en.md?raw'
import { contentText, t, useLocale } from '../i18n'
import { remarkPlugins } from '../markdown-syntax'
import { CopyButton } from './CopyButton'
import { ChevronRightIcon } from './icons'

const components: Components = {
  a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noreferrer" />
}

export function PetCreationGuide() {
  useLocale((s) => s.language)
  const [guideTab, setGuideTab] = useState<'native' | 'codex'>('native')
  const guide = guideTab === 'codex'
    ? contentText({ zh: codexZh, en: codexEn })
    : contentText({ zh: nativeZh, en: nativeEn })

  return (
    <details className="pet-creation-guide">
      <summary>
        <span className="pet-creation-heading">
          <span className="pet-creation-title">{t('Pet.createYourOwn')}</span>
          <span className="pet-creation-description">{t('Pet.creationDescription')}</span>
        </span>
        <ChevronRightIcon />
      </summary>
      <div className="pet-creation-content">
        <div className="pet-creation-toolbar">
          <div className="pet-filter-chips" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={guideTab === 'native'}
              className={`pet-chip${guideTab === 'native' ? ' active' : ''}`}
              onClick={() => setGuideTab('native')}
            >
              {t('Pet.guideTabNative')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={guideTab === 'codex'}
              className={`pet-chip${guideTab === 'codex' ? ' active' : ''}`}
              onClick={() => setGuideTab('codex')}
            >
              {t('Pet.guideTabCodex')}
            </button>
          </div>
          <div className="pet-creation-actions">
            <CopyButton text={guide} label={t('Pet.copyCreationGuide')}>{t('Pet.copyCreationGuide')}</CopyButton>
          </div>
        </div>
        <div className="chat-markdown pet-creation-body">
          <Markdown remarkPlugins={remarkPlugins} components={components}>{guide.replace(/^# .+\n+/, '')}</Markdown>
        </div>
      </div>
    </details>
  )
}
