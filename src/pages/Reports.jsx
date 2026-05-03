import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { localApi } from "@/lib/localApi"; // CORRIGIDO: Importação local
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileBarChart, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import PageHeader from "@/components/shared/PageHeader";
import EmptyState from "@/components/shared/EmptyState";
import { formatEmergy, formatIndex, formatPercent } from "@/lib/emergyEngine";

const COLORS = ["#10b981", "#f59e0b", "#3b82f6", "#ef4444"];

export default function Reports() {
  const [selectedProject, setSelectedProject] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const queryClient = useQueryClient();

  const { data: projects = [] } = useQuery({ queryKey: ["projects"], queryFn: () => localApi.projects.list() });
  const { data: results = [] } = useQuery({ queryKey: ["results"], queryFn: () => localApi.results.list() });

  const deleteMutation = useMutation({
    mutationFn: (id) => localApi.results.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["results"] }),
  });

  const filtered = selectedProject === "all" ? results : results.filter((r) => r.project_id === selectedProject);

  return (
    <div className="space-y-6">
      <PageHeader title="Relatórios" description="Análise detalhada dos resultados salvos">
        <Select value={selectedProject} onValueChange={setSelectedProject}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Projeto" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os projetos</SelectItem>
            {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </PageHeader>

      {filtered.length === 0 ? (
        <EmptyState icon={FileBarChart} title="Sem resultados" description="Realize cálculos para gerar relatórios." />
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <Card key={r.id}>
              <CardHeader className="cursor-pointer" onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{r.calculation_name}</CardTitle>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={(e) => { e.stopPropagation(); deleteMutation.mutate(r.id); }}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              {expandedId === r.id && (
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <MetricBox label="Emergia Total" value={formatEmergy(r.total_emergy)} />
                    <MetricBox label="EYR" value={formatIndex(r.eyr)} />
                    <MetricBox label="ESI" value={formatIndex(r.esi)} />
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function MetricBox({ label, value }) {
  return (
    <div className="border p-3 rounded-lg bg-slate-50">
      <p className="text-[10px] uppercase font-bold text-muted-foreground">{label}</p>
      <p className="font-mono text-sm">{value}</p>
    </div>
  );
}