// Fails if any relative specifier in dist/**/*.{js,d.ts} does not point at an existing file.
import fs from 'node:fs'
import path from 'node:path'
const root = path.resolve(process.argv[2] || 'dist')
const bad = []
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name)
    if (e.isDirectory()) walk(p)
    else if (/\.(js|d\.ts)$/.test(e.name)) check(p)
  }
}
const re = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]*)\1/g
const check = (f) => {
  const s = fs.readFileSync(f, 'utf8')
  let m
  while ((m = re.exec(s))) {
    const spec = m[2]
    const target = path.resolve(path.dirname(f), spec)
    const ok = fs.existsSync(target) && fs.statSync(target).isFile()
    const okDts =
      f.endsWith('.d.ts') &&
      spec.endsWith('.js') &&
      (fs.existsSync(target.replace(/\.js$/, '.d.ts')) || fs.existsSync(target))
    if (!ok && !okDts) bad.push(path.relative(root, f) + ' -> ' + spec)
  }
}
walk(root)
if (bad.length) {
  console.error('Unresolvable relative ESM specifiers in ' + root + ':')
  for (const b of bad) console.error('  ' + b)
  process.exit(1)
}
console.log('ESM specifier check passed for ' + root)
