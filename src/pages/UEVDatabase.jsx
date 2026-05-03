import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { localApi } from "@/lib/localApi";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, FileUp } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import { formatEmergy } from "@/lib/emergyEngine";
import { useToast } from "@/components/ui/use-toast";

// Dicionário para traduzir as categorias na tabela
const categoryLabels = {
  renewable_resource: "Recurso Renovável",
  non_renewable_resource: "Não Renovável",
  material: "Material",
  energy: "Energia"
};

export default function UEVDatabasePage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ name: "", category: "material", uev_value: "", unit: "J" });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: uevs = [] } = useQuery({ queryKey: ["uevs"], queryFn: () => localApi.uevs.list() });

  const createMutation = useMutation({
    mutationFn: (data) => localApi.uevs.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["uevs"] });
      setDialogOpen(false);
      setForm({ name: "", category: "material", uev_value: "", unit: "J" });
    },
  });

  const handleSubmit = () => {
    const dataToSave = {
      ...form,
      uev_value: Number(form.uev_value) || 0
    };
    createMutation.mutate(dataToSave);
  };

  const handleCSVImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const rows = e.target.result.split("\n").slice(1);
      for (const row of rows) {
        const [name, category, val, unit] = row.split(",");
        if (name && val) {
          await createMutation.mutateAsync({ 
            name: name.trim(), 
            category: category?.trim() || 'material', 
            uev_value: Number(val), 
            unit: unit?.trim() || 'J' 
          });
        }
      }
      toast({ title: "Importação concluída", description: "Matriz LCI carregada com sucesso." });
      queryClient.invalidateQueries({ queryKey: ["uevs"] });
    };
    
    // Forçando a leitura com codificação ISO-8859-1 para corrigir acentos do Excel/Bloco de Notas
    reader.readAsText(file, 'ISO-8859-1');
    event.target.value = '';
  };

  return (
    <div>
      <PageHeader title="Banco de UEV" description="Valores Unitários de Emergia Locais">
        <div className="flex gap-2">
          <Input type="file" accept=".csv" className="hidden" id="csv-import" onChange={handleCSVImport} />
          <Button variant="outline" asChild>
            <label htmlFor="csv-import" className="cursor-pointer"><FileUp className="w-4 h-4 mr-2" /> Importar CSV</label>
          </Button>
          <Button onClick={() => setDialogOpen(true)}><Plus className="w-4 h-4 mr-2" /> Adicionar</Button>
        </div>
      </PageHeader>

      <Card className="mt-6 bg-white shadow-sm">
        <CardContent className="p-0 overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-3 text-left font-medium">Nome</th>
                <th className="p-3 text-left font-medium hidden sm:table-cell">Categoria</th>
                <th className="p-3 text-right font-medium">UEV (sej/un)</th>
                <th className="p-3 text-center font-medium w-16">Ações</th>
              </tr>
            </thead>
            <tbody>
              {uevs.map((u) => (
                <tr key={u.id} className="border-b last:border-0 hover:bg-slate-50/50">
                  <td className="p-3 font-medium">{u.name}</td>
                  {/* Utilizando o dicionário para mostrar o nome amigável da categoria */}
                  <td className="p-3 hidden sm:table-cell text-slate-600">
                    {categoryLabels[u.category] || u.category}
                  </td>
                  <td className="p-3 text-right font-mono">
                    {formatEmergy(Number(u.uev_value))} <span className="text-xs text-muted-foreground ml-1">/ {u.unit}</span>
                  </td>
                  <td className="p-3 text-center">
                    <Button variant="ghost" size="icon" className="text-destructive hover:bg-red-50 h-8 w-8" onClick={() => localApi.uevs.delete(u.id).then(() => queryClient.invalidateQueries(["uevs"]))}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
              {uevs.length === 0 && (
                <tr>
                   <td colSpan="4" className="p-8 text-center text-muted-foreground">Nenhum UEV cadastrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader><DialogTitle>Nova UEV</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
               <Label>Nome</Label>
               <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Energia Solar" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
               <div className="grid gap-2">
                 <Label>Categoria</Label>
                 <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                   <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                   <SelectContent>
                     <SelectItem value="renewable_resource">Recurso Renovável</SelectItem>
                     <SelectItem value="non_renewable_resource">Não Renovável</SelectItem>
                     <SelectItem value="material">Material</SelectItem>
                     <SelectItem value="energy">Energia</SelectItem>
                   </SelectContent>
                 </Select>
               </div>
               <div className="grid gap-2">
                 <Label>Unidade</Label>
                 <Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="Ex: J, g, un" />
               </div>
            </div>

            <div className="grid gap-2">
               <Label>Valor UEV (sej/un)</Label>
               <Input type="number" step="any" value={form.uev_value} onChange={(e) => setForm({ ...form, uev_value: e.target.value })} placeholder="Ex: 1500" />
            </div>
          </div>
          <DialogFooter>
             <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
             <Button onClick={handleSubmit} disabled={!form.name || !form.uev_value}>Salvar UEV</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}