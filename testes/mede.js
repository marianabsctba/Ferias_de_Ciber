// Mede a abertura como primeira visita: muda cada shader para a placa não usar o que já guardou.
{
const P = WebGL2RenderingContext.prototype, R = 1e5 + Math.floor(Math.random() * 1e7), M = window.__m = { prog: [], longas: [], marcas: [] };
const ss = P.shaderSource; P.shaderSource = function (s, t) { s.__t = t; s.__f = /gl_FragColor|pc_fragColor|out highp vec4/.test(t) && !/gl_Position/.test(t); if (s.__f) t = t.replace(/void\s+main\s*\(\s*\)\s*\{/, `void main(){ if(gl_FragCoord.x<-${R}.0) discard; `); return ss.call(this, s, t); };
const at = P.attachShader; P.attachShader = function (p, s) { (p.__s ||= []).push(s); return at.call(this, p, s); };
const gp = P.getProgramParameter; P.getProgramParameter = function (p, k) { const t = performance.now(), r = gp.call(this, p, k), d = performance.now() - t; if (k === this.LINK_STATUS || d > 5) { const f = p.__s?.find((s) => s.__f)?.__t || ''; M.prog.push([Math.round(d), Math.round(t), (/SHADER_NAME (\S+)/.exec(f)?.[1] || '?') + ' ' + f.length]); } return r; };
new PerformanceObserver((l) => l.getEntries().forEach((e) => M.longas.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true });
}
