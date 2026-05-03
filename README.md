<h1 align="center">🌱 EmergyCalc: SCALE Simulator</h1>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React"/>
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite"/>
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS"/>
</p>

## 📖 Sobre o Projeto

O **EmergyCalc** é um sistema computacional robusto de engenharia e sustentabilidade inspirado pela lógica matemática do consagrado software **SCALE** (*Software for CAlculating eLemental Emergy*, de Marvuglia et al., 2013).

Este projeto foi construído (como parte de uma Atividade Prática Supervisionada - APS de Engenharia) com a premissa de automatizar e tornar escalável o rigoroso cálculo da **Álgebra Emergética**. Através dele, profissionais de agronomia e sustentabilidade podem calcular o Inventário do Ciclo de Vida (LCI) desenhando as fronteiras topológicas de seus ecossistemas de produção para a extração automática de índices técnicos como Emergy Yield Ratio (EYR), Environmental Loading Ratio (ELR) e Emergy Sustainability Index (ESI).

---

## ⚡ Funcionalidades

* 📂 **Importação de LCI Analítico:** Suporte à alimentação massiva de banco de dados nativo de Valores Unitários de Emergia (UEVs) através de interfaces assíncronas.
* 🕸️ **Motor de Redes Topológicas:** Aplicação do algoritmo algorítmico *Topological Sort (Kahn)*, que navega em grafos diretos acíclicos garantindo a propagação algébrica exata entre inputs da natureza, maquinários e saídas.
* 📊 **Extração de Índices:** Geração precisa (padrão `IEEE 754` com Notações de Engenharia) separando instâncias energéticas em R (Renováveis), N (Não-Renováveis) e F (Compradas).
* 🛡️ **Segurança Arquitetural:** Regras de ecologia estritas separadas em *Clean Architecture*.

---

## 🏗️ Arquitetura e Engenharia de Software

Para mitigar a regressão silenciosa de *bugs* matemáticos na matriz do grafo LCI, a arquitetura deste projeto repousa sobre bases sólidas:

1. **Design Patterns (GoF):**
   * **Singleton:** Aplicado na persistência da camada `UEVDatabase` global para prevenir duplicação de ponteiros de memória.
   * **Factory:** Utilizado na instanciação elástica dos nós sistêmicos (`Process` e `Flow`).
   * **Observer:** Encarregado da interatividade assíncrona da UI com os *dispatchers* do simulador (Arquitetura Component-Based em React/Vite).
2. **Behavior-Driven Development (BDD):** Os testes emutam os cenários reais da roça/indústria ("*Dado um Fluxo Solar com UEV X...*"), vinculados em módulos isolados testáveis em memória purista.

---

## 🚀 Como Rodar o Projeto (Instruções)

### Pré-requisitos
* Ter o **Node.js** (recomenda-se a LTS V18 ou superior) instalado na máquina.
* Ter o **Git**.

### Passos de Execução
1. Faça o clone deste repositório para o seu ambiente local:
   ```bash
   git clone https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
   ```
2. Acesse a pasta do projeto e instale as dependências através do NPM:
   ```bash
   cd SEU_REPOSITORIO
   npm install
   ```
3. Suba o servidor de desenvolvimento ultra-rápido propiciando pela *engine* do Vite:
   ```bash
   npm run dev
   ```
4. O sistema estará rodando! Verifique a porta do Localhost gerada no seu terminal (geralmente `http://localhost:5173/`).

---

## 🧪 Validando a Matemática (Testes)

Para provar a resiliência acadêmica desta API, uma estrutura de pirâmide de testes maciça foi construída via **Vitest**.

Existem três núcleos de avaliação:
- **Testes Unitários:** Para aferir conversores em Notação Científica "E" e formatura aritmética (rejeição de falhas matemáticas `NaN`).
- **Testes de Integração:** Um grafo de simulação robusto apelidado de *"A Fazenda de Milho"* testando a árvore topológica inteira do motor de cálculo da LCI.
- **Stress e Desempenho (Big-O):** A geração instantânea de **1.000 nós de processos dependentes** resolvida pela V8 engine em menos de *100 milissegundos* para prevenir estrangulamento da Thread principal do cliente Web.

Para executar a validação laboratorial na sua própria máquina, simplesmente rode:
```bash
npm run test
```
*A saída no console atestará matematicamente a fidelidade do software.*

---
Feito com dedicação teórica e rigor técnico. ⚖️ 🌱
