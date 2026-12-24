// Publie le site sur GitHub Pages (branche gh-pages) : npm run deploy
// Le compte et le nom du dépôt sont lus dans la remote « origin » : le même script sert pour chaque client.
import { execFileSync, execSync } from 'node:child_process'
import { copyFileSync, existsSync, writeFileSync } from 'node:fs'
import ghpages from 'gh-pages'

const remote = execSync('git remote get-url origin', { encoding: 'utf8' }).trim()
const match = remote.match(/github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/)
if (!match) {
  console.error(`Remote « origin » non reconnue (${remote}). Créer d'abord le dépôt GitHub du client.`)
  process.exit(1)
}
const [, owner, repo] = match
const isUserSite = repo.toLowerCase() === `${owner.toLowerCase()}.github.io`
const basePath = isUserSite ? '/' : `/${repo}/`
const siteUrl = `https://${owner.toLowerCase()}.github.io${basePath}`

execSync('npm run build', { stdio: 'inherit', env: { ...process.env, BASE_PATH: basePath } })

// application monopage : les adresses profondes retombent sur l'application
copyFileSync('dist/index.html', 'dist/404.html')
writeFileSync('dist/.nojekyll', '')

await ghpages.publish('dist', { branch: 'gh-pages', dotfiles: true, message: 'Déploiement du site' })

// active GitHub Pages sur la branche gh-pages si ce n'est pas déjà fait
const gh = [process.env.GH_PATH, 'C:\\Program Files\\GitHub CLI\\gh.exe'].find((p) => p && existsSync(p)) ?? 'gh'
try {
  execFileSync(gh, ['api', `repos/${owner}/${repo}/pages`], { stdio: 'ignore' })
} catch {
  try {
    execFileSync(
      gh,
      ['api', '-X', 'POST', `repos/${owner}/${repo}/pages`, '-f', 'source[branch]=gh-pages', '-f', 'source[path]=/'],
      { stdio: 'ignore' },
    )
    console.log('GitHub Pages activé sur la branche gh-pages.')
  } catch {
    console.log('À vérifier dans GitHub : Settings → Pages → source « gh-pages ».')
  }
}

console.log(`\nPublié : ${siteUrl}  (en ligne d'ici 1 à 2 minutes)`)
console.log(`Adresse à mettre dans le QR code : ${siteUrl}`)
