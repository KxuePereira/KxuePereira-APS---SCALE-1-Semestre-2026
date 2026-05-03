// src/lib/emergyEngine.test.js
import { describe, it, expect } from 'vitest';
import { calculateFlowEmergy, performEmergyCalculation, formatEmergy, formatIndex, formatPercent } from './emergyEngine';

describe('Motor de Álgebra Emergética (SCALE) - Suite BDD/TDD (APS)', () => {
  
  // ---------------------------------------------------------
  // 1. TESTES UNITÁRIOS (Sanidade de Funções)
  // ---------------------------------------------------------
  describe('1. Testes Unitários: Lógica Pura e Formatações', () => {
    it('deve calcular corretamente a emergia individual de um fluxo externo (Qtd * UEV)', () => {
      const fluxo = { amount: 100, uev: 50 };
      expect(calculateFlowEmergy(fluxo)).toBe(5000);
    });

    it('deve reaproveitar a propriedade emergy_value caso fornecida sem multiplicadores', () => {
      const fluxo = { emergy_value: 300 };
      expect(calculateFlowEmergy(fluxo)).toBe(300);
    });

    it('deve retornar 0 para fluxos com variáveis sujas ou corrompidas', () => {
      expect(calculateFlowEmergy({ amount: null, uev: undefined })).toBe(0);
      expect(calculateFlowEmergy({})).toBe(0);
    });

    it('deve aplicar Notação Científica (Engenharia) estrita para números massivos ou diminutos', () => {
      expect(formatEmergy(15000000)).toBe('1.50E+7');
      expect(formatEmergy(0.005)).toBe('5.00E-3');
    });

    it('deve aplicar arredondamento em até 4 casas decimais para valores padrão', () => {
      expect(formatEmergy(125.56789)).toBe('125.5679');
    });

    it('deve formatar indicadores matemáticos como texto para UI (3 casas ou símbolo de erro)', () => {
      expect(formatIndex(2.4567)).toBe('2.457');
      expect(formatIndex(null)).toBe('∞');
      expect(formatPercent(45.6789)).toBe('45.7%');
    });
  });

  // ---------------------------------------------------------
  // 2. TESTES DE INTEGRAÇÃO (Orquestração de Nós Topológicos)
  // ---------------------------------------------------------
  describe('2. Testes de Integração: Sistema "Fazenda" Múltiplos Nós', () => {
    it('deve iterar sobre a árvore LCI simulada e retornar o vetor Y (Emergia Total) de 30.000', () => {
      // Mock Data simulando a injeção do Banco e UI MVC Controller
      const processes = [
        { id: 'p1', name: 'Clima e Base', category: 'renewable', output_amount: 1 }, 
        { id: 'p2', name: 'Maquinário Automático', category: 'non_renewable', output_amount: 1 },
        { id: 'p3', name: 'Cadeia de Compras', category: 'purchased', output_amount: 1 },
        { id: 'p4', name: 'Output Final', category: 'output', output_amount: 500 }
      ];

      const flows = [
        // R - Chuva Direcionada ao Processo Renovável
        { id: 'f1', is_external_input: true, target_process_id: 'p1', amount: 1000, uev: 10 }, // 10000
        // N - Diesel (Não Renovável)
        { id: 'f2', is_external_input: true, target_process_id: 'p2', amount: 50, uev: 200 }, // 10000
        // F - Fertilizante (Base Comprada)
        { id: 'f3', is_external_input: true, target_process_id: 'p3', amount: 10, uev: 1000 }, // 10000
        
        // Fluxos Internos (Rede Topológica)
        { id: 'f4', source_process_id: 'p1', target_process_id: 'p4', amount: 100 },
        { id: 'f5', source_process_id: 'p2', target_process_id: 'p4', amount: 50 },
        { id: 'f6', source_process_id: 'p3', target_process_id: 'p4', amount: 20 }
      ];

      const project = { id: 'proj_LCI_test', name: 'Simulação LCI Complexa' };
      const resultadoGlobal = performEmergyCalculation(project, processes, flows);

      // Asserções Integração BDD
      expect(resultadoGlobal).toBeDefined();
      expect(resultadoGlobal.total_emergy).toBe(30000); // Soma das entradas Y=R+N+F
      expect(resultadoGlobal.renewable_emergy).toBe(10000); // R
      expect(resultadoGlobal.non_renewable_emergy).toBe(10000); // N
      expect(resultadoGlobal.purchased_emergy).toBe(10000); // F
      
      // Asserções de Índices
      expect(resultadoGlobal.eyr).toBe(3); // Y/F -> 30000 / 10000 = 3
      expect(resultadoGlobal.elr).toBe(2); // (N+F)/R -> 20000 / 10000 = 2
      expect(resultadoGlobal.esi).toBe(1.5); // EYR/ELR -> 3 / 2 = 1.5
    });

    it('deve tratar e abortar estavelmente projetos estéreis (vazios)', () => {
      expect(performEmergyCalculation({}, [], [])).toBeNull();
    });
  });

  // ---------------------------------------------------------
  // 3. TESTES DE DESEMPENHO (Stress Test / Complexidade V8)
  // ---------------------------------------------------------
  describe('3. Testes de Validação de Desempenho e Stress LCI', () => {
    it('deve realizar varredura topológica de 1.000 nós dependentes em menos de 1 segundo (<1000ms)', () => {
      // Setup - Gerando Massiva Árvore de grafos
      const maxNodes = 1000;
      const processes = [];
      const flows = [];
      
      for (let i = 0; i < maxNodes; i++) {
        const cat = i % 2 === 0 ? 'renewable' : 'purchased';
        processes.push({ id: `p${i}`, name: `Nó ${i}`, category: cat, output_amount: 10 });
        flows.push({ 
          id: `f_in_${i}`, 
          is_external_input: true, 
          target_process_id: `p${i}`, 
          amount: 10, 
          uev: 100 
        }); // 1000 subj/node
        
        // Criar dependência artificial longa para testar o 'Queue' de ordenação
        if (i > 0) {
          flows.push({ 
            id: `f_dep_${i}`, 
            source_process_id: `p${i-1}`, 
            target_process_id: `p${i}`, 
            amount: 5 
          });
        }
      }

      // Action & Performance Counter
      const executionStartMs = performance.now();
      const resultadoStress = performEmergyCalculation({id: 'stress_1k'}, processes, flows);
      const executionEndMs = performance.now();
      
      const deltaTimeMs = executionEndMs - executionStartMs;

      // Log para print de comprovação do APS
      console.log(`[INFO_APS_DESEMPENHO] Processamento da cadeia linear LCI de ${maxNodes} processos demorou: ${deltaTimeMs.toFixed(3)} ms.`);

      // Verify
      expect(resultadoStress).toBeDefined();
      expect(resultadoStress.total_emergy).toBe(1000 * 10 * 100); // Y Massivo 1,000,000
      
      // Asserção de tolerância - Big O
      expect(deltaTimeMs).toBeLessThan(1000); 
    });
  });

});