import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  base: './', // Essential for InfinityFree & Apache hosting
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'api-dev-server',
      configureServer(server) {
        // Dev middleware for local API simulation when testing with npm run dev
        server.middlewares.use((req, res, next) => {
          if (req.url === '/api/photos.php' || req.url === '/api/photos') {
            const dataPath = path.resolve(process.cwd(), 'public/data/photos.json');
            if (req.method === 'GET') {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              if (fs.existsSync(dataPath)) {
                return res.end(fs.readFileSync(dataPath, 'utf-8'));
              }
              return res.end(JSON.stringify([]));
            } else if (req.method === 'POST') {
              let body = '';
              req.on('data', chunk => body += chunk);
              req.on('end', () => {
                try {
                  const parsed = JSON.parse(body);
                  const dir = path.dirname(dataPath);
                  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
                  fs.writeFileSync(dataPath, JSON.stringify(parsed, null, 2), 'utf-8');
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ success: true }));
                } catch (e) {
                  res.statusCode = 400;
                  return res.end(JSON.stringify({ error: 'Invalid JSON' }));
                }
              });
              return;
            }
          }

          if (req.url === '/api/upload.php' || req.url === '/api/upload') {
            if (req.method === 'POST') {
              let body = '';
              req.on('data', chunk => body += chunk);
              req.on('end', () => {
                try {
                  const input = JSON.parse(body);
                  if (input && input.image) {
                    let base64Data = input.image;
                    let ext = 'jpg';
                    const matches = base64Data.match(/^data:image\/(\w+);base64,/);
                    if (matches) {
                      ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
                      base64Data = base64Data.replace(/^data:image\/\w+;base64,/, '');
                    }
                    const uploadDir = path.resolve(process.cwd(), 'public/uploads');
                    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
                    const filename = `memory_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}.${ext}`;
                    fs.writeFileSync(path.join(uploadDir, filename), Buffer.from(base64Data, 'base64'));

                    res.setHeader('Content-Type', 'application/json');
                    return res.end(JSON.stringify({ success: true, url: `uploads/${filename}` }));
                  }
                } catch (e) {
                  // Fall through
                }
                res.statusCode = 400;
                return res.end(JSON.stringify({ error: 'Upload failed' }));
              });
              return;
            }
          }

          next();
        });
      }
    }
  ],
})
