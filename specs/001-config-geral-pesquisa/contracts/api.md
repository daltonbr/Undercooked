# Contrato: API

| Método e rota | Quem | Resultado |
|---|---|---|
| `POST /api/sessions` `{studyCode, gameVersion}` | jogo | `{sessionId, uploadToken, config}`; 404 se o código não existe |
| `PUT /api/sessions/{id}/files/{nome}` (Bearer token) | jogo | 204; 409 se encurtar o conteúdo |
| `GET /api/admin/studies` | pesquisador | estudos dele |
| `POST /api/admin/studies` | pesquisador | cria estudo |
| `POST /api/admin/studies/{code}/versions` | pesquisador | publica versão; 422 com a lista de erros |
| `GET /api/admin/studies/{code}/results` | pesquisador | baixa os arquivos das sessões |

- Rotas `/api/admin/*`: protegidas pelo Access; o Worker confere o token do Access e o dono.
- Rotas do jogo: CORS só para o endereço do GitHub Pages, limite de tamanho (1 MB por arquivo)
  e de taxa. O código do estudo está no link, então qualquer pessoa com o link pode criar
  sessões: elas precisam ser filtráveis na análise.
- Link do participante: `<endereço do jogo>/?estudo=<code>`.
- Sem `estudo` no link: o jogo usa o padrão embutido e envia para o estudo `padrao`; se o
  servidor falhar, joga assim mesmo e reenvia depois.
- Com `estudo` no link e servidor indisponível: avisa, permite tentar de novo e não começa.
