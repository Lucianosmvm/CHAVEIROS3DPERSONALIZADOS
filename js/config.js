// Configuração central: modelos, fontes e parâmetros padrão.
// Para trocar uma silhueta: substitua o arquivo em assets/svg/<id>.svg
// (SVG = apenas o contorno preenchido da silhueta, fundo transparente).

export const MODELOS = {
  trator:       { label: "Trator",       file: "assets/svg/trator.svg",       icon: "🚜", textPosition: { x: 0, y: -26 } },
  colheitadeira:{ label: "Colheitadeira",file: "assets/svg/colheitadeira.svg",icon: "🌾", textPosition: { x: 0, y: -28 } },
  caminhao:     { label: "Caminhão",     file: "assets/svg/caminhao.svg",     icon: "🚚", textPosition: { x: 0, y: -24 } },
  guitarra:     { label: "Guitarra",     file: "assets/svg/guitarra.svg",     icon: "🎸", textPosition: { x: 0, y: -30 } },
  controle:     { label: "Controle",     file: "assets/svg/controle.svg",     icon: "🎮", textPosition: { x: 0, y: -24 } },
  coracao:      { label: "Coração",      file: "assets/svg/coracao.svg",      icon: "❤️", textPosition: { x: 0, y: -22 } },
  cachorro:     { label: "Cachorro",     file: "assets/svg/cachorro.svg",     icon: "🐶", textPosition: { x: 0, y: -24 } },
  gato:         { label: "Gato",         file: "assets/svg/gato.svg",         icon: "🐱", textPosition: { x: 0, y: -24 } },
  moto:         { label: "Moto",         file: "assets/svg/moto.svg",         icon: "🏍️", textPosition: { x: 0, y: -24 } },
  creeper:      { label: "Creeper",      file: "assets/svg/creeper.svg",      icon: "👾", textPosition: { x: 0, y: -20 } },
};

// Fontes: JSON typeface (formato do FontLoader do Three.js).
// MVP usa as fontes oficiais do CDN do Three. Para adicionar a "Minecraft"
// de verdade, gere um typeface.json e aponte o `file` para assets/fonts/minecraft.json.
const CDN = "https://unpkg.com/three@0.160.0/examples/fonts/";
export const FONTES = {
  Minecraft:    CDN + "helvetiker_bold.typeface.json",   // placeholder — troque por assets/fonts/minecraft.json
  Arial:        CDN + "helvetiker_regular.typeface.json",
  Roboto:       CDN + "droid/droid_sans_regular.typeface.json",
  Impact:       CDN + "helvetiker_bold.typeface.json",
  "Bebas Neue": CDN + "optimer_bold.typeface.json",
  Comic:        CDN + "gentilis_bold.typeface.json",
};

export const DEFAULTS = {
  nome: "LUCIANO",
  modelo: "trator",
  fonte: "Minecraft",
  espessura: 4,   // mm — profundidade da base
  tamanho: 100,   // % do tamanho do texto
  relevo: 2,      // mm — quanto o texto sobe acima da base
};

// Largura alvo da silhueta em mm (escala automática do SVG).
export const TARGET_WIDTH = 70;

// Densidade do PLA para estimar peso (g/cm³).
export const PLA_DENSITY = 1.24;
