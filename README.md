# Chaveiros 3D Personalizados

Gerador de chaveiros 3D 100% no navegador — sem backend. HTML + CSS + JavaScript + [Three.js](https://threejs.org). Roda no GitHub Pages.

Digite um nome → escolha modelo + fonte → veja o preview 3D → exporte o **STL** para impressão.

## Rodar localmente

ES modules + `fetch` exigem servidor HTTP (não funciona abrindo o arquivo direto via `file://`).

```bash
# qualquer um destes, na pasta do projeto:
python -m http.server 8000
# ou
npx serve
```

Abra `http://localhost:8000`.

## Publicar no GitHub Pages

1. Suba a pasta para um repositório GitHub.
2. Settings → Pages → Source: branch `main`, pasta `/ (root)`.
3. Acesse `https://<usuario>.github.io/<repo>/`.

Nada para buildar — Three.js vem do CDN via `importmap`.

## Estrutura

```
index.html            UI (igual ao mockup)
css/style.css         tema escuro + verde
js/
  config.js           modelos, fontes, parâmetros padrão
  modelLoader.js      SVG → Shape → ExtrudeGeometry
  textGenerator.js    FontLoader + TextGeometry
  preview3d.js        cena, luzes, OrbitControls
  stlExporter.js      STLExporter → download
  app.js              liga tudo (UI ↔ geometria ↔ preview)
assets/svg/*.svg      silhuetas dos 10 modelos
```

## Trocar uma silhueta

Substitua `assets/svg/<id>.svg`. Requisitos:

- SVG = **contorno preenchido** da silhueta (fundo transparente).
- Para um **furo de verdade** (argola do chaveiro), o contorno externo e o interno
  devem estar no **mesmo `<path>`** com winding oposto — o `SVGLoader` detecta o furo.
  `<circle>` separados viram formas sólidas (sem furo).
- Ajuste a posição do texto em `js/config.js` → `textPosition` daquele modelo.

> Os SVGs atuais são **placeholders** simples para o app já rodar. A argola é um
> disco sólido neles; com SVGs reais (path único com furo) a argola fica vazada.

## Fontes

`js/config.js` → `FONTES` aponta para typeface JSON do CDN do Three. Para a "Minecraft"
real, gere um `typeface.json` (ex.: facetype.js) e troque o caminho para
`assets/fonts/minecraft.json`.

## Roadmap

- **V2:** multicor (STL separado por peça), QR Code no verso, biblioteca de pedidos (localStorage).
- **V3:** upload de logo (PNG/SVG → relevo), geração em lote (vários nomes → vários STLs).
