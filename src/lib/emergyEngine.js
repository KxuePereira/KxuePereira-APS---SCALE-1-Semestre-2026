/**
 * Emergy Calculation Engine - SCALE Implementation
 */

export function calculateFlowEmergy(flow) {
  if (flow.uev && flow.amount) return flow.amount * flow.uev;
  return flow.emergy_value || 0;
}

// Implementação rigorosa das Regras de Álgebra Emergética (Marvuglia et al., 2013)
function resolveNetworkEmergy(processes, flows) {
  const processMap = {};
  processes.forEach(p => {
    processMap[p.id] = { ...p, calculatedEmergy: 0 };
  });

  // Ordenação Topológica para evitar Dupla Contagem (Regra 4)
  const inDegree = {};
  processes.forEach(p => inDegree[p.id] = 0);
  flows.forEach(f => {
    if (f.source_process_id && !f.is_external_input) {
      inDegree[f.target_process_id]++;
    }
  });

  const queue = processes.filter(p => inDegree[p.id] === 0).map(p => p.id);
  const order = [];

  while (queue.length > 0) {
    const current = queue.shift();
    order.push(current);
    flows.filter(f => f.source_process_id === current).forEach(f => {
      inDegree[f.target_process_id]--;
      if (inDegree[f.target_process_id] === 0) queue.push(f.target_process_id);
    });
  }

  // Cálculo baseado no fluxo da rede
  order.forEach(processId => {
    const inputs = flows.filter(f => f.target_process_id === processId);
    let totalEmergy = 0;

    inputs.forEach(flow => {
      if (flow.is_external_input || !flow.source_process_id) {
        totalEmergy += calculateFlowEmergy(flow);
      } else {
        const sourceProc = processMap[flow.source_process_id];
        const sourceEmergy = sourceProc?.calculatedEmergy || 0;
        
        if (flow.is_co_product) {
          // Regra 2: Co-produtos recebem emergia total
          totalEmergy += sourceEmergy;
        } else {
          // Regra 3: Divisão proporcional baseada na quantidade física
          const allOutFlows = flows.filter(f => f.source_process_id === flow.source_process_id);
          const totalOutAmount = allOutFlows.reduce((sum, f) => sum + (f.amount || 0), 0);
          const proportion = totalOutAmount > 0 ? (flow.amount || 0) / totalOutAmount : 0;
          totalEmergy += sourceEmergy * proportion;
        }
      }
    });
    processMap[processId].calculatedEmergy = totalEmergy;
  });

  return { processMap };
}

export function performEmergyCalculation(project, processes, flows) {
  if (!processes.length || !flows.length) return null;

  const { processMap } = resolveNetworkEmergy(processes, flows);

  // Classificação dos fluxos de entrada (R, N, F)
  let R = 0, N = 0, F = 0;
  flows.filter(f => f.is_external_input).forEach(f => {
    const val = calculateFlowEmergy(f);
    const target = processes.find(p => p.id === f.target_process_id);
    if (!target) return;

    if (target.category === 'renewable') R += val;
    else if (target.category === 'non_renewable') N += val;
    else F += val;
  });

  const Y = R + N + F;
  const mainOutput = processes.find(p => p.category === 'output') || processes[processes.length - 1];
  const transformity = (mainOutput && mainOutput.output_amount > 0) ? Y / mainOutput.output_amount : 0;

  return {
    total_emergy: Y,
    renewable_emergy: R,
    non_renewable_emergy: N,
    purchased_emergy: F,
    transformity,
    eyr: F > 0 ? Y / F : null,
    elr: R > 0 ? (N + F) / R : null,
    esi: (R > 0 && F > 0) ? (Y / F) / ((N + F) / R) : 0,
    renewability: Y > 0 ? (R / Y) * 100 : 0,
    process_results: processes.map(p => ({
      process_id: p.id,
      process_name: p.name,
      total_emergy: processMap[p.id].calculatedEmergy,
      transformity: p.output_amount > 0 ? processMap[p.id].calculatedEmergy / p.output_amount : 0
    })),
    flow_results: flows.map(f => ({
      flow_id: f.id,
      flow_name: f.name,
      emergy_value: calculateFlowEmergy(f),
      percentage: Y > 0 ? (calculateFlowEmergy(f) / Y) * 100 : 0
    }))
  };
}

export const formatEmergy = (v) => {
  if (!v || v === 0) return '0';
  return v >= 1e6 || v < 0.01 ? v.toExponential(2).replace('e', 'E') : v.toFixed(4);
};
export const formatIndex = (v) => v === null ? '∞' : v.toFixed(3);
export const formatPercent = (v) => `${(v || 0).toFixed(1)}%`;