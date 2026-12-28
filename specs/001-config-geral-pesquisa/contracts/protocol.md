# Contrato: configuração resolvida (schemaVersion 1)

```json
{
  "schemaVersion": 1,
  "studyCode": "padrao",
  "configVersion": 0,
  "gamesPerAssistant": { "Ana": 2, "Breno": 2, "Carlos": 2, "Danilo": 2, "Eva": 2 },
  "lastDeliveriesPanel": { "enabled": false, "size": 30 },
  "training": { "...": "mesmos campos de uma fase; end.seconds = 120" },
  "phases": [
    {
      "index": 1,
      "hasAssistant": true,
      "end": { "type": "time", "seconds": 90 },
      "chefSpeed": 4,
      "assistantSpeed": null,
      "perfectAssistant": false,
      "openPassage": false,
      "orders": { "intervalSeconds": 10, "maxConcurrent": 3 },
      "expiration": { "enabled": false, "seconds": 120, "penalty": 10 },
      "pointsPerPlate": 20,
      "speedBonus": false,
      "lettuce": false
    }
  ]
}
```

- `end.type`: `time` (com `seconds`) ou `score` (com `targetScore`). Só um.
- `assistantSpeed: null`: cada ajudante usa a própria velocidade. Com `perfectAssistant`, o
  padrão é 4 e a chance de dormir é 0.
- O padrão tem 10 fases como a do exemplo.
- `schemaVersion` desconhecida: o jogo avisa e não começa.

## Registro da sessão (config.json)
A configuração acima, mais `sessionId`, `gameVersion` e, em `played[]`, uma entrada por fase
jogada: fase, ajudante, valores efetivos (velocidade e chance de dormir usadas).
