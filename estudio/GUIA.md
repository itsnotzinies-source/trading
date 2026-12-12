# Beanie Ponders — guia do estúdio

Tudo o que está nesta pasta foi feito por código: guiões, voz, animação, música, efeitos sonoros, legendas, miniaturas, avatar e banner. Não há imagens, músicas nem clips de terceiros.

## 1. O que está pronto

O estúdio (a galeria publicada na conversa) é a referência do dia a dia: mostra cada episódio, os textos para copiar e, na secção "Publicar", o que sai em cada dia, com o nome do ficheiro HD e se ele já está pronto. Os episódios de 1 a 21 têm 2 a 3 minutos; a partir do 22 têm 8 a 10 minutos.

Cada episódio fica em `out/<episódio>/`:

- `<id>.mp4`: vídeo longo, 2560x1440 (1440p). O YouTube usa um codec melhor nos vídeos 1440p, e isso nota-se mesmo em 1080p.
- `<id>_short.mp4` e `<id>_short2.mp4`: Shorts verticais, 1080x1920, com menos de 60 s.
- `<id>_thumb.png`: miniatura, 1280x720.
- `<id>.srt`: legendas em inglês, para carregar no YouTube.
- `<id>_upload.md` e `<id>_meta.json`: três títulos à escolha, a descrição (com capítulos nos episódios longos), as tags, o comentário fixado e o título e a descrição de cada Short.

Os ficheiros para publicar seguem na conversa com o dia do calendário no nome, por exemplo `D01_12dez_no-sleep_LONGO_HD.mp4`. Só os ficheiros que acabam em `_HD.mp4` estão na qualidade final.

O kit do canal está em `out/channel/`: `avatar.png` (800x800) e `banner.png` (2560x1440, já com a zona segura para telemóvel).

Os vídeos não vão para o git, porque são grandes. Podem ser gerados outra vez com um comando (secção 7).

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

1. Carrega o ficheiro `_LONGO_HD.mp4`. Cola o título e a descrição do `_upload.md` ou do estúdio (escolhe um dos três títulos). Os capítulos que estão na descrição aparecem sozinhos no vídeo.
2. Carrega a miniatura `_thumb.png`.
3. **Público:** escolhe "Não, não é para crianças", se o público-alvo forem adolescentes e adultos. A decisão legal é tua. Os vídeos marcados "para crianças" ficam sem comentários e rendem menos.
4. **Conteúdo alterado ou sintético:** o YouTube só obriga a declarar conteúdo *realista* que possa enganar, e a animação está explicitamente fora dessa regra. A voz é sintética, mas não imita nenhuma pessoa real. Podes deixar "Não". Se preferires ser transparente, escrever na descrição "Narrated with a synthetic voice" não te prejudica: o YouTube diz que declarar não reduz o alcance nem a monetização.
5. Em "Mais opções", põe o idioma em inglês e carrega o `.srt` como legenda.
6. Adiciona um ecrã final que aponte para o vídeo seguinte, nos últimos 5 a 8 segundos. Os vídeos acabam com o pedido para subscrever, que fica bem com o ecrã final por cima.
7. Depois de publicar, fixa o comentário que está no `_upload.md`.

**Shorts:** carrega os ficheiros `_short1_HD.mp4` e `_short2_HD.mp4` como vídeos normais. O YouTube reconhece-os como Shorts por serem verticais e terem menos de 3 minutos. Usa o título do Short que está no `_upload.md`. No Short, liga o vídeo longo em "Vídeo relacionado".

**TikTok:**

- O mesmo ficheiro vertical, com a descrição do Short e 3 a 5 hashtags.
- O TikTok pede que se marque conteúdo gerado por IA que seja realista. Estes vídeos são desenhos animados, mas a voz é sintética, por isso recomendo ligar a etiqueta "Conteúdo gerado por IA" para não haver problemas.

## 4. Calendário de publicação

Um vídeo longo a cada dois dias e um Short por dia. Cada Short vai para o YouTube Shorts, o TikTok e o Instagram (Reels). Horas de Portugal: os longos às 18:00 (13:00 em Nova Iorque) e os Shorts às 20:00 (15:00 em Nova Iorque), depois do longo, porque dizem "full video on the channel". O primeiro dia é 12/12/2026.

O calendário é gerado por `python3 tools/calendario.py` a partir dos episódios renderizados, por isso cresce sozinho quando há episódios novos. Fica em dois sítios:

- no estúdio, na secção "Publicar" (abre no dia de hoje, com setas para os dias seguintes) e no calendário logo abaixo;
- na folha `out/calendario/Beanie_Ponders_calendario.xlsx`, com o nome do ficheiro HD de cada publicação. Mudar a data na célula B1 muda todas as datas.

O episódio 5 (último humano na Terra) fica sempre no fim, por o tema ser parecido com um texto conhecido do xkcd.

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
