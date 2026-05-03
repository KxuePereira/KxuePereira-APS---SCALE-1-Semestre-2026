📘 Manual Prático do Usuário - Software SCALE
Bem-vindo ao EmergyCalc (Software SCALE). Este sistema foi desenvolvido para facilitar o cálculo da Álgebra Emergética, a modelagem de diagramas LCI e a extração de índices de sustentabilidade (EYR, ELR, ESI).

Para aprender a usar o sistema, vamos realizar um Teste Prático modelando um sistema simples de "Produção de Milho". Siga as fases abaixo:

Fase 1: Preparando o Banco de Dados (UEVs)
Antes de calcular qualquer coisa, o sistema precisa conhecer os Valores Unitários de Emergia (UEVs) que você vai utilizar.

No menu lateral, clique em Banco UEV.

Vamos cadastrar dois itens manualmente. Clique em + Adicionar e preencha:

Nome: Chuva e Sol | Categoria: Recurso Renovável | Unidade: J | Valor UEV: 10

Clique em Salvar UEV.

Clique novamente em + Adicionar:

Nome: Fertilizante NPK | Categoria: Material | Unidade: g | Valor UEV: 150

Clique em Salvar UEV.

(Opcional) Você também pode clicar em Importar CSV para carregar dezenas de UEVs de uma só vez usando planilhas no formato LCI.

Fase 2: Criando o Projeto
Agora vamos criar a "Fronteira do Sistema" onde a nossa produção acontece.

No menu lateral, clique em Projetos e depois em Novo Projeto.

Preencha os dados do sistema:

Nome do Projeto: Fazenda de Milho - Lote A

Status: Ativo

Descrição: Análise emergética da safra de 2026.

Clique em Salvar.

O cartão do projeto aparecerá na tela. Clique em cima do cartão para abrir a área de modelagem.

Fase 3: Modelando o Sistema (Processos e Fluxos)
Dentro do projeto, você verá a aba "Processos & Fluxos". Vamos desenhar o sistema.

Em Processos, clique em Adicionar para criar as etapas do sistema:

Nome: Cultivo | Categoria: Transformação | Qtd: 1 | Unidade: ha -> Salvar.

Nome: Colheita | Categoria: Output | Qtd: 500 | Unidade: kg -> Salvar.

Em Fluxos, clique em Adicionar para ligar os recursos aos processos:

Fluxo 1 (Input Externo):

Nome: Irrigação Natural

Input Externo: Sim (Ative a chave)

Destino: Cultivo

Quantidade: 1000 | UEV: 10

Fluxo 2 (Input Externo):

Nome: Adubação

Input Externo: Sim (Ative a chave)

Destino: Cultivo

Quantidade: 50 | UEV: 150

Fluxo 3 (Interno):

Nome: Milho Maduro

Input Externo: Não (Deixe a chave desativada)

Origem: Cultivo

Destino: Colheita

Quantidade: 1 | UEV: 0

Clique na aba Diagrama (Fronteira). Você verá o desenho do seu sistema gerado automaticamente, mostrando os inputs entrando na fronteira e os processos conectados!

Fase 4: Calculando e Analisando Resultados
É hora de deixar o motor matemático trabalhar.

Vá para a aba Cálculo SCALE.

Clique no botão azul Calcular Sistema.

A tela exibirá instantaneamente a Emergia Total (Y) (que deverá ser de 17.500 sej, correspondente a 10.000 da chuva + 7.500 do fertilizante) e os índices de sustentabilidade.

Para salvar essa análise, digite no campo "Nome do Relatório" o texto: Cenário Base (Sem Máquinas) e clique em Salvar.

Fase 5: Visualizando Relatórios
No menu lateral, clique em Relatórios.

Você verá o relatório "Cenário Base (Sem Máquinas)" salvo no histórico.

Clicando sobre ele, os detalhes do EYR, ESI e Emergia Total se expandirão. Se desejar, pode filtrá-los por projeto ou excluí-los usando o ícone de lixeira.

💡 Dica Extra: Calculadora Rápida
Se você está apenas lendo um artigo científico e quer tirar a prova real de uma conta sem precisar criar um projeto inteiro, use a Calculadora.

Ela funciona como um rascunho. Basta inserir linhas com Quantidade, UEV e Categoria (Renovável, Não Renovável ou Comprado) para extrair o ESI e o EYR em segundos, podendo até puxar os valores diretamente do seu Banco UEV local.