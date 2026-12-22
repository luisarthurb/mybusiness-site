import { readFileSync, writeFileSync, readdirSync, mkdirSync, cpSync, existsSync, unlinkSync } from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const pub = join(root,'public')
const [mode, input, output] = process.argv.slice(2)
const preview = mode === '--preview'
assert((preview && input && output) || (mode === '--build' && !input && !output), 'Use --build ou --preview <origem> <saída>')
const src = preview ? resolve(input) : join(root, 'noticias/aprovadas')
const dest = preview ? resolve(output) : pub
if (preview) {
  for (const p of [src,dest]) assert(p !== root && !p.startsWith(root+'/'), 'Prévia e rascunhos ficam fora do repositório')
  assert(dest !== src && !src.startsWith(dest+'/'), 'Separe a saída das pautas')
}
const read = p => readFileSync(p,'utf8')
const write = (p,s) => { mkdirSync(dirname(join(dest,p)),{recursive:true}); writeFileSync(join(dest,p),s+'\n') }
const win = {}
new Function('window',read(join(pub,'config.js')))(win)
const { origem: site, destinos } = win.CONFIG.NOTICIAS
const esc = t => String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const asJSON = d => JSON.stringify(d).replaceAll('<','\\u003c')
const datePt = t => new Date(t.slice(0,10)+'T12:00:00Z').toLocaleDateString('pt-BR',{ timeZone:'America/Maceio',day:'2-digit',month:'short',year:'numeric' })
const text = s => assert(typeof s === 'string' && s.trim() && !/[\u0000-\u001F<>]/.test(s), 'Use texto simples, sem tags nem quebras')
function fields(obj,keys) {
  for(const key of Object.keys(obj)) assert(keys.split(' ').includes(key), 'Campo não previsto no conteúdo público: '+key)
}
const url = a => site+'/noticias/'+a.slug
const link = (a,ext='') => preview ? a.slug+(ext||'.html') : '/noticias/'+a.slug+ext
const index = preview ? 'index.html' : '/noticias'
const asset = preview ? 'assets/' : '/'
const stamp = a => preview ? a.data : a.publicadoEm
const author = 'Redação My Business'
const titles = new Set()
const editions = new Set()
const items = readdirSync(src).filter(f=>f.endsWith('.json')).map(file=>{
  const a = JSON.parse(read(join(src,file)))
  fields(a,'slug tipo tema produto titulo pergunta resumo secoes fontes verificacao data aprovado publicadoEm atualizadoEm')
  assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug) && file === a.slug+'.json','Slug e arquivo devem coincidir')
  assert(['Notícia','Análise','Comparativo','Guia'].includes(a.tipo) && Object.hasOwn(destinos,a.produto),'Tipo ou produto inválido')
  assert(!titles.has(a.titulo.toLowerCase()), 'Título duplicado')
  titles.add(a.titulo.toLowerCase())
  for(const k of ['titulo','resumo','pergunta','tema']) text(a[k])
  assert(/^\d{4}-\d\d-\d\d$/.test(a.data) && new Date(a.data).toISOString().startsWith(a.data),'Data inválida')
  if(!preview) {
    const day=String(a.publicadoEm).slice(0,10)
    // Edição extra autorizada em 22/12. As demais continuam limitadas a uma por dia.
    const extra = day==='2026-12-22' && a.slug==='api-sicredi-antecipacao-recebiveis-pf-pj'
    if (!extra) {
      assert(!editions.has(day),'Já existe uma edição publicada nesse dia de Maceió')
      editions.add(day)
    }
    assert(a.aprovado === true, 'Matéria sem aprovação: '+file)
    for (const t of [a.publicadoEm, a.atualizadoEm ?? a.publicadoEm]) {
      assert(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d-03:00$/.test(t) && Date.parse(t)<=Date.now(), 'Confirme a data em Maceió')
    }
    assert((a.atualizadoEm??a.publicadoEm)>=a.publicadoEm && a.publicadoEm.slice(0,10)>=a.data,'Datas inconsistentes')
  }
  assert(Array.isArray(a.secoes) && a.secoes.length && Array.isArray(a.fontes) && a.fontes.length,'Faltam texto ou fontes')
  for (const s of a.secoes) {
    fields(s,'titulo paragrafos tabela')
    text(s.titulo)
    assert(s.paragrafos.length)
    s.paragrafos.forEach(text)
    if (s.tabela) {
      fields(s.tabela,'cabecalho linhas')
      const {cabecalho,linhas}=s.tabela
      assert(cabecalho.length===3 && linhas.length>0,'Compare três colunas')
      cabecalho.forEach(text)
      for (const l of linhas) {assert(l.length===cabecalho.length);l.forEach(text)}
    }
  }
  for (const f of a.fontes) {
    fields(f,'nome url')
    text(f.nome); text(f.url)
    const u = new URL(f.url)
    assert(u.protocol==='https:' && !u.username && !u.password && !/\s/.test(f.url),'Fonte pública HTTPS obrigatória')
  }
  const pesos={primaria:30,contexto:20,links:20,limites:15,independente:15}
  fields(a.verificacao, Object.keys(pesos).join(' '))
  for (const k of Object.keys(pesos)) {
    const v=a.verificacao[k]
    fields(v,'verificado justificativa')
    text(v.justificativa)
    assert(typeof v.verificado==='boolean' && v.justificativa.length>=14,'Explique cada critério de confiança')
  }
  const pontos=Object.fromEntries(Object.entries(pesos).map(([k,n])=>[k,a.verificacao[k].verificado?n:0]))
  const nota=Object.values(pontos).reduce((v,n)=>v+n,0)
  const confianca={nota,pontos,pesos,criterios:Object.fromEntries(Object.entries(a.verificacao).map(([k,v])=>[k,v.justificativa]))}
  if(!preview) assert(nota>=80 && pontos.primaria && pontos.links && pontos.contexto && pontos.limites,'Verificação insuficiente')
  const target=destinos[a.produto]
  const relacao = target===destinos.integracaoSicredi
    ? 'A My Business oferece o serviço de integração descrito no fim deste guia.'
    : target.nome==='Redação' ? 'Conteúdo editorial do My Business.' : target.nome==='My Business' ? 'Este texto apresenta um recurso do próprio My Business.' : 'O '+target.nome+' é um produto da mesma equipe do My Business.'
  const {slug,tipo,tema,titulo,pergunta,resumo,secoes,fontes}=a
  return {slug,tipo,tema,titulo,pergunta,resumo,secoes,fontes,autor:author,relacao,destino:target,confianca,
    ...(preview ? {status:'rascunho',data:a.data} : {url:url(a),publicadoEm:a.publicadoEm,atualizadoEm:a.atualizadoEm??a.publicadoEm})}
}).sort((a,b)=>stamp(b).localeCompare(stamp(a))||Number(b.tipo==="Notícia")-Number(a.tipo==="Notícia")||a.slug.localeCompare(b.slug))
if (preview) {
  assert(items.length,'Nenhum rascunho')
  for (const file of ['styles.css','noticias.css','noticias.js','fonts']) cpSync(join(pub,file),join(dest,'assets',file),{recursive:true})
  const path=join(dest,'assets/fonts/fonts.css')
  writeFileSync(path,read(path).replaceAll('url("/fonts/','url("./'))
}
const graphic = a => {
  const id=a.slug
  // Desenhos editoriais para cada assunto, sem texto necessário para ler a matéria.
  const art={
    integracaoSicredi: `<g transform="rotate(-7 155 136)">
      <rect x="59" y="55" width="208" height="174" rx="16" fill="#191919"/>
      <rect x="49" y="44" width="208" height="174" rx="16" fill="#fff2d9"/>
      <path fill="#191919" d="M78 108v-9l75-36 75 36v9zM81 184h144v10H81zM89 168h128v8H89z"/>
      <circle cx="153" cy="89" r="8" fill="#ff4138"/><path stroke="#191919" stroke-width="16" d="M105 116v45m32-45v45m32-45v45m32-45v45"/>
    </g><g transform="rotate(8 310 172)">
      <rect x="223" y="117" width="171" height="126" rx="15" fill="#ffb888"/>
      <rect x="214" y="108" width="171" height="126" rx="15" fill="#171615"/>
      <path stroke="#fff2d9" stroke-width="3" d="M214 137h171"/>
      <circle cx="232" cy="123" r="4" fill="#ff4138"/><circle cx="245" cy="123" r="4" fill="#ffb888"/>
      <path stroke="#fff2d9" fill="none" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" d="m265 164-22 21 22 20m69-41 22 21-22 20"/>
      <path stroke="#ff5449" stroke-width="10" stroke-linecap="round" d="m311 156-23 58"/>
    </g>`,
    MyPan: `<g transform="rotate(-9 220 142)"><path fill="#201d1c" d="M117 41h220v220l-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7z"/>
      <path fill="#fff9eb" d="M109 28h218v220l-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7-11-7-9 7z"/>
      <path stroke="#25201c" stroke-width="6" d="M135 71h63m-63 19h92m-92 20h51m80-39h37m-33 19h33m-24 20h24"/>
      <path stroke="#25201c" stroke-width="3" stroke-dasharray="6 5" d="M135 133h168"/>
      <path fill="none" stroke="#e62926" stroke-width="8" d="M138 201l46-34 31 16 57-34m-26 0h26v26"/></g>
      <g transform="rotate(12 317 173)"><circle cx="317" cy="177" r="63" fill="#1b1918"/><circle cx="317" cy="177" r="47" fill="#ffdba5"/>
      <g stroke="#1b1918" stroke-width="9" fill="none"><circle cx="302" cy="164" r="8"/><circle cx="332" cy="190" r="8"/><path d="M333 153l-32 48"/></g></g>`,
    'MyPan Clube': `<g transform="rotate(-9 220 140)"><rect x="71" y="65" width="310" height="178" rx="15" fill="#171615"/><rect x="63" y="54" width="310" height="178" rx="15" fill="#fff4da"/>
    <path stroke="#191919" stroke-width="9" d="M92 84h125m72 0h56"/>${Array.from({length:10},(_,i)=>`<circle cx="${113+i%5*52}" cy="${132+Math.floor(i/5)*52}" r="20" fill="${i<7?'#ed3530':'none'}" stroke="#ed3530" stroke-width="2"/>${i<7?`<path fill="#fff4da" transform="translate(${113+i%5*52} ${132+Math.floor(i/5)*52})" d="M0-14l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z"/>`:''}`).join('')}</g>`,
    curso: `<g transform="rotate(-6 220 140)"><rect x="73" y="54" width="310" height="196" rx="14" fill="#ffbd91"/><rect x="62" y="40" width="310" height="196" rx="14" fill="#191919"/><path stroke="#fff0d8" stroke-width="3" d="M62 84h310"/><path stroke="#ff4a43" stroke-width="12" stroke-dasharray="12 8" d="M84 63h53"/><path fill="none" stroke="#fff3df" stroke-width="13" d="M172 126l-42 34 42 31m89-65 42 34-42 31"/><path stroke="#ff433a" stroke-width="12" d="M230 111l-29 92"/></g>`,
    openrepo: `<g transform="rotate(-7 220 140)"><rect x="68" y="55" width="284" height="158" rx="16" fill="#161616"/><path fill="#fff5dc" d="M57 43h284v157H159l-55 38v-38H57z"/><path stroke="#222" stroke-width="10" d="M90 86h177M90 120h112M90 154h122"/><g fill="none" stroke="#181818" stroke-width="17"><path d="M308 172l60 71"/><circle cx="272" cy="135" r="62" fill="#ffbd91"/></g><path fill="#d61e21" d="M236 107h31v33l-19 24h-13l12-25h-11zm43 0h31v33l-19 24h-13l12-25h-11z"/></g>`
  }
  return `<svg class="art" aria-hidden="true" viewBox="0 0 440 280" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="p-${id}" width="8" height="8" patternUnits="userSpaceOnUse"><circle fill="#8b120f" opacity=".34" cx="2" cy="2" r="1"/></pattern></defs><path fill="#ff4138" d="M0 0h440v280H0z"/><path fill="url(#p-${id})" d="M0 0h440v280H0z"/>${(a.destino===destinos.integracaoSicredi ? art.integracaoSicredi : art[a.destino.nome]||art[a.destino.url.endsWith('openrepo')?'openrepo':'curso'])}</svg>`
}

