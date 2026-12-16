import { resultadoDemo } from "./demo.ts";

// Gráfico SVG determinístico gerado pelo próprio código: o custo da
// redundância (bases sem correção x com Hamming) e o dano reparado.
export function graficoSvg(): string {
  const r = resultadoDemo();
  const semCorrecao = r.bytesTexto * 4; // 2 bits/base, sem redundância
  const barras = [
    { rotulo: "bases sem correção (só 2 bits/base)", valor: semCorrecao, cor: "#b9c8bd" },
    { rotulo: "bases com Hamming(7,4) + quadro", valor: r.totalBases, cor: "#2e7d6b" },
    { rotulo: "mutações simuladas corrigidas", valor: r.correcoes, cor: "#c8502e" },
  ];
  const max = Math.max(...barras.map((b) => b.valor));
  const linhas = barras.map((b, i) => {
    const y = 70 + i * 56;
    const largura = Math.max(3, Math.round((420 * b.valor) / max));
    return `<text x="24" y="${y - 8}" font-family="monospace" font-size="13" fill="#22302a">${b.rotulo}</text>` +
      `<rect x="24" y="${y}" width="${largura}" height="24" rx="4" fill="${b.cor}"/>` +
      `<text x="${32 + largura}" y="${y + 17}" font-family="monospace" font-size="14" fill="#22302a">${b.valor}</text>`;
  }).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="280" viewBox="0 0 640 280">
<rect width="640" height="280" fill="#f4f1e4"/>
<text x="24" y="36" font-family="monospace" font-size="17" font-weight="bold" fill="#22302a">ARA 997 · DNA Storage (simulação) — custo da redundância</text>
${linhas}
<text x="24" y="262" font-family="monospace" font-size="12" fill="#5a6a60">demo: ${r.nome} · ${r.bytesTexto} bytes · estimativas de brinquedo, sem laboratório</text>
</svg>
`;
}
