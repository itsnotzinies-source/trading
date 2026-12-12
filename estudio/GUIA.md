# Estúdio de vídeos "What If" — guia

Tudo o que está nesta pasta foi feito por código: guiões, voz, animação, música, efeitos sonoros, legendas, miniaturas, avatar e banner. Não há imagens, músicas nem clips de terceiros.

## 1. O que está pronto

| # | Episódio | Longo | Shorts | Miniatura |
|---|---|---|---|---|
| 1 | What If You Never Had to Sleep Again? | 2:29 | 2 | sim |
| 2 | What If You Could Stop Time? | 2:14 | 2 | sim |
| 3 | What If the Internet Disappeared for a Week? | 2:17 | 2 | sim |
| 4 | What If You Won the Lottery Tomorrow? | 1:59 | 2 | sim |
| 5 | What If You Were the Last Person on Earth? | 2:17 | 2 | sim |
| 6 | What If the Moon Disappeared? | 2:12 | 2 | sim |
| 7 | What If You Lived on Mars? | 2:05 | 2 | sim |
| 8 | What If You Could Breathe Underwater? | 2:11 | 2 | sim |
| 9 | What If You Were the Size of an Ant? | 2:04 | 2 | sim |
| 10 | What If the Sun Disappeared? | 2:23 | 2 | sim |
| 11 | What If Earth Stopped Spinning? | 2:00 | 2 | sim |
| 12 | What If You Fell Into a Black Hole? | 2:02 | 2 | sim |
| 13 | What If All the Bees Disappeared? | 2:02 | 2 | sim |
| 14 | What If Dinosaurs Never Went Extinct? | 1:44 | 2 | sim |
| 15 | What If Gravity Suddenly Doubled? | 1:48 | 2 | sim |
| 16 | What If You Became Invisible? | 1:41 | 2 | sim |
| 17 | What If All of Antarctica's Ice Melted? | 1:53 | 2 | sim |
| 18 | What If You Could Live Forever? | 1:41 | 2 | sim |
| 19 | What If Earth Had Rings? | 3:18 | 2 | sim |
| 20 | What If You Lived on the Moon? | 2:52 | 2 | sim |

Cada episódio fica em `out/<episódio>/`:

- `<id>.mp4`: vídeo longo, 1920x1080.
- `<id>_short.mp4` e `<id>_short2.mp4`: Shorts verticais, 1080x1920, com menos de 60 s.
- `<id>_thumb.png`: miniatura, 1280x720.
- `<id>.srt`: legendas em inglês, para carregar no YouTube.
- `<id>_upload.md`: três títulos à escolha, a descrição, as tags, o comentário fixado e o título e a descrição de cada Short.

O kit do canal está em `out/channel/`: `avatar.png` (800x800) e `banner.png` (2560x1440, já com a zona segura para telemóvel).

Os vídeos não vão para o git, porque são grandes. Estão na galeria (ver o resumo da conversa) e podem ser gerados outra vez com um comando (secção 7).

## 2. Criar o canal

**Nome.** No banner pus "What If Doodles" como provisório. Antes de decidir, procura no YouTube e no TikTok se o nome e o @handle estão livres. Evita usar só "What If": já existe um canal enorme com esse nome. Outras ideias:

- What If Doodles
- Doodle Hypothesis
- Beanie Asks What If (a mascote é o boneco do gorro laranja)
- Sketchy Scenarios
- Tiny What-Ifs

Para mudar o nome no banner, edita o texto em `channel/banner.json` e corre o comando da secção 7.

**Descrição do canal** (em inglês, para colar):

> Hand-drawn animated "what if" stories. What if you never slept again? What if the Moon disappeared? What if you lived on Mars? We follow the science (and a little imagination) to see what would really happen. New videos every week.

**YouTube:**

1. Cria o canal com uma conta Google. Usa uma "conta de marca" se quiseres separá-lo da conta pessoal.
2. Em Personalização, carrega o avatar e o banner, a descrição e o link para o TikTok.
3. Em Definições → Carregar predefinições, define:
   - idioma inglês;
   - categoria "Education" ou "Entertainment";
   - as tags base: what if, animation, hypothetical.

**TikTok:** cria a conta com o mesmo nome e a mesma foto. Publica lá os mesmos ficheiros `_short.mp4` e `_short2.mp4`.

## 3. Publicar cada vídeo no YouTube

