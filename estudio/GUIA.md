# Beanie Ponders — guia do estúdio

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
| 21 | What If You Were 10 Times Bigger? | 2:34 | 2 | sim |

Cada episódio fica em `out/<episódio>/`:

- `<id>.mp4`: vídeo longo, 1920x1080.
- `<id>_short.mp4` e `<id>_short2.mp4`: Shorts verticais, 1080x1920, com menos de 60 s.
- `<id>_thumb.png`: miniatura, 1280x720.
- `<id>.srt`: legendas em inglês, para carregar no YouTube.
- `<id>_upload.md`: três títulos à escolha, a descrição, as tags, o comentário fixado e o título e a descrição de cada Short.

O kit do canal está em `out/channel/`: `avatar.png` (800x800) e `banner.png` (2560x1440, já com a zona segura para telemóvel).

Os vídeos não vão para o git, porque são grandes. Estão na galeria (ver o resumo da conversa) e podem ser gerados outra vez com um comando (secção 7).

## 2. Criar o canal

**Nome:** Beanie Ponders, com o @beanieponders em todas as redes (no Instagram, se estiver ocupado, `beanie.ponders`). O nome vem da mascote, o boneco do gorro laranja. O banner e o avatar já estão com este nome; para o mudar, edita o texto em `channel/banner.json` e corre o comando da secção 7.

**Descrição do YouTube** (em inglês, para colar):

> What if you never slept again? What if Earth had rings? What if you were ten times bigger?
>
> Beanie Ponders is a hand-drawn animated channel that takes one wild "what if" question at a time and follows the science to see what would really happen. Curious, quick and a little bit silly, starring a stick figure in an orange beanie.
>
> New videos every few days, plus Shorts almost every day.
>
> Got a what-if you want answered? Drop it in the comments!

**Bio do TikTok** (máximo 80 caracteres):

> Hand-drawn what-ifs, explained with real science ✏️🧠 New one every day

**Bio do Instagram** (máximo 150 caracteres):

> ✏️ Hand-drawn "what if" stories
> 🧪 Real science, a little bit silly
> 🎬 A new what-if every day
> 👇 Full videos on YouTube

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

## 4. Calendário de publicação (12/12/2026 a 22/01/2027)

Um vídeo longo a cada dois dias e um Short por dia, durante 42 dias. Cada Short vai para o YouTube Shorts, o TikTok e o Instagram (Reels). Horas de Portugal: os longos às 18:00 (13:00 em Nova Iorque) e os Shorts às 20:00 (15:00 em Nova Iorque), depois do longo, porque dizem "full video on the channel".

O episódio 5 (último humano na Terra) ficou para o fim, por o tema ser parecido com um texto conhecido do xkcd.

A folha `out/calendario/Beanie_Ponders_calendario.xlsx` tem cada publicação numa linha, com o ficheiro, o título, a descrição ou legenda, as tags e o comentário fixado. A data de início está na célula B1: se a mudares, as outras datas acompanham. A galeria tem o mesmo calendário, com caixas para marcar o que já agendaste. Para gerar tudo com outra data de início: `python3 tools/calendario.py AAAA-MM-DD` e depois `python3 tools/gallery.py`.

**Como agendar:**

- **YouTube** (no computador): YouTube Studio → Criar → Carregar vídeos, até 15 de cada vez. Cola o título e a descrição, escolhe "Não é para crianças", carrega a miniatura e o .srt nos longos e, em "Visibilidade", escolhe "Agendar". Não há limite de antecedência, por isso dá para agendar tudo de uma vez.
- **Instagram** (na app): + → Reel → Short → cola a legenda "TikTok e Instagram" → Mais opções → Agendar. A app deixa agendar até 75 dias à frente.
- **TikTok** (no computador): TikTok Studio → Carregar → cola a mesma legenda, liga "Conteúdo gerado por IA" e escolhe "Agendar". Só deixa agendar cerca de 10 dias à frente, por isso faz isto em lotes de 10 dias.

