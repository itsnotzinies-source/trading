# memebot 🐸

Bot de **análise e trading de meme coins na Solana**. Procura tokens novos e promovidos e
filtra-os por métricas de mercado. Antes de comprar, verifica se o token é um rug pull ou um honeypot.
Depois gere a posição com stop loss, take profits em escada e trailing stop.

Por defeito corre em **paper trading** (dinheiro fictício, preços reais). O modo com dinheiro real
existe, mas tem de ser ativado explicitamente em dois sítios.

---

## ⚠️ Lê isto primeiro: a realidade de 10 € → 1000 €

Multiplicar o capital por 100 com meme coins é, matematicamente, uma lotaria. O comando
`memebot montecarlo` simula milhares de percursos possíveis. Com 10 € e 30% do capital por trade:

| Cenário | Chegar a 1000 € | Perder quase tudo |
|---|---|---|
| Bot **sem vantagem real** (acerto 33%, +60% / −28%, 5% de rugs) | **0%** | **100%** |
| Bot **com vantagem clara** (acerto 40%, +70% / −25%, 3% de rugs) | ~29% | ~62% |
| O mesmo bot, mas a apostar 60% por trade | ~12% | ~88% |

O que isto quer dizer:

- **Nenhum bot garante lucro.** A maioria dos bots de meme coins perde dinheiro, sobretudo depois de taxas e slippage.
- Apostar mais por trade **não** aumenta as hipóteses. Diminui-as.
- Com capital tão pequeno, as taxas pesam muito. Comprar e vender 3 € custa facilmente 5–10%.
- Só a tua própria estatística conta. Corre em paper durante semanas e usa `memebot montecarlo --from-history`.

---

## Como funciona

```
DexScreener (perfis, boosts, takeovers)
        │  descobre tokens e mantém-nos em observação durante 6 h
        ▼
Filtros de mercado ──► liquidez, market cap, idade, volume, compras/vendas, momentum, redes sociais
        ▼
Segurança ──────────► RugCheck: mint/freeze authority, LP bloqueada, concentração de holders,
                      insiders, criador, riscos "danger"
                      GoPlus: freezable, transfer hooks, taxas, saldos mutáveis
                      Jupiter: simula comprar E vender já (sem rota de venda = honeypot)
        ▼
Score 0-100 ────────► pressão compradora, volume/liquidez, momentum 1h/5m, atividade, comunidade, segurança
        ▼
Gestão de risco ────► % do capital por trade, máx. posições, perda diária máx., kill switch, objetivo
        ▼
Execução ───────────► paper (simulação com taxas e impacto de preço) ou live (Jupiter + assinatura local)
        ▼
Saídas ─────────────► stop loss −25% · vende 50% a +100% · 50% do resto a +300% · trailing −30% do pico
                      · stop temporal (45 min sem arrancar) · liquidez a fugir = sai já (rug)
```

Tudo fica gravado em SQLite (`data/paper.db` ou `data/live.db`): trades, posições, evolução do capital
e snapshots do mercado. Os snapshots servem para o **replay**.

---

## Instalação

Precisas de Python 3.10 ou mais recente.

```bash
git clone <este-repo> memebot && cd memebot
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -e .                 # paper trading e análise
pip install -e '.[live]'         # + suporte para dinheiro real (solders)
cp config.example.yaml config.yaml
cp .env.example .env             # só é preciso para live/Telegram
```

## Comandos

| Comando | O que faz |
|---|---|
| `memebot scan` | Mostra os candidatos de agora (não compra nada). `--safety 5` verifica a segurança dos 5 melhores |
| `memebot analyze <mint>` | Análise completa de um token: mercado, segurança, score e veredicto |
| `memebot run` | Corre o bot em **paper trading** |
| `memebot status` | Capital em €, progresso até ao objetivo, posições abertas e estatísticas |
| `memebot trades` | Histórico de compras/vendas e posições fechadas |
| `memebot montecarlo` | Probabilidade de atingir o objetivo (`--from-history` usa os teus resultados) |
| `memebot replay` | Testa a configuração atual sobre os dados gravados (para afinar parâmetros) |
| `memebot resume` | Retoma depois de uma paragem automática (kill switch, objetivo) |
| `memebot close-all --yes` | Vende todas as posições |
| `memebot reset --yes` | Recomeça o paper trading do zero |
| `memebot wallet` | Endereço e saldo da carteira live |

Os comandos `status`, `trades`, `resume` e `close-all` aceitam `--live` para ver ou atuar no modo real.

### Fluxo recomendado

1. `memebot run` em paper durante **pelo menos 1–2 semanas** (idealmente 50+ trades fechados).
2. `memebot status` e `memebot montecarlo --from-history`: os teus números reais têm resultado esperado positivo?
3. Ajusta o `config.yaml` e valida as alterações com `memebot replay` antes de as usar.
4. Só depois, se quiseres, passa para live com um valor que aceitas perder.

