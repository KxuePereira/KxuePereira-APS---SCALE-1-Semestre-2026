import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatEmergy } from '@/lib/emergyEngine';

const categoryColors = {
  renewable: '#10b981',
  non_renewable: '#ef4444',
  purchased: '#3b82f6',
  labor_services: '#8b5cf6',
  transformation: '#f59e0b',
  output: '#14b8a6',
};

export default function EmergyDiagram({ processes, flows, project }) {
  const diagram = useMemo(() => {
    if (processes.length === 0) return null;
    const padding = 60;
    const nodeW = 140, nodeH = 60;
    
    const positions = {};
    const cats = ['renewable', 'non_renewable', 'purchased', 'transformation', 'output'];
    
    cats.forEach((cat, col) => {
      processes.filter(p => p.category === cat).forEach((p, row) => {
        positions[p.id] = { x: padding + col * 200, y: padding + row * 100 };
      });
    });

    const width = Math.max(...Object.values(positions).map(p => p.x)) + nodeW + padding;
    const height = Math.max(...Object.values(positions).map(p => p.y)) + nodeH + padding;
    
    return { positions, width, height };
  }, [processes]);

  if (!diagram) return null;

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Diagrama de Fluxos Emergéticos</CardTitle></CardHeader>
      <CardContent className="overflow-auto bg-slate-50/50 p-6 rounded-b-xl">
        <svg width={diagram.width} height={diagram.height} className="mx-auto">
          {/* Fronteira do Sistema */}
          <rect x={10} y={10} width={diagram.width - 20} height={diagram.height - 20} 
                fill="none" stroke="#cbd5e1" strokeDasharray="8 4" rx={20} />
          <text x={30} y={35} className="fill-slate-400 text-[10px] font-bold uppercase tracking-widest">
            Fronteira do Sistema: {project?.name || 'Projeto'}
          </text>

          <defs>
            <marker id="arrow" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
            </marker>
          </defs>

          {flows.map(f => {
            const start = f.source_process_id ? diagram.positions[f.source_process_id] : null;
            const end = diagram.positions[f.target_process_id];
            if (!end) return null;
            const x1 = start ? start.x + 140 : end.x - 40;
            const y1 = start ? start.y + 30 : end.y + 30;
            return (
              <g key={f.id}>
                <line x1={x1} y1={y1} x2={end.x} y2={end.y + 30} stroke="#94a3b8" strokeWidth="1.5" markerEnd="url(#arrow)" />
                <text x={(x1 + end.x)/2} y={y1 - 5} textAnchor="middle" className="fill-slate-500 text-[9px]">{f.name}</text>
              </g>
            );
          })}

          {processes.map(p => {
            const pos = diagram.positions[p.id];
            return (
              <g key={p.id}>
                <rect x={pos.x} y={pos.y} width={140} height={60} rx={10} fill="white" stroke={categoryColors[p.category]} strokeWidth="2" className="shadow-sm" />
                <text x={pos.x + 70} y={pos.y + 35} textAnchor="middle" className="fill-slate-800 text-xs font-bold">{p.name}</text>
              </g>
            );
          })}
        </svg>
      </CardContent>
    </Card>
  );
}