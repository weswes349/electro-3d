// Publie le site sur GitHub Pages (branche gh-pages) : npm run deploy
import { execSync } from 'node:child_process'
import { copyFileSync, writeFileSync } from 'node:fs'
import ghpages from 'gh-pages'

const REPO = 'electro-3d'

execSync('npm run build', {
  stdio: 'inherit',
  env: { ...process.env, BASE_PATH: `/${REPO}/` },
})

// application monopage : les URL profondes (QR code) retombent sur l'application
copyFileSync('dist/index.html', 'dist/404.html')
writeFileSync('dist/.nojekyll', '')

await ghpages.publish('dist', {
  branch: 'gh-pages',
  dotfiles: true,
  message: 'Déploiement du site',
})
console.log(`\nPublié : https://weswes349.github.io/${REPO}/ (mise à jour en 1 à 2 minutes)`)