## Modo live (dinheiro real)

1. Cria uma carteira Solana **nova e dedicada** ao bot (ex.: no Phantom) e exporta a chave privada.
2. Põe na `.env` as variáveis `SOLANA_PRIVATE_KEY` e `SOLANA_RPC_URL`. Usa um RPC próprio (Helius, QuickNode…), porque o público falha muito.
3. Envia para essa carteira só o que aceitas perder. Com 10 € ≈ 0,18 SOL, o bot guarda 0,02 SOL para taxas.
4. No `config.yaml` põe `execution.mode: live`.
5. `memebot wallet` confirma o saldo. Depois corre `memebot run --live` e escreve `SIM`.

Proteções do modo live:
- A chave **nunca sai do teu computador**. O Jupiter só devolve a transação e o bot assina-a localmente.
- Se uma confirmação falhar, o bot verifica o saldo antes de repetir, para nunca comprar nem vender a dobrar.
- Em saídas de emergência o slippage sobe e há novas tentativas.
- Depois de vender tudo, fecha a conta do token para recuperar ~0,002 SOL de renda.
- O kill switch, a perda diária máxima e o objetivo param o bot automaticamente, e o estado é guardado.

## Alertas no Telegram (opcional)

Cria um bot com o [@BotFather](https://t.me/BotFather) e põe `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID`
na `.env`. Vais receber as compras, as vendas, os fechos com resultado e as paragens automáticas.

## Configuração

Todas as opções estão comentadas em `config.example.yaml`. As que mais mexem no resultado:

- `risk.position_pct`: fração do capital por trade (0,30 = 30%)
- `filters.*`: que tokens entram em consideração
- `safety.*`: quão exigente é a parte anti-rug (aliviar isto é a forma mais rápida de perder dinheiro)
- `scoring.min_score`: limiar para comprar
- `exits.*`: stop loss, take profits, trailing stop e stop temporal

## Se quiseres vender o bot a outras pessoas

Não sou advogado, mas há pontos que deves confirmar com um jurista antes de vender:

- **Nunca prometas rendimentos** ("transforma 10 € em 1000 €"). Na UE isso é publicidade enganosa e pode
  enquadrar-se em fraude. Mostra os números reais e os riscos.
- Vende-o como **software/ferramenta** que cada pessoa corre com a sua própria carteira e chaves. Se
  geres dinheiro de outros, recebes fundos ou dás recomendações personalizadas, entras no regime da
  **MiCA** e da supervisão da **CMVM**/Banco de Portugal, o que exige autorização.
- Inclui termos de utilização com uma exclusão de responsabilidade clara e sem garantia de lucro.
- **Impostos em Portugal:** as mais-valias em cripto detidas há menos de 365 dias pagam 28% em IRS.
  Guarda o histórico (`memebot trades`), porque vais precisar dele.
- Escolhe uma licença para o código (ainda não tem nenhuma).

## Estrutura do código

```
memebot/
  cli.py              comandos
  engine.py           ciclo principal (descoberta → filtros → segurança → entrada → saídas)
  config.py           configuração (YAML + .env)
  models.py           estruturas de dados
  storage.py          SQLite
  analysis/safety.py  RugCheck + GoPlus + simulação de compra/venda no Jupiter
  analysis/scoring.py filtros de mercado e score
  trading/strategy.py regras de saída
  trading/risk.py     gestão de risco
  trading/paper.py    execução simulada com modelo de custos
  trading/live.py     execução real (Jupiter + RPC Solana)
  trading/portfolio.py contabilidade
  montecarlo.py       simulador de probabilidades
  replay.py           backtest sobre dados gravados
  sources/            clientes DexScreener, RugCheck, GoPlus, Jupiter, preços SOL/EUR
tests/                testes (pytest), incluindo o modo live com carteira simulada
```

Testes: `pip install -e '.[dev,live]' && pytest`

## Limitações conhecidas

- Só usa APIs públicas e gratuitas, por isso há limites de pedidos e alguns segundos de atraso. Não
  compete com snipers que compram no primeiro bloco, e nem tenta: essa zona é onde estão a maioria dos rugs.
- O score é uma **heurística de partida**, não uma fórmula comprovada. Valida-o com os teus dados.
- O paper trading aproxima custos e slippage. O live pode correr pior, sobretudo em pools pequenas.
- O replay só conhece os tokens que o bot observou e usa as análises de segurança tal como foram gravadas.
- As verificações de segurança reduzem o risco de rug, mas não o eliminam (ex.: o dev pode vender
  tudo o que tem de uma vez, ou haver carteiras ligadas que não foram detetadas).