1. Carrega o `.mp4`. Cola o título e a descrição do `_upload.md` (escolhe um dos três títulos).
2. Carrega a miniatura `_thumb.png`.
3. **Público:** escolhe "Não, não é para crianças", se o público-alvo forem adolescentes e adultos. A decisão legal é tua. Os vídeos marcados "para crianças" ficam sem comentários e rendem menos.
4. **Conteúdo alterado ou sintético:** o YouTube só obriga a declarar conteúdo *realista* que possa enganar, e a animação está explicitamente fora dessa regra. A voz é sintética, mas não imita nenhuma pessoa real. Podes deixar "Não". Se preferires ser transparente, escrever na descrição "Narrated with a synthetic voice" não te prejudica: o YouTube diz que declarar não reduz o alcance nem a monetização.
5. Em "Mais opções", põe o idioma em inglês e carrega o `.srt` como legenda.
6. Adiciona um ecrã final que aponte para o vídeo seguinte, nos últimos 5 a 8 segundos. Os vídeos acabam com o pedido para subscrever, que fica bem com o ecrã final por cima.
7. Depois de publicar, fixa o comentário que está no `_upload.md`.

**Shorts:** carrega `_short.mp4` e `_short2.mp4` como vídeos normais. O YouTube reconhece-os como Shorts por serem verticais e terem menos de 3 minutos. Usa o título do Short que está no `_upload.md`. No Short, liga o vídeo longo em "Vídeo relacionado".

**TikTok:**

- O mesmo ficheiro vertical, com a descrição do Short e 3 a 5 hashtags.
- O TikTok pede que se marque conteúdo gerado por IA que seja realista. Estes vídeos são desenhos animados, mas a voz é sintética, por isso recomendo ligar a etiqueta "Conteúdo gerado por IA" para não haver problemas.

## 4. Calendário sugerido (primeiros 40 dias)

O objetivo é ter o canal com ritmo desde o primeiro dia sem gastar tudo de uma vez. A regra simples: um vídeo longo a cada dois dias e um Short por dia. Com 20 episódios e 40 Shorts, isto dá 40 dias de publicações, mais de um mês.

| Dia | YouTube longo | Short (YouTube + TikTok) |
|---|---|---|
| 1 | Ep 1 — Never Sleep | Ep 1 Short 1 |
| 2 | — | Ep 1 Short 2 |
| 3 | Ep 2 — Stop Time | Ep 2 Short 1 |
| 4 | — | Ep 2 Short 2 |
| 5 | Ep 3 — No Internet | Ep 3 Short 1 |
| 6 | — | Ep 3 Short 2 |
| 7 | Ep 4 — Lottery | Ep 4 Short 1 |
| 8 | — | Ep 4 Short 2 |
| 9 | Ep 5 — Last Person | Ep 5 Short 1 |
| 10 | — | Ep 5 Short 2 |
| 11 | Ep 6 — No Moon | Ep 6 Short 1 |
| 12 | — | Ep 6 Short 2 |
| 13 | Ep 7 — Mars | Ep 7 Short 1 |
| 14 | — | Ep 7 Short 2 |
| 15 | Ep 8 — Underwater | Ep 8 Short 1 |
| 16 | — | Ep 8 Short 2 |
| 17 | Ep 9 — Ant Size | Ep 9 Short 1 |
| 18 | — | Ep 9 Short 2 |
| 19 | Ep 10 — No Sun | Ep 10 Short 1 |
| 20 | — | Ep 10 Short 2 |
| 21 | Ep 11 — Earth Stops | Ep 11 Short 1 |
| 22 | — | Ep 11 Short 2 |
| 23 | Ep 12 — Black Hole | Ep 12 Short 1 |
| 24 | — | Ep 12 Short 2 |
| 25 | Ep 13 — No Bees | Ep 13 Short 1 |
| 26 | — | Ep 13 Short 2 |
| 27 | Ep 14 — Dinosaurs | Ep 14 Short 1 |
| 28 | — | Ep 14 Short 2 |
| 29 | Ep 15 — Double Gravity | Ep 15 Short 1 |
| 30 | — | Ep 15 Short 2 |
| 31 | Ep 16 — Invisible | Ep 16 Short 1 |
| 32 | — | Ep 16 Short 2 |
| 33 | Ep 17 — Antarctica | Ep 17 Short 1 |
| 34 | — | Ep 17 Short 2 |
| 35 | Ep 18 — Live Forever | Ep 18 Short 1 |
| 36 | — | Ep 18 Short 2 |
| 37 | Ep 19 — Earth Rings | Ep 19 Short 1 |
| 38 | — | Ep 19 Short 2 |
| 39 | Ep 20 — Moon Life | Ep 20 Short 1 |
| 40 | — | Ep 20 Short 2 |

Publicar sempre à mesma hora ajuda. Ao fim de duas semanas, o YouTube Studio (separador "Público") mostra a que horas os teus espectadores estão online, e passas a usar essa hora.

## 5. Monetização: o que é preciso saber

**Requisitos do YouTube Partner Program** (segundo as fontes em baixo; confirma no separador "Ganhar" do YouTube Studio):

- 1.000 subscritores;
- **e** 4.000 horas de visualização pública nos últimos 12 meses **ou** 10 milhões de visualizações de Shorts em 90 dias;
- **e** pelo menos três vídeos públicos nos últimos 90 dias.

