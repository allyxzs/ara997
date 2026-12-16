import { agrupar, arquivar, type ResultadoArquivo } from "./dna.ts";

// Demo determinística offline: texto fictício fixo, mutações com semente
// fixa — a saída é sempre a mesma, byte a byte.
export const NOME_DEMO = "carta-para-3026.txt";
export const TEXTO_DEMO =
  "Arquivo de 2026: guardamos esta carta em moléculas de brinquedo para ser lida daqui a mil anos.";
export const MUTACOES_DEMO = 6;
export const SEMENTE_DEMO = 997;

export function resultadoDemo(): ResultadoArquivo {
  return arquivar(NOME_DEMO, TEXTO_DEMO, MUTACOES_DEMO, SEMENTE_DEMO);
}

export function imprimirResultado(r: ResultadoArquivo): void {
  console.log("ARA 997 — DNA Storage (SIMULAÇÃO de brinquedo; sem síntese/sequenciamento reais)");
  console.log(`Etiqueta do tubo: ${r.nome} · ${r.bytesTexto} bytes de texto UTF-8`);
  console.log(`Sequência: ${r.totalBases} bases em ${r.blocosHamming} blocos Hamming(7,4)`);
  for (const linha of agrupar(r.sequencia)) console.log(`  ${linha}`);
  if (r.mutacoesAplicadas.length > 0) {
    console.log(`Mutações simuladas (${r.mutacoesAplicadas.length}, 1 por bloco): ` +
      r.mutacoesAplicadas.map((m) => `base ${m.indice} ${m.de}→${m.para}`).join(", "));
    console.log(`Correções do Hamming(7,4): ${r.correcoes} bloco(s) [${r.blocosCorrigidos.join(", ")}]`);
  }
  console.log(`Checksum CRC-16: ${r.checksumOk ? "confere" : "NÃO confere"}`);
  console.log(`Texto recuperado: ${r.textoRecuperado}`);
  console.log(`Recuperado igual ao original: ${r.recuperadoIgual ? "sim" : "NÃO"}`);
  const e = r.estimativas;
  console.log(`${e.rotulo}: ${e.basesPorByte.toFixed(2)} bases/byte · GC ${e.conteudoGCPercent.toFixed(1)}% · ` +
    `${e.gramasBrinquedo.toExponential(2)} g por arquivo · fração após 1000 anos ${e.fracaoApos1000AnosBrinquedo.toFixed(3)}`);
}
