import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { localApi } from "@/lib/localApi"; // CORRIGIDO: Importação local
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Calculator, Save, Loader2, AlertTriangle } from "lucide-react";
import { performEmergyCalculation, formatEmergy, formatIndex, formatPercent } from "@/lib/emergyEngine";
import { useToast } from "@/components/ui/use-toast";

export default function CalculationPanel({ project, processes, flows }) {
  const [calcName, setCalcName] = useState("");
  const [result, setResult] = useState(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const unitWarnings = flows.filter((f) => f.uev && f.unit && !f.uev_source).map((f) => f.name);

  const runCalculation = () => {
    const calcResult = performEmergyCalculation(project, processes, flows);
    setResult(calcResult);
    toast({ title: "Cálculo realizado", description: "Álgebra emergética aplicada com sucesso." });
  };

  const saveMutation = useMutation({
    mutationFn: (data) => localApi.results.create(data), // CORRIGIDO: Salvando na localApi
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["results"] });
      toast({ title: "Sucesso", description: "Resultado armazenado no banco local." });
    },
  });

  return (
    <Card className="border-primary/20">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center gap-2">
          <Calculator className="w-4 h-4" /> Simulador SCALE
        </CardTitle>
        <Button size="sm" onClick={runCalculation} disabled={processes.length === 0}>
          Calcular Sistema
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {unitWarnings.length > 0 && (
          <Alert variant="destructive" className="bg-amber-50 border-amber-200 text-amber-800">
            <AlertTriangle className="w-4 h-4" />
            <AlertDescription className="text-xs">
              Aviso: {unitWarnings.length} fluxos sem fonte bibliográfica registrada.
            </AlertDescription>
          </Alert>
        )}

        {result && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <ResultBox label="Emergia (Y)" value={formatEmergy(result.total_emergy)} />
              <ResultBox label="EYR" value={formatIndex(result.eyr)} />
              <ResultBox label="ESI" value={formatIndex(result.esi)} />
              <ResultBox label="Renovabilidade" value={formatPercent(result.renewability)} />
            </div>

            <div className="border-t pt-4 flex gap-4 items-end">
              <div className="flex-1">
                <Label className="text-xs">Nome do Relatório</Label>
                <Input value={calcName} onChange={(e) => setCalcName(e.target.value)} placeholder="Ex: Cenário A..." />
              </div>
              <Button onClick={() => saveMutation.mutate({ project_id: project.id, calculation_name: calcName, ...result })}
                      disabled={!calcName || saveMutation.isPending}>
                <Save className="w-4 h-4 mr-2" /> Salvar
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const ResultBox = ({ label, value }) => (
  <div className="p-3 bg-slate-50 rounded-lg border">
    <p className="text-[10px] text-slate-500 font-bold uppercase">{label}</p>
    <p className="text-lg font-mono font-bold text-primary">{value}</p>
  </div>
);