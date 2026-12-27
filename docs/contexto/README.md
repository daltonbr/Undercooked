# Contexto do projeto Let's Cook

Esta pasta guarda o entendimento consolidado do projeto, para retomar o trabalho sem precisar reler tudo.

| Arquivo | Conteúdo |
|---|---|
| [contexto.md](contexto.md) | Visão geral, experimento, arquitetura, fluxo de cenas, dados e versões |
| [pontos-de-atencao.md](pontos-de-atencao.md) | Bugs suspeitos, inconsistências e pendências, com status de verificação |
| [dead-code.md](dead-code.md) | Candidatos a código morto, com nível de certeza e evidência |

Regras para quem editar esta pasta:

- Não colocar dados de participantes aqui. Os dados reais ficam em `Assets/Results/`, que é sensível e está parcialmente versionado no git (ver `pontos-de-atencao.md`).
- Atualizar a data e o status quando algo for confirmado ou corrigido.
- Esta pasta fica fora de `Assets/`, então a Unity não importa esses arquivos.

Última atualização: 2026-10-15.
