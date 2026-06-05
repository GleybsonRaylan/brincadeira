export type Prize = {
  label: string;
  short: string;
  type: "reward" | "challenge" | "special";
};

export const REWARDS: Prize[] = [
  { label: "🍀 Pode me pedir uma coisa", short: "Pode pedir", type: "reward" },
  { label: "❤️ Vale um date, você escolhe onde", short: "Vale date", type: "reward" },
  { label: "🎙️ Você ganhou um áudio meu", short: "Áudio meu", type: "reward" },
  { label: "🤪 Você ganhou uma selfie engraçada", short: "Selfie engraçada", type: "reward" },
  { label: "💌 Você ganhou uma mensagem especial", short: "Mensagem especial", type: "reward" },
  { label: "🎵 Escolha uma música para eu ouvir", short: "Escolhe música", type: "reward" },
  { label: "🍔 Você escolhe nosso próximo lanche", short: "Escolhe lanche", type: "reward" },
  { label: "🎬 Você escolhe o próximo filme", short: "Escolhe filme", type: "reward" },
];

export const CHALLENGES: Prize[] = [
  { label: "🎙️ Me mande um áudio de 30 segundos", short: "Áudio", type: "challenge" },
  { label: "📸 Tire uma selfie fazendo coração ❤️", short: "Selfie coração", type: "challenge" },
  { label: "📝 Fale uma coisa que gosta em mim", short: "O que gosta", type: "challenge" },
  { label: "🤭 Conte O que eu sou pra voce", short: "Admiração", type: "challenge" },
  { label: "😂 Me mande sua foto mais engraçada", short: "Foto engraçada", type: "challenge" },
  {
    label: "🎤 Grave um áudio cantando qualquer música",
    short: "Cante uma música",
    type: "challenge",
  },
  { label: "📱 Mande a última foto da sua galeria", short: "Última foto", type: "challenge" },
  { label: "😎 Eu escolho seu desafio", short: "Eu escolho", type: "challenge" },
];

export const SPECIALS: Prize[] = [
  { label: "🔄 Gire novamente", short: "Gire novamente", type: "special" },
  { label: "🎁 Ganhe duas recompensas", short: "Duas recompensas", type: "special" },
  { label: "😱 Faça dois desafios", short: "Dois desafios", type: "special" },
  { label: "❤️ Você escolhe: desafio ou recompensa", short: "Você escolhe", type: "special" },
];

export const WHEEL: Prize[] = [
  REWARDS[0],
  CHALLENGES[0],
  REWARDS[1],
  CHALLENGES[1],
  SPECIALS[0],
  REWARDS[2],
  CHALLENGES[2],
  REWARDS[3],
  CHALLENGES[3],
  SPECIALS[1],
  REWARDS[4],
  CHALLENGES[4],
  REWARDS[5],
  CHALLENGES[5],
  SPECIALS[2],
  SPECIALS[3],
];

export const PHRASES = [
  "Preparada?",
  "Boa sorte ",
  "Sem trapacear.",
  "Vamos ver no que vai dar.",
  "A culpa é da roleta.",
  "Só gira.",
  "Tomara que você tenha sorte.",
  "Não vale reclamar depois.",
  "Que os jogos comecem.",
  "Vai encarar?",
];

export function randomPhrase() {
  return PHRASES[Math.floor(Math.random() * PHRASES.length)];
}
