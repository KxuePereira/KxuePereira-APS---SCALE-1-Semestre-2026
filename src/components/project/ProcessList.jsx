import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { localApi } from '@/lib/localApi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Trash2, Pencil, Box } from 'lucide-react';

export default function ProcessList({ projectId, processes }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', category: 'transformation', output_amount: '', output_unit: '' });
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data) => localApi.processes.create({ ...data, project_id: projectId }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['processes', projectId] }); setDialogOpen(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => localApi.processes.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['processes', projectId] }); setDialogOpen(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => localApi.processes.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['processes', projectId] }),
  });

  const handleSubmit = () => {
    const data = { ...form, output_amount: Number(form.output_amount) };
    if (editing) updateMutation.mutate({ id: editing.id, data });
    else createMutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-base">Processos</CardTitle>
        <Button size="sm" onClick={() => { setForm({ name: '', category: 'transformation', output_amount: '', output_unit: '' }); setEditing(null); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-1" /> Adicionar
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {processes.map(p => (
          <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border">
            <div className="flex items-center gap-3">
              <Box className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.category} • {p.output_amount} {p.output_unit}</p>
              </div>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setForm(p); setEditing(p); setDialogOpen(true); }}><Pencil className="w-3.5 h-3.5" /></Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(p.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
            </div>
          </div>
        ))}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Editar' : 'Novo'} Processo</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <Label>Nome *</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Label>Categoria</Label>
            <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="renewable">Renovável</SelectItem>
                <SelectItem value="non_renewable">Não Renovável</SelectItem>
                <SelectItem value="transformation">Transformação</SelectItem>
                <SelectItem value="output">Output</SelectItem>
              </SelectContent>
            </Select>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Quantidade</Label><Input type="number" value={form.output_amount} onChange={e => setForm({ ...form, output_amount: e.target.value })} /></div>
              <div><Label>Unidade</Label><Input value={form.output_unit} onChange={e => setForm({ ...form, output_unit: e.target.value })} /></div>
            </div>
          </div>
          <DialogFooter><Button onClick={handleSubmit} disabled={!form.name}>Salvar</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}