Há um nível mais baixo (500 subscritores) que dá acesso a membros e a Super Thanks, mas não a anúncios. Vários guias dizem que os números do nível completo duplicam a partir de 1 de fevereiro de 2027 (8.000 horas ou 20 milhões de visualizações de Shorts). Não o consegui confirmar na página oficial.

**Atenção à regra de "conteúdo inautêntico".** É o maior risco para este tipo de canal. O YouTube não monetiza canais com vídeos produzidos em massa, quase iguais entre si e com pouca intervenção humana. Usar IA não é proibido por si só, mas um canal que pareça "gerado em série" pode ser recusado. Para te protegeres:

- revê cada vídeo antes de publicar e muda o que achares necessário (podes pedir-me alterações);
- varia os temas e o formato: nem todos os vídeos devem ter a mesma estrutura;
- no futuro, pensa em gravar a narração com a tua voz (a voz sintética é a parte mais "genérica");
- responde a comentários e escolhe os temas seguintes a partir do que o público pede;
- não publiques 10 vídeos no mesmo dia.

**Sem garantias.** Os números de dinheiro que o vídeo do TikTok mostrava não estavam provados. A maioria dos canais demora meses a chegar aos requisitos, e muitos não chegam.

## 6. Licenças (porque é seguro monetizar)

| Elemento | Origem | Licença |
|---|---|---|
| Voz | Kokoro-82M, a correr localmente | Apache 2.0, uso comercial permitido |
| Música | gerada por código (`pipeline/audio.py`) | tua, sem Content ID |
| Efeitos sonoros | gerados por código | teus |
| Fontes | Luckiest Guy (Apache 2.0), Kalam e Patrick Hand (OFL) | uso comercial permitido |
| Desenhos e animação | código próprio (Remotion e roughjs) | teus |
| Guiões | originais | teus |

O Remotion é gratuito para pessoas e empresas pequenas. Se um dia isto virar uma empresa com mais de três pessoas, é preciso uma licença paga (remotion.dev/license).

Os temas "e se…?" são genéricos e não pertencem a ninguém. Os guiões, as personagens e o estilo são originais e não copiam os canais do vídeo do TikTok. Os factos científicos estão escritos com cautela ("about", "some studies suggest") e têm fontes conhecidas (NASA, NOAA, estudos publicados). Mesmo assim, revê-os antes de publicar.

## 7. Fazer mais (comandos)

Na pasta `estudio/`:

```bash
# (só da primeira vez numa máquina nova)
npm install
uv venv --python 3.12 .venv-tts && uv pip install --python .venv-tts/bin/python kokoro soundfile scipy pyloudnorm faster-whisper num2words
python3 pipeline/assets.py          # textura de papel

# um episódio completo (voz + verificação + longo + Shorts + miniatura)
.venv-tts/bin/python pipeline/build.py episodes/ep21-xxx.json --qa

# só uma parte
.venv-tts/bin/python pipeline/build.py episodes/ep01-no-sleep.json --only thumb
.venv-tts/bin/python pipeline/build.py episodes/ep01-no-sleep.json --only short2

# folha de imagens para rever um episódio
node tools/stills.mjs Episode public/ep/<id>/props.json out/test/folha.png auto

# avatar e banner
npx remotion still src/index.ts Banner out/channel/banner.png --props=channel/banner.json
npx remotion still src/index.ts Avatar out/channel/avatar.png --props=channel/avatar.json
```

Cada episódio é um ficheiro JSON em `episodes/`: o texto de cada cena (`say`), o que aparece e quando (`"in": "@palavra"` faz o objeto aparecer quando a voz diz essa palavra), a câmara, a música, os Shorts, a miniatura e os textos do upload. Para um episódio novo, copia um destes ficheiros e muda-o, ou pede-me.

## Fontes

- [YouTube Partner Program overview & eligibility](https://support.google.com/youtube/answer/72851)
- [YouTube Partner Program: Requirements and How to Join in 2026 (vidIQ)](https://vidiq.com/blog/post/monetize-youtube-guide/)
- [YouTube Partner Program Requirements in 2026 (Tella)](https://www.tella.com/blog/how-to-join-youtube-partner-program)
- [Disclosing use of altered or synthetic content (YouTube)](https://support.google.com/youtube/answer/14328491)
- [How we're helping creators disclose altered or synthetic content (YouTube blog)](https://blog.youtube/news-and-events/disclosing-ai-generated-content)
- [YouTube AI Monetization: Can You Monetize AI-Generated Videos in 2026? (vidIQ)](https://vidiq.com/blog/post/youtube-ai-monetization/)
- [YouTube inauthentic content monetization policy update (Tubefilter)](https://www.tubefilter.com/2026-07-13/youtube-inauthentic-content-monetization-policy-update/)
