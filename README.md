<p align="center"><img src="assets/demo.gif" alt="ARA 997 em ação: o tubo de ensaio com a hélice e a etiqueta do arquivo" width="720"></p>

<p align="center"><img src="assets/logo.svg" alt="Logo do ARA 997: tubo de ensaio com hélice de DNA e etiqueta 997" width="140"></p>

# 🧪 ARA 997 — DNA Storage

> **Arquivos guardados em moléculas por milênios** — numa simulação de brinquedo, no seu computador, sem laboratório.

> ⚠️ **Ressalva explícita:** isto é uma **simulação rotulada**. Não há síntese nem
> sequenciamento reais, nenhum protocolo de laboratório, e nada sai da sua máquina.
> As estimativas de densidade e longevidade são **contas de brinquedo** com hipóteses
> redondas declaradas no próprio resultado — não são medidas nem previsões.

O ARA 997 pega um texto, monta um quadro com cabeçalho e checksum, protege cada
pedacinho com **Hamming(7,4)** e traduz tudo para bases **A, C, G, T**. Depois ele
simula mutações (determinísticas, por semente) e mostra a recuperação: o código
corrige 1 bit errado por bloco e o **CRC-16** confere se o texto voltou inteiro.
A interface é um **tubo de ensaio com hélice de DNA e etiqueta de arquivo**: você
escreve na etiqueta, carimba, e os degraus da hélice ganham as cores das suas bases.

## O que ele faz

- **Codifica** texto UTF-8 (acentos e emoji inclusive) em bases ACGT:
  quadro `DNA1` + comprimento + texto + CRC-16, cada byte vira dois nibbles,
  cada nibble passa por Hamming(7,4) e 2 bits viram 1 base (A=00, C=01, G=10, T=11).
- **Simula mutações** determinísticas: mesma semente, mesmas mutações — 1 bit
  trocado por bloco, que é exatamente o dano que o Hamming(7,4) corrige.
- **Decodifica com relatório**: quantos blocos foram corrigidos, quais, se o
  checksum confere e se o texto recuperado é igual ao original. Dano além da
  correção é **detectado** pelo CRC-16, nunca passa calado.
- **Estima (de brinquedo, rotulado)**: bases por byte, conteúdo GC, gramas por
  arquivo e fração restante após 1.000/5.000 anos — sempre com as hipóteses
  escritas ao lado.

## Exemplo conferido (saída real da demo)

```console
$ ./bin/ara997 demo
ARA 997 — DNA Storage (SIMULAÇÃO de brinquedo; sem síntese/sequenciamento reais)
Etiqueta do tubo: carta-para-3026.txt · 96 bytes de texto UTF-8
Sequência: 848 bases em 212 blocos Hamming(7,4)
  GCGAGCGAGCGAAGTAGCGATCAGGACGTCAGAAAAAAAAAAAAAAAA
  AAAAAAAATATAAAAAGCGATCAGACTGCCCAACTGTCAGACTGCAGG
  TATAATAGACTGTATATATATTTGCCCAAAAATATAGCGATATACAGG
  CCCAAAAAGACGCCCAGACGAAAAGACGCCCAGACGTATAGACGGTCA
  CCCAAAAATATAACTGACTGCAGGTATATCAGACTGCCCATATAGCGA
  TATATCAGTATAGGGGTATATTTGACTGGACGCCCAAAAATATACAGG
  ACTGGACGACTGGCGATATATCAGCCCAAAAATATAGACGTATATCAG
  ACTGCCCAACTGGCGATATATCAGCCCAAAAATATACAGGTATAGGGG
  CCCAAAAATATAGGGGTATATTTGTATACTGACTGAGACGGTCAATAG
  TATAGACGACTGCAGGTATACTGATATATCAGACTGGACGCCCAAAAA
  TATAGCGATATACAGGCCCAAAAATATACCCAACTGCCCATATAATAG
  TATAAGTAACTGTCAGACTGCAGGTATACAGGTATAGCGATATATTTG
  CCCAAAAAACTGAAAATATATCAGACTGCCCATATATCAGCCCAAAAA
  ACTGGACGTATACAGGACTGCCCACCCAAAAATATACTGATATAATAG
  TATAGCGATATATCAGCCCAAAAATATAGCGATATATCAGACTGTCAG
  ACTGCAGGTATAATAGCCCAAAAATATATCAGCCCAAAAATATAGGGG
  TATAATAGTATACTGACCCAAAAATATATCAGTATAAGTATATATTTG
  ACTGGACGCCCAAGTAAGTAGTCAGCGAATAG
Mutações simuladas (6, 1 por bloco): base 4 G→T, base 89 C→T, base 171 G→A, base 465 C→A, base 775 G→A, base 799 G→A
Correções do Hamming(7,4): 6 bloco(s) [1, 22, 42, 116, 193, 199]
Checksum CRC-16: confere
Texto recuperado: Arquivo de 2026: guardamos esta carta em moléculas de brinquedo para ser lida daqui a mil anos.
Recuperado igual ao original: sim
estimativa de brinquedo (simulação, não é medida de laboratório): 8.83 bases/byte · GC 38.7% · 8.48e-13 g por arquivo · fração após 1000 anos 0.250
```

## A bancada

<p align="center"><img src="assets/print.png" alt="Print da interface: tubo de ensaio com hélice de DNA ao lado da etiqueta do arquivo" width="900"></p>

O custo da redundância, gerado pelo próprio código (`./bin/ara997 grafico`):

<p align="center"><img src="assets/grafico.svg" alt="Gráfico de barras: bases sem correção, com Hamming(7,4) e mutações corrigidas" width="640"></p>

## Como rodar

Requer **Node 22+** (TypeScript com type stripping nativo, zero dependências).

```bash
./bin/ara997 demo                                  # carta fictícia: codifica, muta, recupera
./bin/ara997 arquivar exemplo/arquivo.json         # arquiva o JSON de exemplo
./bin/ara997 arquivar --texto "olá, moléculas!" --mutacoes 4 --semente 3
./bin/ara997 grafico assets/grafico.svg            # regenera o gráfico (determinístico)
./bin/ara997 serve                                 # tubo web em http://127.0.0.1:9970
./bin/ara997 --help
```

O arquivo de exemplo (`exemplo/arquivo.json`) tem o formato
`{"nome": "...", "texto": "...", "mutacoes": 6, "semente": 997}`.

## API local (só 127.0.0.1:9970)

| Rota | O que faz |
| --- | --- |
| `GET /` | a página do tubo de ensaio com a etiqueta |
| `GET /api/health` | `{"ok":true,"agente":"ara997","porta":9970}` |
| `GET /api/demo` | resultado completo da demo em JSON |
| `POST /api/arquivar` | `{"nome","texto","mutacoes","semente"}` → sequência, mutações, correções, texto recuperado e estimativas rotuladas |

## Testes

```bash
make check   # testes + gráfico com diff + demo + exemplo
```

13 testes cobrem o núcleo (ida-e-volta com acentos/emoji/vazio, Hamming(7,4)
corrigindo qualquer bit único de qualquer nibble, mutações determinísticas,
checksum detectando dano além da correção, estimativas rotuladas), a demo e o
gráfico determinísticos, e o servidor (health exato, demo, POST, página, 400/404).

## Privacidade

Local e privado: o servidor escuta **só em 127.0.0.1:9970**, sem rede externa,
sem CDN, sem telemetria, sem dependências — só a biblioteca padrão do Node.
Seu texto nunca sai desta máquina (e, sendo simulação, também não vira molécula).

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
