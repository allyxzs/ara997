// Página-objeto: um tubo de ensaio na bancada, com hélice de DNA no
// líquido âmbar e a etiqueta de arquivo colada no vidro — é na etiqueta
// que se escreve o texto e se carimba "arquivar". Simulação rotulada.
export const PAGINA_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 997 — DNA Storage (simulação)</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family: Georgia, "Times New Roman", serif; color:#22302a;
    background: repeating-linear-gradient(0deg,#dfe8dc 0 46px,#d3dfd0 46px 48px); }
  .bancada { max-width:1060px; margin:0 auto; padding:28px 18px 48px; position:relative; }
  h1 { font-size:30px; margin:0 0 2px; letter-spacing:.5px; }
  .sub { font-style:italic; color:#4c5d52; margin:0 0 20px; }
  .carimbo { position:absolute; top:22px; right:18px; transform:rotate(7deg);
    border:3px double #c8502e; color:#c8502e; padding:4px 12px; font-family:monospace;
    font-weight:bold; letter-spacing:2px; border-radius:4px; background:rgba(255,252,240,.75); }
  .cena { display:flex; gap:34px; align-items:flex-start; flex-wrap:wrap; }
  /* ---- o tubo ---- */
  .suporte { width:250px; flex:none; text-align:center; }
  .rolha { width:118px; height:44px; margin:0 auto; background:#c9a06a;
    border:2px solid #9a743f; border-bottom:none; border-radius:10px 10px 3px 3px;
    background-image:radial-gradient(circle at 22% 40%, #a97f49 0 4px, transparent 5px),
      radial-gradient(circle at 62% 66%, #a97f49 0 5px, transparent 6px),
      radial-gradient(circle at 84% 30%, #b98d52 0 3px, transparent 4px); }
  .tubo { width:150px; height:470px; margin:0 auto; position:relative; overflow:hidden;
    border:4px solid #8fa8a0; border-top:none; border-radius:0 0 74px 74px;
    background:rgba(240,248,246,.55); box-shadow:inset 12px 0 18px rgba(255,255,255,.8),
      inset -14px 0 20px rgba(120,150,140,.35); }
  .liquido { position:absolute; left:0; right:0; bottom:0; height:78%;
    background:#e8a33d; opacity:.88; border-top:5px solid #f6c66b; }
  .bolha { position:absolute; border-radius:50%; background:rgba(255,244,214,.85);
    animation:subir 5s ease-in infinite; }
  @keyframes subir { from { transform:translateY(0); opacity:.9; }
    to { transform:translateY(-300px); opacity:0; } }
  #helice { position:absolute; left:50%; top:56px; transform:translateX(-50%); }
  .grade { height:26px; margin:-8px auto 0; width:230px; background:#7a5c38;
    border-radius:6px; box-shadow:0 4px 0 #5d452a;
    background-image:radial-gradient(circle at 30px 13px,#3f2f1c 0 9px,transparent 10px),
      radial-gradient(circle at 115px 13px,#3f2f1c 0 9px,transparent 10px),
      radial-gradient(circle at 200px 13px,#3f2f1c 0 9px,transparent 10px); }
  .legenda { font-family:monospace; font-size:12px; color:#4c5d52; margin-top:10px; }
  .legenda b.a{color:#2e7d6b}.legenda b.c{color:#31597f}.legenda b.g{color:#c8502e}.legenda b.t{color:#8a6d1f}
  /* ---- a etiqueta ---- */
  .etiqueta { flex:1; min-width:320px; background:#fffaf0; transform:rotate(-.6deg);
    border:1px solid #d8c9a3; border-radius:3px; padding:22px 26px 20px;
    box-shadow:3px 6px 14px rgba(60,70,50,.28); position:relative;
    background-image:repeating-linear-gradient(0deg,transparent 0 27px,#e7dcbc 27px 28px); }
  .fita { position:absolute; top:-14px; left:38%; width:130px; height:28px;
    background:rgba(240,220,150,.75); transform:rotate(-3deg); border-left:2px dashed rgba(160,130,60,.5);
    border-right:2px dashed rgba(160,130,60,.5); }
  .etiqueta h2 { margin:2px 0 10px; font-size:19px; text-transform:uppercase; letter-spacing:2px; }
  label { display:block; font-family:monospace; font-size:12px; letter-spacing:1px; margin:12px 0 3px; color:#6a5a33; }
  input, textarea { width:100%; font-family:"Courier New",monospace; font-size:15px; color:#22302a;
    background:transparent; border:none; border-bottom:2px dotted #b3a075; padding:3px 2px; }
  textarea { min-height:64px; resize:vertical; }
  input:focus, textarea:focus { outline:none; border-bottom-color:#2e7d6b; }
  .linha { display:flex; gap:18px; } .linha > div { flex:1; }
  button { margin-top:18px; font-family:monospace; font-weight:bold; letter-spacing:1px;
    background:#2e7d6b; color:#fffaf0; border:2px solid #1f574a; border-radius:4px;
    padding:10px 20px; cursor:pointer; box-shadow:0 3px 0 #1f574a; }
  button:active { transform:translateY(2px); box-shadow:none; }
  .resultado { margin-top:18px; font-family:"Courier New",monospace; font-size:13.5px; line-height:1.55; }
  .seq { word-break:break-all; background:#f3ecd4; border:1px dashed #b3a075; padding:8px 10px; border-radius:3px; }
  .ok { color:#2e7d6b; font-weight:bold; } .erro { color:#c8502e; font-weight:bold; }
  .nota { font-size:13px; font-style:italic; color:#4c5d52; margin-top:16px; max-width:760px; }
</style>
</head>
<body>
<div class="bancada">
  <div class="carimbo">SIMULAÇÃO</div>
  <h1>🧪 ARA 997 — DNA Storage</h1>
  <p class="sub">arquivos guardados em moléculas por milênios — de brinquedo, nesta máquina, sem laboratório</p>
  <div class="cena">
    <div class="suporte">
      <div class="rolha"></div>
      <div class="tubo">
        <div class="liquido"></div>
        <svg id="helice" width="104" height="360" viewBox="0 0 104 360" aria-label="hélice de DNA"></svg>
      </div>
      <div class="grade"></div>
      <p class="legenda"><b class="a">A</b> · <b class="c">C</b> · <b class="g">G</b> · <b class="t">T</b> — cada degrau é uma base do seu arquivo</p>
    </div>
    <form class="etiqueta" id="form">
      <div class="fita"></div>
      <h2>Etiqueta do arquivo</h2>
      <label for="nome">NOME NA ETIQUETA</label>
      <input id="nome" value="carta-para-3026.txt">
      <label for="texto">TEXTO A GUARDAR (UTF-8 → bases ACGT, Hamming(7,4))</label>
      <textarea id="texto">Arquivo de 2026: guardamos esta carta em moléculas de brinquedo para ser lida daqui a mil anos.</textarea>
      <div class="linha">
        <div><label for="mutacoes">MUTAÇÕES SIMULADAS</label>
        <input id="mutacoes" type="number" min="0" max="200" value="6"></div>
        <div><label for="semente">SEMENTE</label>
        <input id="semente" type="number" value="997"></div>
      </div>
      <button type="submit">CARIMBAR E ARQUIVAR NO TUBO</button>
      <div class="resultado" id="saida">Preencha a etiqueta e carimbe: o texto vira bases, sofre as mutações e o Hamming(7,4) tenta recuperar.</div>
    </form>
  </div>
  <p class="nota">Ressalva: isto é uma simulação rotulada. Não há síntese nem sequenciamento reais,
  nenhum protocolo de laboratório, e as estimativas de densidade/longevidade são contas de brinquedo
  com hipóteses redondas declaradas — não medidas. Tudo roda só em 127.0.0.1:9970, sem rede externa.</p>
</div>
<script>
var CORES = { A:"#2e7d6b", C:"#31597f", G:"#c8502e", T:"#8a6d1f" };
function desenharHelice(seq) {
  var svg = document.getElementById("helice"), partes = [], n = 30;
  for (var i = 0; i < n; i++) {
    var y = 14 + i * 11.4, fase = i * 0.55;
    var x1 = 52 + Math.sin(fase) * 34, x2 = 52 - Math.sin(fase) * 34;
    var base = seq && seq[i] ? seq[i] : "ACGT"[i % 4];
    partes.push('<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y +
      '" stroke="' + CORES[base] + '" stroke-width="4" stroke-linecap="round"/>');
    partes.push('<circle cx="' + x1 + '" cy="' + y + '" r="4.5" fill="#fffaf0" stroke="#7a5c38"/>');
    partes.push('<circle cx="' + x2 + '" cy="' + y + '" r="4.5" fill="#fffaf0" stroke="#7a5c38"/>');
  }
  svg.innerHTML = partes.join("");
}
desenharHelice(null);
document.querySelectorAll(".tubo").forEach(function (tubo) {
  for (var i = 0; i < 7; i++) {
    var b = document.createElement("span"); b.className = "bolha";
    var tam = 5 + (i * 3) % 9;
    b.style.width = b.style.height = tam + "px";
    b.style.left = (14 + i * 17) + "px"; b.style.bottom = (26 + i * 9) + "px";
    b.style.animationDelay = (i * 0.8) + "s";
    tubo.appendChild(b);
  }
});
document.getElementById("form").addEventListener("submit", function (ev) {
  ev.preventDefault();
  var saida = document.getElementById("saida");
  saida.textContent = "codificando em bases…";
  fetch("/api/arquivar", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: document.getElementById("nome").value,
      texto: document.getElementById("texto").value,
      mutacoes: Number(document.getElementById("mutacoes").value),
      semente: Number(document.getElementById("semente").value) }) })
    .then(function (r) { return r.json(); })
    .then(function (r) {
      if (r.erro) { saida.innerHTML = '<span class="erro">erro: ' + r.erro + "</span>"; return; }
      desenharHelice(r.sequencia);
      saida.innerHTML =
        "<b>" + r.totalBases + " bases</b> em " + r.blocosHamming + " blocos Hamming(7,4) · GC " +
        r.estimativas.conteudoGCPercent.toFixed(1) + "%<br>" +
        '<div class="seq">' + r.sequencia + "</div>" +
        "mutações: " + r.mutacoesAplicadas.map(function (m) {
          return "base " + m.indice + " " + m.de + "→" + m.para; }).join(", ") + "<br>" +
        "correções: <b>" + r.correcoes + "</b> · checksum CRC-16 " + (r.checksumOk ? "confere" : "não confere") + "<br>" +
        "recuperado: “" + r.textoRecuperado + "” " +
        (r.recuperadoIgual ? '<span class="ok">— igual ao original ✓</span>' : '<span class="erro">— DIFERE ✗</span>') +
        "<br><i>" + r.estimativas.rotulo + ": " + r.estimativas.basesPorByte.toFixed(2) +
        " bases/byte · " + r.estimativas.gramasBrinquedo.toExponential(2) + " g/arquivo</i>";
    })
    .catch(function (e) { saida.innerHTML = '<span class="erro">falha: ' + e + "</span>"; });
});
</script>
</body>
</html>
`;
