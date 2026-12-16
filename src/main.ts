import { readFileSync, writeFileSync } from "node:fs";
import { arquivar } from "./dna.ts";
import { imprimirResultado, resultadoDemo } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

const VERSAO = "1.0.0";
const AJUDA = `ARA 997 — DNA Storage (tubo de ensaio com hélice e etiqueta)
Arquivos guardados em moléculas por milênios — SIMULAÇÃO de brinquedo:
texto UTF-8 vira bases A/C/G/T com Hamming(7,4) (corrige 1 bit por bloco),
mutações simuladas e recuperação demonstrável. Sem síntese nem
sequenciamento reais; estimativas rotuladas como de brinquedo.

Uso:
  ./bin/ara997 demo                        carta fictícia: codifica, muta, recupera
  ./bin/ara997 arquivar exemplo/arquivo.json
                                           arquiva o JSON {nome, texto, mutacoes, semente}
  ./bin/ara997 arquivar --texto "..." [--nome x.txt] [--mutacoes N] [--semente N]
  ./bin/ara997 grafico [arquivo]           barras SVG da demo (padrão: stdout)
  ./bin/ara997 serve [--porta N]           tubo web em 127.0.0.1:9970
  ./bin/ara997 --version                   versão
  ./bin/ara997 --help                      esta ajuda
`;

function main(args: string[]): number {
  const [comando, ...resto] = args;
  try {
    switch (comando) {
      case undefined:
      case "--help":
      case "-h":
      case "help":
      case "ajuda":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "version":
        console.log(`ara997 ${VERSAO}`);
        return 0;
      case "demo":
        imprimirResultado(resultadoDemo());
        return 0;
      case "arquivar": {
        let nome = "sem-nome.txt", texto: string | undefined, mutacoes = 0, semente = 42;
        for (let i = 0; i < resto.length; i++) {
          if (resto[i] === "--texto" && resto[i + 1] !== undefined) texto = resto[++i];
          else if (resto[i] === "--nome" && resto[i + 1]) nome = resto[++i];
          else if (resto[i] === "--mutacoes" && resto[i + 1]) mutacoes = Number(resto[++i]);
          else if (resto[i] === "--semente" && resto[i + 1]) semente = Number(resto[++i]);
          else if (!resto[i].startsWith("--")) {
            const dados = JSON.parse(readFileSync(resto[i], "utf-8")) as {
              nome?: string; texto?: string; mutacoes?: number; semente?: number;
            };
            nome = dados.nome ?? nome; texto = dados.texto;
            mutacoes = dados.mutacoes ?? mutacoes; semente = dados.semente ?? semente;
          } else throw new Error(`argumento desconhecido: ${resto[i]}`);
        }
        if (typeof texto !== "string") throw new Error('uso: arquivar exemplo/arquivo.json ou arquivar --texto "..."');
        imprimirResultado(arquivar(nome, texto, mutacoes, semente));
        return 0;
      }
      case "grafico": {
        const svg = graficoSvg();
        if (resto[0]) writeFileSync(resto[0], svg);
        else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        let porta = PORTA_PADRAO;
        for (let i = 0; i < resto.length; i++) {
          if (resto[i] === "--porta" && resto[i + 1]) {
            porta = Number(resto[++i]);
            if (!Number.isInteger(porta) || porta <= 0) throw new Error(`porta inválida: ${resto[i]}`);
          } else throw new Error(`argumento desconhecido: ${resto[i]}`);
        }
        servir(porta);
        return 0;
      }
      default:
        throw new Error(`comando desconhecido: ${comando} (tente --help)`);
    }
  } catch (e) {
    console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
