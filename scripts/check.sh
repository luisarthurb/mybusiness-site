#!/usr/bin/env bash
# Barreira antes do deploy (roda local e como build da Vercel). Falhou = não publica.
cd "$(dirname "$0")/.." || exit 1
# Varre TODAS as subpastas (cursos/, vendor/...). Antes só olhava o 1º nível e deixava passar.
FILES=$(find public -type f \( -name '*.html' -o -name '*.js' -o -name '*.css' -o -name '*.md' -o -name '*.json' \) | sort)
fail=0
check() { if grep -n -i -E "$1" $FILES; then echo "BLOQUEADO: $2"; fail=1; fi; }
# Link direto de arquivo: bloqueado, EXCETO skill grátis em /downloads/gratis/ (pago nunca vai pra lá).
if grep -n -i -E 'drive\.google\.com|dropbox\.com|\.zip["'"'"']|\.pdf["'"'"']' $FILES | grep -v -E '/downloads/gratis/[a-z0-9-]+\.zip["'"'"']'; then
  echo "BLOQUEADO: link direto de arquivo no código público (só skill grátis em /downloads/gratis/ é permitida)"; fail=1
fi
extra=$(find public -name '*.zip' -not -path 'public/downloads/gratis/*')
[ -n "$extra" ] && { echo "BLOQUEADO: .zip fora de public/downloads/gratis/: $extra"; fail=1; }
check 'adrianobinhara' "material de terceiro"
check 'sb_secret_|service_role|eyJhbGci' "chave secreta/JWT do Supabase no código público (use só sb_publishable_)"
check 'sk_(live|test)_[0-9A-Za-z]{8,}|rk_(live|test)_[0-9A-Za-z]{8,}|whsec_[0-9A-Za-z]{8,}' "chave secreta do Stripe no código público (o site usa só Payment Link)"
if grep -q 'CONTACT_EMAIL: ""' public/config.js; then
  echo "BLOQUEADO: CONTACT_EMAIL vazio em public/config.js (a página de privacidade exige contato)"; fail=1
fi
# Login do curso ligado: precisa do projeto configurado e o texto das aulas fora de public/.
if grep -q 'ENABLED: true' public/config.js; then
  if grep -A4 'COURSE_AUTH' public/config.js | grep -q 'SUPABASE_URL: ""'; then
    echo "BLOQUEADO: COURSE_AUTH ligado sem SUPABASE_URL em public/config.js"; fail=1
  fi
  if grep -q 'texto: "' public/cursos/aulas.js; then
    echo "BLOQUEADO: login ligado mas o texto das aulas ainda está em public/cursos/aulas.js (conteúdo trancado vazando)"; fail=1
  fi
fi
# OpenRepo: todo repo precisa dos campos e de licença aberta (repo sem licença não é grátis).
if command -v node >/dev/null 2>&1; then
  node -e '
    const w = {}; new Function("window", require("fs").readFileSync("public/config.js", "utf8"))(w);
    const ok = /^(MIT|Apache-2\.0|BSD-[23]-Clause|[AL]?GPL-[23]\.0(-only|-or-later)?|MPL-2\.0|ISC|Unlicense|CC0-1\.0)$/;
    const bad = ((w.CONFIG.OPENREPO || {}).REPOS || []).filter(r =>
      !r.nome || !r.assunto || !r.funcao || !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(r.link || "") || !ok.test(r.licenca || ""));
    if (bad.length) { console.log("BLOQUEADO: OpenRepo com repo incompleto ou sem licença aberta: " + bad.map(r => r.nome || r.link).join(", ")); process.exit(1); }
  ' || fail=1
fi
check 'fonts\.googleapis\.com|fonts\.gstatic\.com' "Google Fonts (as fontes moram em public/fonts; a CSP bloqueia o Google)"
if grep -rn -E ' style="|<script>[^<]' public --include=*.html; then echo "BLOQUEADO: style/script inline no HTML (a CSP bloqueia)"; fail=1; fi
grep -q 'property="og:image" content="https://mybusiness.ia.br/' public/index.html || { echo "BLOQUEADO: index.html sem og:image absoluto (prévia de link no Instagram/WhatsApp)"; fail=1; }
[ -f public/img/og.png ] || { echo "BLOQUEADO: public/img/og.png não existe (gere com make_og.js a partir de og.html)"; fail=1; }
[ $fail -eq 0 ] && echo "check.sh OK" || exit 1
