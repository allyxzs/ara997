import { test } from "node:test";
import assert from "node:assert/strict";
import { arquivar, codificar, crc16, decodificar, estimativas, hammingCodificar, hammingDecodificar, mutar } from "../src/dna.ts";
import { resultadoDemo, TEXTO_DEMO } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";

test("ida e volta: ASCII, acentos, emoji e vazio", () => {
  for (const texto of ["ola", "Acentuação e çedilha — 2026!", "🧬 tubo 📁 mil anos", ""]) {
    const seq = codificar(texto);
    assert.match(seq, /^[ACGT]*$/);
    assert.equal(seq.length % 8, 0);
    const volta = decodificar(seq);
    assert.equal(volta.texto, texto);
    assert.equal(volta.correcoes, 0);
    assert.equal(volta.checksumOk, true);
  }
});

test("Hamming(7,4) corrige qualquer bit único de qualquer nibble", () => {
  for (let nibble = 0; nibble < 16; nibble++) {
    const bits = hammingCodificar(nibble);
    assert.equal(hammingDecodificar(bits).nibble, nibble);
    for (let pos = 0; pos < 7; pos++) {
      const danificado = [...bits];
      danificado[pos] ^= 1;
      const r = hammingDecodificar(danificado);
      assert.equal(r.nibble, nibble, `nibble ${nibble} bit ${pos}`);
      assert.equal(r.corrigiu, true);
    }
  }
});

test("mutações simuladas em blocos distintos são corrigidas e relatadas", () => {
  const r = arquivar("teste.txt", "Recuperar depois das mutações, por favor.", 12, 7);
  assert.equal(r.mutacoesAplicadas.length, 12);
  assert.equal(new Set(r.mutacoesAplicadas.map((m) => m.bloco)).size, 12);
  assert.notEqual(r.sequenciaMutada, r.sequencia);
  assert.equal(r.correcoes, 12);
  assert.equal(r.textoRecuperado, "Recuperar depois das mutações, por favor.");
  assert.equal(r.recuperadoIgual, true);
});

test("mutação é determinística por semente", () => {
  const seq = codificar("determinismo");
  assert.deepEqual(mutar(seq, 5, 42), mutar(seq, 5, 42));
  assert.notDeepEqual(mutar(seq, 5, 42).mutacoes, mutar(seq, 5, 43).mutacoes);
});

test("dano além da correção é detectado (checksum/quadro), não passa calado", () => {
  const seq = [...codificar("texto protegido por checksum")];
  // Dois erros no mesmo bloco: Hamming não garante; CRC-16 tem de apitar.
  seq[40] = seq[40] === "A" ? "T" : "A";
  seq[41] = seq[41] === "A" ? "T" : "A";
  assert.throws(() => decodificar(seq.join("")), /checksum|quadro|UTF-8|invalid/i);
});

test("sequência inválida é rejeitada com motivo", () => {
  assert.throws(() => decodificar("ACGTXACG"), /base inválida/);
  assert.throws(() => decodificar("ACG"), /múltiplo de 8/);
  assert.throws(() => mutar(codificar("x"), 9999, 1), /mutacoes/);
});

test("crc16 conhecido e estimativas rotuladas de brinquedo", () => {
  assert.equal(crc16(new TextEncoder().encode("123456789")), 0x29b1);
  const e = estimativas("abc", codificar("abc"));
  assert.match(e.rotulo, /brinquedo/);
  assert.ok(e.hipoteses.some((h) => h.includes("sem protocolos reais")));
  assert.ok(e.conteudoGCPercent >= 0 && e.conteudoGCPercent <= 100);
  assert.ok(e.fracaoApos1000AnosBrinquedo > e.fracaoApos5000AnosBrinquedo);
});

test("demo e gráfico são determinísticos", () => {
  const a = resultadoDemo(), b = resultadoDemo();
  assert.deepEqual(a, b);
  assert.equal(a.textoRecuperado, TEXTO_DEMO);
  assert.equal(a.correcoes, a.mutacoesAplicadas.length);
  assert.equal(graficoSvg(), graficoSvg());
  assert.match(graficoSvg(), /Hamming\(7,4\)/);
});
