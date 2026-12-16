import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  base = `http://127.0.0.1:${endereco.port}`;
});
after(() => servidor.close());

test("GET /api/health exato", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara997", porta: 9970 });
});

test("GET /api/demo recupera o texto após mutações", async () => {
  const corpo = await (await fetch(`${base}/api/demo`)).json() as {
    simulacao: boolean; recuperadoIgual: boolean; correcoes: number; sequencia: string;
  };
  assert.equal(corpo.simulacao, true);
  assert.equal(corpo.recuperadoIgual, true);
  assert.ok(corpo.correcoes > 0);
  assert.match(corpo.sequencia, /^[ACGT]+$/);
});

test("POST /api/arquivar codifica, muta e recupera", async () => {
  const r = await fetch(`${base}/api/arquivar`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: "oi.txt", texto: "olá, moléculas!", mutacoes: 4, semente: 3 }),
  });
  assert.equal(r.status, 200);
  const corpo = await r.json() as { textoRecuperado: string; correcoes: number };
  assert.equal(corpo.textoRecuperado, "olá, moléculas!");
  assert.equal(corpo.correcoes, 4);
});

test("POST sem texto é 400 e rota desconhecida é 404", async () => {
  const sem = await fetch(`${base}/api/arquivar`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: "{}",
  });
  assert.equal(sem.status, 400);
  assert.equal((await fetch(`${base}/nada`)).status, 404);
});

test("página é o tubo de ensaio com etiqueta e carimbo de simulação", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /tubo/i);
  assert.match(html, /Etiqueta do arquivo/);
  assert.match(html, /SIMULAÇÃO/);
  assert.match(html, /hélice|helice/i);
  assert.doesNotMatch(html, /https?:\/\/(?!127\.0\.0\.1)/);
});
