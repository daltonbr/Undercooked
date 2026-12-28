# Implementation Plan: Tela estável e protocolo configurável

**Branch**: `001-config-geral-pesquisa` | **Date**: 2026-12-27 | **Spec**: [spec.md](./spec.md)

## Summary

Fixar a imagem em 16:9 e tornar o emojigrid independente da resolução; fazer o jogo ler uma
configuração resolvida; guardar configurações e resultados em um Worker com D1; dar aos
pesquisadores uma página de formulário. Depois, painel de entregas e alface.

## Technical Context

**Language/Version**: C# (Unity 6000.6.6f1); TypeScript no servidor; HTML e JS na página
**Primary Dependencies**: Unity Input System e Test Framework; Cloudflare Workers, D1, Access
**Storage**: D1; no jogo, `persistentDataPath` (IndexedDB) como fila de envio
**Testing**: Unity EditMode (validação, grid, expiração); Vitest para o Worker; quickstart manual
**Target Platform**: navegador de computador (WebGL); Editor para desenvolvimento
**Project Type**: jogo web + API + página de administração
**Performance Goals**: configuração carregada em até 3 s em rede normal
**Constraints**: sem perda de dados com rede instável; plano grátis; sem nome real
**Scale/Scope**: dezenas de pesquisadores, centenas de sessões por estudo

## Constitution Check

| Princípio | Situação |
|---|---|
| I. Mudança explícita | OK: mudanças declaradas na especificação |
| II. Reprodutível | OK: versões imutáveis e config.json por sessão |
| III. Dados | OK com ressalva: no fim por pontuação, `timestamp Start/End` passam a contar segundos decorridos (declarado) |
| IV. Falha visível | OK: validação no servidor e no jogo |
| V. Simplicidade | OK: um Worker, um banco, sem MODs |
| VI. Robustez | OK: envio idempotente, fila e download de reserva |

Conferido de novo após o desenho: sem violações.

## Project Structure

```text
LetCook/
  Assets/Scripts/Protocol/     # configuração, validação, sessão, envio (novo)
  Assets/Resources/protocol-default.json
  Assets/WebGLTemplates/LetsCook/   # canvas 16:9 (novo)
  Assets/Tests/EditMode/
  server/src/                  # Worker (novo)
  server/public/               # página dos pesquisadores (novo)
  server/migrations/  server/test/
```

**Structure Decision**: servidor no mesmo repositório do jogo, para o contrato mudar junto.

## Entregas, em ordem

| # | Entrega | Depende de |
|---|---|---|
| 1 | 16:9 e emojigrid | nada |
| 2 | Jogo lê a configuração (arquivo embutido): fases, tempo, velocidades, pedidos, expiração, pontos, fim | nada |
| 3 | API, D1, envio de resultados e registro | 2; conta Cloudflare |
| 4 | Página dos pesquisadores com Access | 3 |
| 5 | Fase sem ajudante, ajudante perfeito, passagem aberta | 2 |
| 6 | Painel de entregas | 2 |
| 7 | Alface | 2; arte |

Até 31/12 eu miraria 1 e 2. O restante depois, salvo se sobrar tempo.

## Decisões declaradas no plano

- A posição da fase define as exceções; o participante continua escolhendo o ajudante.
- Fase sem ajudante pula a seleção e não consome jogo de ninguém.
- O treino não conta no total de fases.
- Recarregar a página inicia uma sessão nova, como hoje.

## Pendências fora do código

- Resolvido: o CEP aprovou o termo já prevendo os dados em servidor (informado pelo responsável).
- Resolvido: conta Cloudflare pessoal do responsável. Prever exportação completa dos dados e
  poder mudar de conta.
- Modelo 3D, ícone e caixa da alface.

## Complexity Tracking

Sem violações.
