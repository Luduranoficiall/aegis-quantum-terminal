# Aegis Quantum Terminal

Motor autônomo multi-agente de baixa latência, desenvolvido 100% em C++20 puro, sem dependências externas. O projeto demonstra, em um único arquivo de código, um pipeline completo de decisão e execução com seis agentes especializados ligados por passagens rígidas de bastão (hard handoffs): um ativo só avança para a etapa seguinte se passar por todas as validações da etapa anterior.

## O que é

O Aegis Quantum Terminal é um motor de execução que roda no terminal. A cada ciclo, o motor sorteia um ativo de um universo de 9 pares, gera um tick com métricas de mercado simuladas (preço, liquidez, slippage, profundidade de book, concentração de holders, taxas e integridade do contrato) e submete esse tick ao pipeline de agentes. Ativos reprovados são descartados na hora, com o motivo registrado em log. Ativos aprovados recebem uma pontuação quantitativa e, acima da nota de corte, viram uma posição executada, com alocação controlada e gestão de risco ativa por stop loss e trailing stop.

O saldo inicial da simulação é de US$ 12.485,20. Ao final de cada execução, o motor apresenta um resumo com os contadores acumulados: ativos escaneados, descartados, pontuados, executados, stops acionados e total de logs gerados.

## Arquitetura

Os seis agentes trabalham em sequência dentro de cada ciclo do motor:

1. **Scout**: escolhe um par do universo e monta o tick do ciclo, com preço variando em torno do preço base do par e métricas sorteadas dentro de faixas realistas. A faixa de liquidez de interesse do motor vai de US$ 250 mil a US$ 15 milhões.
2. **Filter**: aplica 8 regras rígidas (hard rules) sobre o tick. Uma única falha descarta o ativo, com tolerância zero. As regras cobrem faixa de liquidez, contrato imutável, slippage abaixo de 0,85%, concentração dos 10 maiores holders abaixo de 18%, relação entre volume e liquidez mínima de 1,40, taxa máxima de 2%, profundidade de book mínima de US$ 40 mil e ausência de risco de MEV.
3. **Analyst**: calcula um score quantitativo de 0 a 100, média ponderada de seis componentes. A liberação para execução exige score mínimo de 75.
4. **Executor**: abre a posição com alocação máxima de 8% do saldo, registra o preço de entrada, o stop loss inicial de 6% abaixo da entrada e o gatilho do trailing stop em 12% acima da entrada. O motor opera uma posição por vez.
5. **Risk**: monitora a posição aberta a cada ciclo, acompanhando o preço atual e o pico da posição. Ao atingir o gatilho de 12%, arma o trailing stop com piso dinâmico em 94% do pico, piso que sobe com novos picos e nunca recua. Se o preço toca o piso, a posição é encerrada (stop loss rígido ou saída por trailing) e o resultado é realizado no saldo.
6. **Logger**: telemetria completa no terminal, com tags coloridas por tipo de evento (KILL, SCOR, EXEC e RISK) e a latência de cada ciclo medida em microssegundos.

### Estruturas centrais

- **AssetTick**: fotografia do ativo no ciclo, com par, preço, liquidez em dólar, slippage, percentual dos 10 maiores holders, relação volume e liquidez, taxa, profundidade de book, contrato imutável e MEV limpo.
- **Position**: estado da posição aberta, com preço de entrada, preço atual, pico, stop loss, gatilho de trailing, piso dinâmico, indicador de trailing armado e alocação em dólar.
- **Counters**: contadores acumulados do motor (escaneados, descartados, pontuados, executados, stops e logs).

### Universo de ativos

Nove pares acompanhados pelo motor: SOL/USDC, INJ/USDT, JUP/USDC, PENDLE/USDT, ARB/USDC, AVAX/USDT, RNDR/USDC, SUI/USDT e LINK/USDC.

## Estrutura do repositório

- `engine/aegis_quantum_terminal.cpp`: o motor completo, em um único arquivo C++20.
- `Makefile`: alvos para compilar, executar e limpar o binário.
- A interface web histórica do terminal, feita em React e TypeScript, foi preservada na branch `web-frontend` deste repositório. A branch principal contém somente o motor em C++20 puro.

## Como compilar e rodar

Requisito: um compilador com suporte a C++20, como o g++ 10 ou superior. Nenhuma biblioteca externa é necessária.

Compilação direta:

```bash
g++ -std=c++20 -O3 -pthread engine/aegis_quantum_terminal.cpp -o engine/aegis_terminal
```

Ou pelo Makefile do repositório:

```bash
make
```

Execução:

```bash
cd engine
./aegis_terminal
./aegis_terminal --live
```

Sem argumentos, o motor executa 15 ciclos e mostra o resumo final. Com o argumento `--live`, executa sem parar, até ser interrompido. O alvo `run` do Makefile também executa o modo contínuo:

```bash
make run
```

Cada ciclo leva cerca de 350 ms, com a telemetria de cada etapa impressa no terminal em tempo real.

## Tecnologias

- C++20 puro, em um único arquivo fonte, usando apenas a biblioteca padrão: tempo de alta precisão com std::chrono, geração de números aleatórios com std::mt19937, threads e contêineres padrão.
- Compilação otimizada com as flags -O3 e -pthread.
- Saída de terminal com cores ANSI e latência medida em microssegundos por ciclo.

## Sobre

Desenvolvido por Lucas Duran, fundador e engenheiro-chefe da Luduranoficiall, empresa de software de São José dos Campos, SP, com atendimento 100% remoto para todo o Brasil.

- Site: https://www.luduranoficiall.com
- WhatsApp: https://wa.me/5512996262600
- E-mail: luduranoficiall167@gmail.com
- CNPJ MEI: 65.222.435/0001-26
