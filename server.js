// Serves the built blog. Only used if the host starts the app with Node instead of the Dockerfile.
const http = require('http')
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const root = path.join(__dirname, '.vitepress', 'dist')
if (!fs.existsSync(path.join(root, 'index.html'))) {
  if (!fs.existsSync(path.join(__dirname, 'node_modules', 'vitepress'))) {
    execSync('npm ci --include=dev', { stdio: 'inherit', cwd: __dirname })
  }
  execSync('npm run build', { stdio: 'inherit', cwd: __dirname })
}

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
}

http.createServer((req, res) => {
  let file
  try {
    file = path.join(root, decodeURIComponent(req.url.split('?')[0]))
  } catch (e) {
    res.writeHead(400)
    return res.end()
  }
  if (file !== root && !file.startsWith(root + path.sep)) {
    res.writeHead(403)
    return res.end()
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404)
      return res.end('Not found')
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' })
    res.end(data)
  })
}).listen(process.env.PORT || 3000, '0.0.0.0')
