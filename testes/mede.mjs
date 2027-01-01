// Gera mede.html (fora do git) a partir do index, com o medidor na frente. Uso: node testes/mede.mjs
import fs from 'node:fs'; const raiz = new URL('../', import.meta.url); let h = fs.readFileSync(new URL('index.html', raiz), 'utf8');
h = h.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '<script src="testes/mede.js"></script>'); fs.writeFileSync(new URL('mede.html', raiz), h);