const label = 'Notícias e guias'
const about = 'Análises, notícias e comparativos sobre tecnologia para pequenos negócios, da cozinha ao site.'
const external = preview ? site : ''
function page(content,a) {
  const title = (a?.titulo||label)+' · My Business'
  const desc = a?.resumo||about
  const canonical = a?url(a):site+'/noticias'
  const brand = { '@type':'Organization', name:'My Business', url:site+'/' }
  const structured = a ? {
    '@context':'https://schema.org','@type': a.tipo==='Notícia'?'NewsArticle':'Article',
    headline:a.titulo,description:desc,inLanguage:'pt-BR',mainEntityOfPage:canonical,
    publisher:brand,author:brand,articleSection:a.tema,datePublished:a.publicadoEm,dateModified:a.atualizadoEm,
    citation:a.fontes.map(f=>f.url),articleBody:a.secoes.map(s=>s.paragrafos.join(' ')).join('\n')
  } : { '@context':'https://schema.org','@type':'CollectionPage',name:title,url:canonical,publisher:brand,inLanguage:'pt-BR',
    mainEntity:{'@type':'ItemList',itemListElement:items.map((i,n)=>({'@type':'ListItem',position:n+1,url:url(i),name:i.titulo}))} }
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${preview?'Prévia · ':''}${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${preview?'<meta name="robots" content="noindex, nofollow">':`<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${a?'article':'website'}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site}/img/og.png">
<link rel="icon" href="/img/logo-arco.png">
<link rel="alternate" type="application/rss+xml" title="Notícias do My Business" href="/noticias.xml">
<script type="application/ld+json">${asJSON(structured)}</script>`}
<link rel="alternate" type="application/json" href="${preview?'':'/'}noticias.json">
${a?`<link rel="alternate" type="text/markdown" href="${link(a,'.md')}">`:''}
<link rel="stylesheet" href="${asset}fonts/fonts.css">
<link rel="stylesheet" href="${asset}styles.css">
<link rel="stylesheet" href="${asset}noticias.css">
${calculator(a)?`<script src="${asset}noticias.js" defer></script>`:''}
${preview?'':'<script defer src="/config.js"></script><script defer src="/shared.js"></script><script defer src="/newsletter.js"></script>'}
</head>
<body class="news">
<a href="#conteudo" class="skip">Pular para o conteúdo</a>
<header class="site-header"><div class="wrap header-inner">
<a href="${external}/" class="brand"><span class="wordmark">MYBUSINESS</span></a>
<nav aria-label="Principal" class="com-noticias"><a class="nav-link" href="${index}" ${a?'':'aria-current="page"'}>Notícias</a><a class="nav-link" href="${external}/cursos/skills">Minicurso</a><a class="nav-link" href="${external}/openrepo">OpenRepo</a></nav>
</div></header>
<main id="conteudo" class="wrap">
${preview?'<p class="draft">Prévia editorial · Aguardando aprovação</p>':''}
${content}
</main>
<footer class="site-footer"><div class="wrap footer-inner"><a href="${index}">My Business / Notícias</a><div class="footer-links">${a?`<a href="${link(a,'.md')}">Markdown</a>`:''}<a href="${preview?'':'/'}noticias.json">JSON</a>${preview?'':'<a href="/noticias.xml">RSS</a>'}</div></div></footer>
</body></html>`
}
function meta(a) {
  return `<p class="tag"><b>${esc(a.tema)}</b> <span>${esc(a.tipo)}</span></p>`
}
function tease(a,n) {
  return `<article class="${n===0?'lead':'news-item'}"><a href="${link(a)}">${graphic(a)}
<div>${meta(a)}<h2>${esc(a.titulo)}</h2><p class="intro">${esc(a.resumo)}</p>
<p class="read"><time datetime="${stamp(a)}">${datePt(stamp(a))}</time><span class="score-mini">Confiança ${a.confianca.nota}/100</span><span>Ler matéria <span aria-hidden="true">↗</span></span></p></div></a></article>`
}
const subscribeButton=preview?'':'<button type="button" class="nl-link" data-newsletter hidden>Receber notícias por e-mail</button>'
const front = `<div class="mast"><h1>Notícias <em>e guias</em></h1><p>IA, ferramentas e gestão<br>para pequenos negócios.</p></div>${subscribeButton}
${items.length?items.map(tease).join('\n'):'<p class="intro">A primeira edição está em preparação.</p>'}`
function table(t) {
  return `<table><thead><tr>${t.cabecalho.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>
${t.linhas.map(row=>`<tr><th scope="row">${esc(row[0])}</th>${row.slice(1).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}
</tbody></table>`
}
function calculator(a) {
  if(!a) return ''
  const cost = a.slug==='sistema-para-cozinha-ficha-tecnica-ou-kds'
  if(!cost && a.slug!=='cartao-fidelidade-digital-para-cafeterias') return ''
  const fields=cost?[['Preço anterior por kg (R$)',40],['Preço novo por kg (R$)',48],['Gramas por prato',150],['Pratos vendidos',100]]:[['Clientes com primeiro selo',60],['Clientes que voltaram',18]]
  return `<div class="calc" hidden data-calc="${cost?'custo':'retorno'}">
<h3>${cost?'Quanto muda o seu custo?':'Qual a sua taxa de retorno em 30 dias?'}</h3>
<div>${fields.map(([name,n],i)=>`<label>${name}<input type="number" step="${cost&&i<3?'0.01':'1'}" min="${cost||i?0:1}" required value="${n}"></label>`).join('')}</div>
<output aria-live="polite"></output></div>`
}
const nomes={primaria:'Fonte primária',contexto:'Data e contexto',links:'Links conferidos',limites:'Limites e transparência',independente:'Confirmação independente'}
function score(a){
  const {nota,pontos,pesos,criterios}=a.confianca
  return `<details class="trust"><summary>Confiança editorial <strong>${nota}/100</strong> · Ver critérios</summary>
  <p>A nota mede as verificações realizadas pela redação. Não representa uma probabilidade de acerto nem uma avaliação dos produtos.</p>
  <ul>${Object.keys(pesos).map(k=>`<li><b>${nomes[k]} · ${pontos[k]}/${pesos[k]}</b> ${esc(criterios[k])}</li>`).join('')}</ul></details>`
}
function article(a) {
  const related=items.filter(b=>b!==a).sort((x,y)=>Number(y.destino.nome===a.destino.nome)-Number(x.destino.nome===a.destino.nome)).slice(0,2)
  const date=stamp(a)
  return `<a class="back" href="${index}">← Todas as matérias</a>
<article class="story"><header>${meta(a)}<h1>${esc(a.titulo)}</h1>
<p class="summary">${esc(a.resumo)}</p>
<p class="byline">${author} · <time datetime="${date}">${datePt(date)}</time>${!preview&&a.atualizadoEm!==date?' · Atualizado em '+datePt(a.atualizadoEm):''}</p>
<p class="disclosure">${esc(a.relacao)}</p>${score(a)}${subscribeButton}</header>
<div class="columns"><div class="bodycopy">
${a.secoes.map((s,i)=>`<section><h2>${esc(s.titulo)}</h2>${s.paragrafos.map(p=>`<p>${esc(p)}</p>`).join('')}${s.tabela?table(s.tabela):''}${i===2?calculator(a):''}</section>`).join('\n')}
<a class="cta" href="${esc(a.destino.url)}">${esc(a.destino.texto)} <span aria-hidden="true">↗</span></a>
<section class="sources"><h2>Fontes</h2><ul>${a.fontes.map(f=>`<li><a href="${esc(f.url)}">${esc(f.nome)}</a></li>`).join('')}</ul></section></div>
<aside>${graphic(a)}${related.length?`<h2>Leia também</h2>${related.map(b=>`<a href="${link(b)}">${esc(b.titulo)} ↗</a>`).join('')}`:''}</aside></div></article>`
}
function markdown(a) {
  const row = cells=>'| '+cells.map(x=>x.replaceAll('|','\\|')).join(' | ')+' |'
  return [`# ${a.titulo}`,`${author} · ${a.tema} · ${a.tipo} · ${stamp(a)}`,preview?'Rascunho para aprovação':`Página original em ${url(a)} · Atualização em ${a.atualizadoEm}`,a.relacao,a.pergunta,a.resumo,`Confiança editorial de ${a.confianca.nota}/100. A nota mede as verificações da redação.`,Object.entries(a.confianca.criterios).map(([k,v])=>`- ${nomes[k]} (${a.confianca.pontos[k]}/${a.confianca.pesos[k]}). ${v}`).join('\n'),
    ...a.secoes.flatMap(s=>[`## ${s.titulo}`,...s.paragrafos,...(s.tabela?[[row(s.tabela.cabecalho),'| --- | --- | --- |',...s.tabela.linhas.map(row)].join('\n')]:[])]),
    `[${a.destino.texto}](${a.destino.url})`,'## Fontes',a.fontes.map(f=>`- [${f.nome}](${f.url})`).join('\n')].join('\n\n')
}
write(preview?'index.html':'noticias.html',page(front))
write('noticias.json',JSON.stringify({idioma:'pt-BR',materias:items},null,2))
for (const a of items) {
  const path=(preview?'':'noticias/')+a.slug
  const html = page(article(a),a), md=markdown(a)
  for (const s of [a.titulo,a.resumo,...a.secoes.flatMap(v=>v.paragrafos),...a.fontes.map(v=>v.url),a.destino.url]) {
    assert(html.includes(esc(s)) && md.includes(s),'Texto ausente em uma das versões de '+a.slug)
  }
  write(path+'.html',html)
  write(path+'.md',md)
}
if(!preview) {
  // Limpa somente arquivos de matéria que não fazem mais parte do índice.
  const paths=new Set(items.flatMap(a=>[a.slug+'.md',a.slug+'.html']))
  const folder=join(pub,'noticias')
  if(existsSync(folder)) for(const f of readdirSync(folder)) if(/^[a-z0-9-]+\.(md|html)$/.test(f)&&!paths.has(f)) unlinkSync(join(folder,f))
  const map=read(join(pub,'sitemap.xml')).split('\n').filter(l=>!l.includes('<loc>'+site+'/noticias')&&!l.includes('</urlset>')&&l.trim())
  map.push(`  <url><loc>${site}/noticias</loc></url>`,...items.map(a=>`  <url><loc>${url(a)}</loc><lastmod>${a.atualizadoEm}</lastmod></url>`),'</urlset>')
  write('sitemap.xml',map.join('\n'))
  write('noticias.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>My Business · Notícias</title><link>${site}/noticias</link><description>${about}</description><language>pt-BR</language>
${items.slice(0,40).map(a=>`<item><title>${esc(a.titulo)}</title><link>${url(a)}</link><guid>${url(a)}</guid><description>${esc(a.resumo)}</description><pubDate>${new Date(a.publicadoEm).toUTCString()}</pubDate></item>`).join('\n')}
</channel></rss>`)
  write('llms.txt',`# My Business\n\n> ${about}\n\n## Seções\n\n- [Notícias](${site}/noticias)\n- [Índice em JSON](${site}/noticias.json)\n- [Minicurso de skills](${site}/cursos/skills)\n- [OpenRepo](${site}/openrepo)\n\n## Artigos em Markdown\n\n${items.map(a=>`- [${a.titulo}](${url(a)}.md)`).join('\n')}`)
}
console.log(`${preview?'Prévia':'Build'} OK · Total de matérias conferidas — ${items.length}`)