| Dia | Data | 18:00 YouTube (longo) | 20:00 Short (YouTube, TikTok, Instagram) |
|---|---|---|---|
| 1 | 12/12/2026 (sáb) | You Never Had to Sleep Again | Short 1 de "You Never Had to Sleep Again" |
| 2 | 13/12/2026 (dom) | — | Short 2 de "You Never Had to Sleep Again" |
| 3 | 14/12/2026 (seg) | You Could Stop Time | Short 1 de "You Could Stop Time" |
| 4 | 15/12/2026 (ter) | — | Short 2 de "You Could Stop Time" |
| 5 | 16/12/2026 (qua) | The Internet Disappeared for a Week | Short 1 de "The Internet Disappeared for a Week" |
| 6 | 17/12/2026 (qui) | — | Short 2 de "The Internet Disappeared for a Week" |
| 7 | 18/12/2026 (sex) | You Won the Lottery Tomorrow | Short 1 de "You Won the Lottery Tomorrow" |
| 8 | 19/12/2026 (sáb) | — | Short 2 de "You Won the Lottery Tomorrow" |
| 9 | 20/12/2026 (dom) | The Moon Disappeared | Short 1 de "The Moon Disappeared" |
| 10 | 21/12/2026 (seg) | — | Short 2 de "The Moon Disappeared" |
| 11 | 22/12/2026 (ter) | You Lived on Mars | Short 1 de "You Lived on Mars" |
| 12 | 23/12/2026 (qua) | — | Short 2 de "You Lived on Mars" |
| 13 | 24/12/2026 (qui) | You Could Breathe Underwater | Short 1 de "You Could Breathe Underwater" |
| 14 | 25/12/2026 (sex) | — | Short 2 de "You Could Breathe Underwater" |
| 15 | 26/12/2026 (sáb) | You Were the Size of an Ant | Short 1 de "You Were the Size of an Ant" |
| 16 | 27/12/2026 (dom) | — | Short 2 de "You Were the Size of an Ant" |
| 17 | 28/12/2026 (seg) | The Sun Disappeared | Short 1 de "The Sun Disappeared" |
| 18 | 29/12/2026 (ter) | — | Short 2 de "The Sun Disappeared" |
| 19 | 30/12/2026 (qua) | Earth Stopped Spinning | Short 1 de "Earth Stopped Spinning" |
| 20 | 31/12/2026 (qui) | — | Short 2 de "Earth Stopped Spinning" |
| 21 | 01/01/2027 (sex) | You Fell Into a Black Hole | Short 1 de "You Fell Into a Black Hole" |
| 22 | 02/01/2027 (sáb) | — | Short 2 de "You Fell Into a Black Hole" |
| 23 | 03/01/2027 (dom) | All the Bees Disappeared | Short 1 de "All the Bees Disappeared" |
| 24 | 04/01/2027 (seg) | — | Short 2 de "All the Bees Disappeared" |
| 25 | 05/01/2027 (ter) | Dinosaurs Never Went Extinct | Short 1 de "Dinosaurs Never Went Extinct" |
| 26 | 06/01/2027 (qua) | — | Short 2 de "Dinosaurs Never Went Extinct" |
| 27 | 07/01/2027 (qui) | Gravity Suddenly Doubled | Short 1 de "Gravity Suddenly Doubled" |
| 28 | 08/01/2027 (sex) | — | Short 2 de "Gravity Suddenly Doubled" |
| 29 | 09/01/2027 (sáb) | You Became Invisible | Short 1 de "You Became Invisible" |
| 30 | 10/01/2027 (dom) | — | Short 2 de "You Became Invisible" |
| 31 | 11/01/2027 (seg) | All of Antarctica's Ice Melted | Short 1 de "All of Antarctica's Ice Melted" |
| 32 | 12/01/2027 (ter) | — | Short 2 de "All of Antarctica's Ice Melted" |
| 33 | 13/01/2027 (qua) | You Could Live Forever | Short 1 de "You Could Live Forever" |
| 34 | 14/01/2027 (qui) | — | Short 2 de "You Could Live Forever" |
| 35 | 15/01/2027 (sex) | Earth Had Rings | Short 1 de "Earth Had Rings" |
| 36 | 16/01/2027 (sáb) | — | Short 2 de "Earth Had Rings" |
| 37 | 17/01/2027 (dom) | You Lived on the Moon | Short 1 de "You Lived on the Moon" |
| 38 | 18/01/2027 (seg) | — | Short 2 de "You Lived on the Moon" |
| 39 | 19/01/2027 (ter) | You Were 10 Times Bigger | Short 1 de "You Were 10 Times Bigger" |
| 40 | 20/01/2027 (qua) | — | Short 2 de "You Were 10 Times Bigger" |
| 41 | 21/01/2027 (qui) | You Were the Last Person on Earth | Short 1 de "You Were the Last Person on Earth" |
| 42 | 22/01/2027 (sex) | — | Short 2 de "You Were the Last Person on Earth" |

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
.venv-tts/bin/python pipeline/build.py episodes/ep22-xxx.json --qa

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
