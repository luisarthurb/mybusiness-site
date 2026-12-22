# Notícias aprovadas

Esta pasta aceita apenas arquivos JSON com a versão final de cada matéria autorizada pelo responsável pelo site. O nome do arquivo deve ser o slug seguido de .json. A data e a hora de publicação precisam ser confirmadas no fechamento. Rascunhos e históricos de edição ficam fora do repositório, que é público.

O comando `node scripts/noticias.mjs --build` gera as páginas, o índice, o feed e as versões para agentes a partir dos arquivos aprovados. Em seguida, rode `bash scripts/check.sh`. A geração é local. O envio para a branch principal publica o site e depende de autorização específica.

Para revisar antes de aprovar, use `node scripts/noticias.mjs --preview PASTA_DOS_RASCUNHOS PASTA_DE_SAIDA` com duas pastas fora do repositório. Abra index.html na pasta de saída. A prévia tem noindex e não altera public.
