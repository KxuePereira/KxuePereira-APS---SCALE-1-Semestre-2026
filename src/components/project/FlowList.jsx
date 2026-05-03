import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { localApi } from '@/lib/localApi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Trash2, Pencil, ArrowRight } from 'lucide-react';
import { formatEmergy } from '@/lib/emergyEngine';

export default function FlowList({ projectId, flows, processes }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', source_process_id: '', target_process_id: '', amount: '', unit: '', uev: '', is_external_input: false });
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data) => localApi.flows.create({ ...data, project_id: projectId }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['flows', projectId] }); setDialogOpen(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => localApi.flows.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['flows', projectId] }),
  });

  const handleSubmit = () => {
    const data = { ...form, amount: Number(form.amount), uev: Number(form.uev) };
    createMutation.mutate(data);
  };

  const getName = (id) => processes.find(p => p.id === id)?.name || 'Externo';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-base">Fluxos</CardTitle>
        <Button size="sm" onClick={() => setDialogOpen(true)} disabled={processes.length === 0}><Plus className="w-4 h-4 mr-1" /> Adicionar</Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {flows.map(f => (
          <div key={f.id} className="flex items-center justify-between p-3 rounded-lg border">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{f.name}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                {getName(f.source_process_id)} <ArrowRight className="w-3 h-3" /> {getName(f.target_process_id)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-primary">{formatEmergy(f.amount * f.uev)} sej</span>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(f.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
            </div>
          </div>
        ))}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Novo Fluxo</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <Label>Nome</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <div className="flex items-center gap-2"><Switch checked={form.is_external_input} onCheckedChange={v => setForm({ ...form, is_external_input: v })} /><Label>Input Externo</Label></div>
            {!form.is_external_input && (
              <>
                <Label>Origem</Label>
                <Select value={form.source_process_id} onValueChange={v => setForm({ ...form, source_process_id: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{processes.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
              </>
            )}
            <Label>Destino</Label>
            <Select value={form.target_process_id} onValueChange={v => setForm({ ...form, target_process_id: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{processes.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
            </Select>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Quantidade</Label><Input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></div>
              <div><Label>UEV (sej/un)</Label><Input type="number" value={form.uev} onChange={e => setForm({ ...form, uev: e.target.value })} /></div>
            </div>
          </div>
          <DialogFooter><Button onClick={handleSubmit} disabled={!form.name}>Criar</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}