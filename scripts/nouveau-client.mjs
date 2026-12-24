// Crée le dossier d'un nouveau client à partir de ce modèle : npm run nouveau-client -- <reference>
// → dossier « Clients\<reference> » à côté du modèle (copie du modèle, dépôt git local, dépendances installées)
import { execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ref = process.argv[2]
if (!ref || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(ref)) {
  console.error('Usage : npm run nouveau-client -- <reference>   (minuscules, chiffres et tirets, ex. : client-0042)')
  process.exit(1)
}

const model = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const target = resolve(model, '..', 'Clients', ref)
if (existsSync(target)) {
  console.error(`Le dossier existe déjà : ${target}`)
  process.exit(1)
}

// tout le modèle, sauf ce qui est local ou régénéré
const skip = new Set(['node_modules', 'dist', '.git', 'references', '.claude'])
cpSync(model, target, {
  recursive: true,
  filter: (src) => {
    const rel = relative(model, src)
    return !rel || !skip.has(rel.split(sep)[0])
  },
})

// configuration d'aperçu (Claude) et dossier privé des documents du client (photo, PDF : jamais publiés)
const launch = join(model, '.claude', 'launch.json')
if (existsSync(launch)) {
  mkdirSync(join(target, '.claude'))
  cpSync(launch, join(target, '.claude', 'launch.json'))
}
mkdirSync(join(target, 'references'))

const pkgPath = join(target, 'package.json')
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
pkg.name = ref
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')

// dépôt git local, avec la même identité que le modèle
const sh = (cmd, cwd) => execSync(cmd, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
execSync('git init -q -b main', { cwd: target, stdio: 'inherit' })
for (const key of ['user.name', 'user.email']) {
  try {
    const value = sh(`git config ${key}`, model)
    if (value) execSync(`git config ${key} "${value}"`, { cwd: target })
  } catch {
    /* identité absente : git utilisera la configuration globale */
  }
}

execSync('npm install --no-audit --no-fund', { cwd: target, stdio: 'inherit' })

console.log(`
Dossier du client prêt : ${target}
Étapes suivantes (voir NOUVEAU-CLIENT.md) :
  1. copier la photo du tableau et le PDF du plan dans ${join(target, 'references')}
  2. remplacer les 4 fichiers de src/data/client/
  3. npm run build, vérifier, puis créer le dépôt GitHub « ${ref} » et lancer npm run deploy
`)
