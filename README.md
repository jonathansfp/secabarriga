# Treino Full Body 3x — Secar Barriga & Ganhar Massa

Guia interativo de musculação **Full Body 3x por semana** (Treino A, Treino B e Treino C), com **21 GIFs animados** demonstrando cada exercício, infográfico resumo, controle de séries e carga (`localStorage`), cronômetro de descanso integrado e calculadora de proteína e hidratação.

- **Acesse online (GitHub Pages):** https://jonathansfp.github.io/secabarriga/
- **Repositório:** https://github.com/jonathansfp/secabarriga

## Estrutura do Treino

- **Treino A — Empurrar + Quadríceps (Sugestão: Segunda-feira)**
  - Agachamento Livre ou no Smith (`4x 8-10`, descanso `90s`)
  - Supino Reto com Barra ou Halteres (`4x 8-10`, descanso `90s`)
  - Remada Curvada ou Remada Baixa (`3x 10-12`, descanso `60s`)
  - Desenvolvimento com Halteres (`3x 10-12`, descanso `60s`)
  - Cadeira Extensora (`3x 12-15`, descanso `45s`)
  - Tríceps Corda na Polia (`3x 12-15`, descanso `45s`)
  - Prancha Abdominal (`3x 40s-60s`, descanso `45s`)

- **Treino B — Puxar + Posterior de Coxa (Sugestão: Quarta-feira)**
  - Levantamento Terra Romeno / Stiff (`4x 8-10`, descanso `90s`)
  - Puxada Frontal na Polia - Pegada Aberta (`4x 8-10`, descanso `90s`)
  - Leg Press 45° (`3x 10-12`, descanso `75s`)
  - Supino Inclinado com Halteres (`3x 10-12`, descanso `60s`)
  - Mesa Flexora (`3x 12-15`, descanso `45s`)
  - Rosca Direta com Barra ou Halteres (`3x 12-15`, descanso `45s`)
  - Abdominal Infra - Elevação de Pernas (`3x 12-15`, descanso `45s`)

- **Treino C — Híbrido / Metabólico + Ombros e Braços (Sugestão: Sexta-feira)**
  - Agachamento Búlgaro ou Afundo (`3x 10 cada perna`, descanso `75s`)
  - Remada Unilateral com Halter / Serrote (`3x 10-12`, descanso `60s`)
  - Crucifixo na Máquina / Peck Deck ou Polia (`3x 12-15`, descanso `60s`)
  - Elevação Lateral com Halteres (`4x 12-15`, descanso `45s`)
  - Cadeira Abdutora (`3x 15`, descanso `45s`)
  - Bíceps Martelo + Tríceps Testa - Bi-set (`3x 12+12`, descanso `60s`)
  - Abdominal Supra no Solo ou Polia (`3x 15-20`, descanso `45s`)

- **Cardio Pós-Treino:** 20 a 30 minutos de esteira inclinada (caminhada rápida), bicicleta ou elíptico nos 3 dias.

## Uso Offline (Celular ou Notebook)

O projeto não depende de nenhum servidor, framework ou CDN externo:

1. Baixe a pasta do projeto (ou clone o repositório).
2. Abra o arquivo `index.html` diretamente no navegador do notebook ou celular.
3. Todo o progresso das séries e cargas é salvo localmente no `localStorage`.

## Regerar os GIFs Animados

Os 21 GIFs em `assets/gifs/` são gerados via Chrome headless + Canvas 2D + `ffmpeg` sem dependências npm externas:

```bash
node scripts/generate-gifs.mjs
```

Também é possível regerar exercícios específicos passando os IDs como argumentos:

```bash
node scripts/generate-gifs.mjs a1-agachamento c6-biset-martelo-testa
```
