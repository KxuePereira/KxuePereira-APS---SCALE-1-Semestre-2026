import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { localApi } from '@/lib/localApi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calculator, Plus, Trash2 } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import { formatEmergy, formatIndex, formatPercent } from '@/lib/emergyEngine';

export default function CalculatorPage() {
  const [inputs, setInputs] = useState([
    { name: '', amount: '', uev: '', category: 'renewable' },
  ]);
  const [outputAmount, setOutputAmount] = useState('');
  const [result, setResult] = useState(null);

  const { data: uevs = [] } = useQuery({
    queryKey: ['uevs'],
    queryFn: () => localApi.uevs.list(),
  });

  const addInput = () => {
    setInputs([...inputs, { name: '', amount: '', uev: '', category: 'renewable' }]);
  };

  const removeInput = (idx) => {
    setInputs(inputs.filter((_, i) => i !== idx));
  };

  const updateInput = (idx, field, value) => {
    const updated = [...inputs];
    updated[idx] = { ...updated[idx], [field]: value };
    setInputs(updated);
  };

  const selectUEV = (idx, uevId) => {
    const uev = uevs.find(u => u.id === uevId);
    if (uev) {
      const updated = [...inputs];
      updated[idx] = {
        ...updated[idx],
        name: uev.name,
        uev: String(uev.uev_value),
        category: uev.category?.includes('renewable') ? 'renewable' :
          uev.category?.includes('non_renewable') ? 'non_renewable' : 'purchased',
      };
      setInputs(updated);
    }
  };

  const calculate = () => {
    let R = 0, N = 0, F = 0;

    for (const input of inputs) {
      const emergy = (Number(input.amount) || 0) * (Number(input.uev) || 0);
      if (input.category === 'renewable') R += emergy;
      else if (input.category === 'non_renewable') N += emergy;
      else F += emergy;
    }

    const Y = R + N + F;
    const outAmt = Number(outputAmount) || 1;

    setResult({
      Y, R, N, F,
      transformity: Y / outAmt,
      eyr: F > 0 ? Y / F : null,
      elr: R > 0 ? (N + F) / R : null,
      esi: (R > 0 && F > 0) ? (Y / F) / ((N + F) / R) : 0,
      renewability: Y > 0 ? (R / Y) * 100 : 0,
      inputs: inputs.map(i => ({
        name: i.name,
        emergy: (Number(i.amount) || 0) * (Number(i.uev) || 0),
        percentage: Y > 0 ? ((Number(i.amount) || 0) * (Number(i.uev) || 0)) / Y * 100 : 0,
      })),
    });
  };

  return (
    <div>
      <PageHeader
        title="Calculadora Rápida"
        description="Cálculo emergético simplificado - insira inputs e obtenha os índices"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-base">Inputs do Sistema</CardTitle>
            <Button size="sm" variant="outline" onClick={addInput}>
              <Plus className="w-4 h-4 mr-1" /> Input
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {inputs.map((input, idx) => (
              <div key={idx} className="p-3 rounded-lg border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Input {idx + 1}</span>
                  {inputs.length > 1 && (
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeInput(idx)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>

                {uevs.length > 0 && (
                  <div>
                    <Label className="text-xs">Selecionar do Banco UEV Local</Label>
                    <Select onValueChange={(v) => selectUEV(idx, v)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Buscar no banco..." />
                      </SelectTrigger>
                      <SelectContent>
                        {uevs.map(u => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.name} ({formatEmergy(Number(u.uev_value))} {u.unit})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">Nome</Label>
                    <Input className="h-8 text-xs" value={input.name}
                      onChange={e => updateInput(idx, 'name', e.target.value)} placeholder="Nome" />
                  </div>
                  <div>
                    <Label className="text-xs">Categoria</Label>
                    <Select value={input.category || "renewable"} onValueChange={v => updateInput(idx, 'category', v)}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="renewable">Renovável (R)</SelectItem>
                        <SelectItem value="non_renewable">Não Renovável (N)</SelectItem>
                        <SelectItem value="purchased">Comprado (F)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">Quantidade</Label>
                    <Input className="h-8 text-xs" type="number" value={input.amount}
                      onChange={e => updateInput(idx, 'amount', e.target.value)} />
                  </div>
                  <div>
                    <Label className="text-xs">UEV (sej/un)</Label>
                    <Input className="h-8 text-xs" type="number" value={input.uev}
                      onChange={e => updateInput(idx, 'uev', e.target.value)} />
                  </div>
                </div>
              </div>
            ))}

            <div>
              <Label>Output do Sistema (quantidade)</Label>
              <Input type="number" value={outputAmount}
                onChange={e => setOutputAmount(e.target.value)}
                placeholder="Quantidade de output" />
            </div>

            <Button className="w-full" onClick={calculate}>
              <Calculator className="w-4 h-4 mr-2" />
              Calcular Emergia
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {result ? (
            <>
              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">Resultados</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <ResultMetric label="Emergia Total (Y)" value={`${formatEmergy(result.Y)} sej`} />
                    <ResultMetric label="Renovável (R)" value={`${formatEmergy(result.R)} sej`} />
                    <ResultMetric label="Não Renovável (N)" value={`${formatEmergy(result.N)} sej`} />
                    <ResultMetric label="Comprado (F)" value={`${formatEmergy(result.F)} sej`} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">Índices Emergéticos</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    <ResultMetric label="Transformidade" value={`${formatEmergy(result.transformity)} sej/un`} />
                    <ResultMetric label="EYR (Y/F)" value={formatIndex(result.eyr)} />
                    <ResultMetric label="ELR ((N+F)/R)" value={formatIndex(result.elr)} />
                    <ResultMetric label="ESI (EYR/ELR)" value={formatIndex(result.esi)} />
                    <ResultMetric label="Renovabilidade" value={formatPercent(result.renewability)} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">Contribuição por Input</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {result.inputs.filter(i => i.emergy > 0).map((i, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 rounded border">
                        <span className="text-sm">{i.name || `Input ${idx + 1}`}</span>
                        <div className="text-right">
                          <p className="text-xs font-mono">{formatEmergy(i.emergy)} sej</p>
                          <p className="text-xs text-muted-foreground">{i.percentage.toFixed(1)}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="py-16 text-center">
                <Calculator className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">Configure os dados para calcular.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultMetric({ label, value }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
      <p className="font-mono font-semibold text-sm">{value}</p>
    </div>
  );
}