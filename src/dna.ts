// ARA 997 — DNA Storage (SIMULAÇÃO de brinquedo, sem síntese nem
// sequenciamento reais). Codifica texto UTF-8 em bases A/C/G/T:
// quadro [magic "DNA1" | comprimento u32 | texto | CRC-16], cada byte
// vira dois nibbles, cada nibble passa por Hamming(7,4) (corrige 1 bit
// errado por bloco) e 2 bits viram 1 base (A=00, C=01, G=10, T=11).

export type Mutacao = { indice: number; bloco: number; de: string; para: string };
export type Estimativas = {
  rotulo: string;
  basesPorByte: number;
  conteudoGCPercent: number;
  gramasBrinquedo: number;
  arquivosPorGramaBrinquedo: number;
  fracaoApos1000AnosBrinquedo: number;
  fracaoApos5000AnosBrinquedo: number;
  hipoteses: string[];
};
export type ResultadoArquivo = {
  simulacao: true;
  nome: string;
  textoOriginal: string;
  bytesTexto: number;
  sequencia: string;
  totalBases: number;
  blocosHamming: number;
  mutacoesAplicadas: Mutacao[];
  sequenciaMutada: string;
  correcoes: number;
  blocosCorrigidos: number[];
  textoRecuperado: string;
  recuperadoIgual: boolean;
  checksumOk: boolean;
  estimativas: Estimativas;
};

const BASES = ["A", "C", "G", "T"];
const MAGIC = [0x44, 0x4e, 0x41, 0x31]; // "DNA1"

