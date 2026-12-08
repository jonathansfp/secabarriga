# Treino Full Body 3x — Secar Barriga & Ganhar Massa

Guia interativo de musculação **Full Body 3x por semana** (Treino A, Treino B e Treino C) em **tema claro (padrão) com alternador para modo escuro**, dois modos integrados — **Academia** e **Calistenia (Em Casa)** — somando **42 GIFs animados** demonstrando cada exercício, **contador de tempo individual por exercício com alerta sonoro ao finalizar**, cronômetro de descanso, controle de séries e carga (`localStorage`), infográfico resumo e calculadora de proteína e hidratação.

- **Acesse online (GitHub Pages):** https://jonathansfp.github.io/secabarriga/
- **Repositório:** https://github.com/jonathansfp/secabarriga

## Modo 1: Academia (21 exercícios)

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

## Modo 2: Calistenia em Casa (21 exercícios)

Espelha exatamente os mesmos grupos musculares da Academia usando peso corporal e itens simples de casa (cadeira/sofá, parede, mesa firme, meias no piso liso, garrafas d'água e mochila carregada):

- **Casa A — Empurrar + Quadríceps:** Agachamento Livre (`4x 15-20`), Flexão de Braço (`4x 10-15`), Superman Puxada Dorsal (`3x 12-15`), Flexão Pike (`3x 8-12`), Cadeira Chinesa / Wall Sit (`3x 45-60s`), Mergulho na Cadeira (`3x 12-15`), Prancha Toque no Ombro (`3x 16-20`).
- **Casa B — Puxar + Posterior de Coxa:** Elevação Pélvica / Ponte (`4x 15-20`), Remada Invertida na Mesa (`4x 8-12`), Afundo Alternado (`3x 12/perna`), Flexão Declinada (`3x 10-12`), Posterior Deslizante com Meia (`3x 10-15`), Rosca Bíceps com Mochila (`3x 12-15`), Abdominal Infra no Solo (`3x 12-15`).
- **Casa C — Híbrido / Metabólico + Ombros e Braços:** Búlgaro na Cadeira (`3x 10-12/perna`), Remada Serrote com Mochila (`3x 12-15/lado`), Flexão Aberta com Pausa (`3x 10-15`), Elevação Lateral com Garrafas (`4x 15-20`), Abdução Lateral no Solo (`3x 15-20/lado`), Bi-set Flexão Diamante + Escalador (`3x 10 + 30s`), Abdominal Bicicleta (`3x 20-30`).
- **Cardio HIIT em Casa:** 15 a 20 minutos alternando 40s de Polichinelo, Corrida no Lugar ou Escalador + 20s de descanso (ou caminhada rápida na rua).

## Uso Offline (Celular ou Notebook)

O projeto não depende de nenhum servidor, framework ou CDN externo:

1. Baixe a pasta do projeto (ou clone o repositório).
2. Abra o arquivo `index.html` diretamente no navegador do notebook ou celular.
3. Todo o progresso das séries e cargas é salvo localmente no `localStorage`.

## Regerar os GIFs Animados

Os 42 GIFs em `assets/gifs/` são gerados via Chrome headless + Canvas 2D + `ffmpeg` sem dependências npm externas:

```bash
node scripts/generate-gifs.mjs
```

Também é possível regerar exercícios específicos passando os IDs como argumentos:

```bash
node scripts/generate-gifs.mjs cal-a2-flexao-tradicional cal-c6-biset-diamante-escalador
```
