// Writes src/shared/message-values.ts from the English catalog, the source language.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { messageValuesSource, type Catalog } from '../src/shared/message-arguments'

const shared = new URL('../src/shared/', import.meta.url)
const en: Catalog = JSON.parse(readFileSync(new URL('locales/en.json', shared), 'utf8'))
writeFileSync(fileURLToPath(new URL('message-values.ts', shared)), messageValuesSource(en))
