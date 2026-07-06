Você é um Desenvolvedor Front-end Especialista Sênior e Diretor de Arte Digital.
Sua tarefa é criar um site single-page ultra-premium de "Cinematic Scrollytelling" usando HTML, CSS (Vanilla) e JavaScript com GSAP (ScrollTrigger).

OBJETIVO PRINCIPAL:
Uma seção principal (Hero) de "Frame Scrubbing" onde uma sequência de imagens renderizadas em um `<canvas>` é animada e controlada nativamente pela rolagem do usuário, enquanto blocos de texto (HTML) aparecem e desaparecem por cima da animação.

REGRAS DE ARQUITETURA E ESTRUTURA (OBRIGATÓRIO):

1. ESTRUTURA HTML DO HERO:
   - Crie uma seção pai `<section id="hero-section">` com altura de rolagem longa (ex: `height: 500vh; position: relative;`).
   - Dentro da seção, crie um container `<div id="hero-wrap">` com o canvas dentro `<canvas id="hero-canvas"></canvas>`.
   - Dentro do `hero-wrap`, crie uma `div` de overlay absoluta que conterá os blocos de texto independentes que irão animar (fade in/out).

2. CSS CRÍTICO (A MÁGICA DO STICKY):
   - NUNCA use `overflow-x: hidden` na tag `html` ou `body`. Se precisar evitar rolagem horizontal, use OBRIGATORIAMENTE `overflow-x: clip;`. (O 'hidden' quebra a propriedade sticky).
   - Não use o GSAP para fixar (pin) a tela. O `#hero-wrap` DEVE ser fixado usando CSS puro: `position: sticky; top: 0; height: 100vh; overflow: hidden;`. O canvas dentro dele deve ter width/height 100%.

3. LÓGICA DO CANVAS E IMAGENS (JS):
   - Pre-carregue as imagens sequenciais. O `img.onload` deve ser definido ANTES de atribuir o `img.src`.
   - Use uma lógica de `cover-fit` (Math.max) no `ctx.drawImage` para que o canvas ocupe a tela toda sem distorcer, independentemente do aspect ratio.
   - O redimensionamento do canvas deve SEMPRE resetar o transform antes do scale para evitar acumulação: `ctx.setTransform(1,0,0,1,0,0); ctx.scale(dpr, dpr);`.

4. ANIMAÇÃO COM GSAP SCROLLTRIGGER (JS):
   - FRAME SCRUBBING: Crie um objeto proxy (ex: `const frameProxy = { frame: 0 };`) e faça um `gsap.to()` interpolando até o último frame. Use `snap: 'frame'` e associe o ScrollTrigger usando o `#hero-section` como trigger (start: 'top top', end: 'bottom bottom', scrub: 0.5).
   - ATENÇÃO: NÃO inclua `pin: true` nem pin container no GSAP. O CSS `position: sticky` já cuida de prender a tela.
   - TEXTOS: Crie uma `gsap.timeline()` separada conectada ao mesmo `#hero-section` com scrub. Use esta timeline para animar a opacidade e o eixo Y dos blocos de texto (`#text-1`, `#text-2`, etc.) sincronizados com a rolagem, para que eles apareçam e sumam sequencialmente durante o scroll.

Por favor, gere o código completo (HTML, CSS e JS) aplicando estritamente estas 4 regras.