export function crc16(bytes: Uint8Array): number {
  let crc = 0xffff;
  for (const b of bytes) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

// Hamming(7,4): posições 1..7 = p1 p2 d1 p3 d2 d3 d4 (paridade par).
export function hammingCodificar(nibble: number): number[] {
  const d = [(nibble >> 3) & 1, (nibble >> 2) & 1, (nibble >> 1) & 1, nibble & 1];
  const p1 = d[0] ^ d[1] ^ d[3];
  const p2 = d[0] ^ d[2] ^ d[3];
  const p3 = d[1] ^ d[2] ^ d[3];
  return [p1, p2, d[0], p3, d[1], d[2], d[3]];
}

export function hammingDecodificar(bits: number[]): { nibble: number; corrigiu: boolean } {
  const b = [...bits];
  const s1 = b[0] ^ b[2] ^ b[4] ^ b[6];
  const s2 = b[1] ^ b[2] ^ b[5] ^ b[6];
  const s3 = b[3] ^ b[4] ^ b[5] ^ b[6];
  const pos = s1 + 2 * s2 + 4 * s3; // 0 = sem erro; senão posição 1..7 do bit errado
  if (pos > 0) b[pos - 1] ^= 1;
  return { nibble: (b[2] << 3) | (b[4] << 2) | (b[5] << 1) | b[6], corrigiu: pos > 0 };
}

function quadro(texto: string): Uint8Array {
  const payload = new TextEncoder().encode(texto);
  const out = new Uint8Array(4 + 4 + payload.length + 2);
  out.set(MAGIC, 0);
  const n = payload.length;
  out[4] = (n >>> 24) & 0xff; out[5] = (n >>> 16) & 0xff;
  out[6] = (n >>> 8) & 0xff; out[7] = n & 0xff;
  out.set(payload, 8);
  const crc = crc16(payload);
  out[8 + n] = (crc >> 8) & 0xff; out[9 + n] = crc & 0xff;
  return out;
}

export function codificar(texto: string): string {
  let seq = "";
  for (const byte of quadro(texto)) {
    for (const nibble of [byte >> 4, byte & 0xf]) {
      const bits = [...hammingCodificar(nibble), 0]; // 7 bits + 1 de enchimento
      for (let i = 0; i < 8; i += 2) seq += BASES[(bits[i] << 1) | bits[i + 1]];
    }
  }
  return seq;
}

export function decodificar(sequencia: string): {
  texto: string; correcoes: number; blocosCorrigidos: number[]; checksumOk: boolean;
} {
  const seq = sequencia.replace(/\s+/g, "").toUpperCase();
  if (seq.length === 0 || seq.length % 8 !== 0) {
    throw new Error("sequência inválida: o total de bases deve ser múltiplo de 8 (1 byte = 8 bases)");
  }
  const bytes: number[] = [];
  const blocosCorrigidos: number[] = [];
  for (let bloco = 0; bloco < seq.length / 4; bloco++) {
    const bits: number[] = [];
    for (let i = 0; i < 4; i++) {
      const v = BASES.indexOf(seq[bloco * 4 + i]);
      if (v < 0) throw new Error(`base inválida '${seq[bloco * 4 + i]}' na posição ${bloco * 4 + i} (só A, C, G, T)`);
      bits.push((v >> 1) & 1, v & 1);
    }
    const { nibble, corrigiu } = hammingDecodificar(bits.slice(0, 7));
    if (corrigiu) blocosCorrigidos.push(bloco);
    if (bloco % 2 === 0) bytes.push(nibble << 4);
    else bytes[bytes.length - 1] |= nibble;
  }
  if (bytes.length < 10 || MAGIC.some((m, i) => bytes[i] !== m)) {
    throw new Error("quadro inválido: cabeçalho DNA1 não encontrado (dano além da correção?)");
  }
  const n = ((bytes[4] << 24) | (bytes[5] << 16) | (bytes[6] << 8) | bytes[7]) >>> 0;
  if (bytes.length !== 10 + n) {
    throw new Error(`quadro inválido: comprimento declarado ${n} não bate com ${bytes.length - 10} bytes`);
  }
  const payload = new Uint8Array(bytes.slice(8, 8 + n));
  const crcLido = (bytes[8 + n] << 8) | bytes[9 + n];
  if (crc16(payload) !== crcLido) {
    throw new Error("checksum CRC-16 não confere: dano além do que o Hamming(7,4) corrige");
  }
  return {
    texto: new TextDecoder("utf-8", { fatal: true }).decode(payload),
    correcoes: blocosCorrigidos.length,
    blocosCorrigidos,
    checksumOk: true,
  };
}

// PRNG determinístico (mulberry32): mesma semente, mesmas mutações.
function mulberry32(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Muta bases em blocos Hamming DISTINTOS (1 por bloco), trocando exatamente
// 1 bit da base (nunca o bit de enchimento): é exatamente o dano que o
// Hamming(7,4) consegue corrigir — a recuperação é demonstrável.
export function mutar(sequencia: string, quantidade: number, semente: number): {
  sequenciaMutada: string; mutacoes: Mutacao[];
} {
  const blocos = sequencia.length / 4;
  if (!Number.isInteger(quantidade) || quantidade < 0 || quantidade > blocos) {
    throw new Error(`mutacoes deve ser inteiro entre 0 e ${blocos} (nº de blocos)`);
  }
  const rand = mulberry32(semente);
  const ordem = Array.from({ length: blocos }, (_, i) => i);
  for (let i = ordem.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
  }
  const chars = [...sequencia];
  const mutacoes: Mutacao[] = [];
  for (const bloco of ordem.slice(0, quantidade)) {
    const indice = bloco * 4 + Math.floor(rand() * 4);
    const de = chars[indice];
    const valor = BASES.indexOf(de);
    // Vizinhas a 1 bit; na 4ª base do bloco, só o bit alto (o baixo é enchimento).
    const vizinhas = indice % 4 === 3
      ? [BASES[valor ^ 2]]
      : [BASES[valor ^ 1], BASES[valor ^ 2]];
    const para = vizinhas[Math.floor(rand() * vizinhas.length)];
    chars[indice] = para;
    mutacoes.push({ indice, bloco, de, para });
  }
  mutacoes.sort((a, b) => a.indice - b.indice);
  return { sequenciaMutada: chars.join(""), mutacoes };
}

export function estimativas(texto: string, sequencia: string): Estimativas {
  const bytes = new TextEncoder().encode(texto).length;
  const gc = [...sequencia].filter((b) => b === "G" || b === "C").length;
  // Hipóteses REDONDAS só para a conta de brinquedo — não são medidas reais.
  const basesPorGrama = 1e15;
  const meiaVidaAnos = 500;
  const gramas = sequencia.length / basesPorGrama;
  return {
    rotulo: "estimativa de brinquedo (simulação, não é medida de laboratório)",
    basesPorByte: bytes === 0 ? 0 : sequencia.length / bytes,
    conteudoGCPercent: sequencia.length === 0 ? 0 : (100 * gc) / sequencia.length,
    gramasBrinquedo: gramas,
    arquivosPorGramaBrinquedo: gramas === 0 ? 0 : 1 / gramas,
    fracaoApos1000AnosBrinquedo: Math.pow(0.5, 1000 / meiaVidaAnos),
    fracaoApos5000AnosBrinquedo: Math.pow(0.5, 5000 / meiaVidaAnos),
    hipoteses: [
      `densidade suposta só para a conta: ${basesPorGrama.toExponential(0)} bases por grama`,
      `longevidade suposta só para a conta: meia-vida ilustrativa de ${meiaVidaAnos} anos em tubo frio e seco`,
      "sem protocolos reais de síntese/sequenciamento; nada aqui sai do computador",
    ],
  };
}

export function arquivar(nome: string, texto: string, mutacoes = 0, semente = 42): ResultadoArquivo {
  if (typeof texto !== "string") throw new Error("campo 'texto' obrigatório (string)");
  const sequencia = codificar(texto);
  const { sequenciaMutada, mutacoes: aplicadas } = mutar(sequencia, mutacoes, semente);
  const volta = decodificar(sequenciaMutada);
  return {
    simulacao: true,
    nome: nome || "sem-nome.txt",
    textoOriginal: texto,
    bytesTexto: new TextEncoder().encode(texto).length,
    sequencia,
    totalBases: sequencia.length,
    blocosHamming: sequencia.length / 4,
    mutacoesAplicadas: aplicadas,
    sequenciaMutada,
    correcoes: volta.correcoes,
    blocosCorrigidos: volta.blocosCorrigidos,
    textoRecuperado: volta.texto,
    recuperadoIgual: volta.texto === texto,
    checksumOk: volta.checksumOk,
    estimativas: estimativas(texto, sequencia),
  };
}

export function agrupar(sequencia: string, porLinha = 48): string[] {
  const linhas: string[] = [];
  for (let i = 0; i < sequencia.length; i += porLinha) linhas.push(sequencia.slice(i, i + porLinha));
  return linhas;
}
