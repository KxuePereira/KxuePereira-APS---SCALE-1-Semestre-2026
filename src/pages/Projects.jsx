import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { localApi } from '@/lib/localApi';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Leaf, Trash2, Pencil, FolderKanban } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';

const statusLabels = { draft: 'Rascunho', active: 'Ativo', completed: 'Concluído', archived: 'Arquivado' };
const statusColors = {
  draft: 'bg-slate-100 text-slate-600',
  active: 'bg-emerald-100 text-emerald-700',
  completed: 'bg-blue-100 text-blue-700',
  archived: 'bg-orange-100 text-orange-700',
};

const emptyProject = { name: '', description: '', status: 'draft' };

export default function Projects() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(emptyProject);
  const queryClient = useQueryClient();

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => localApi.projects.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => localApi.projects.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['projects'] }); setDialogOpen(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => localApi.projects.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['projects'] }); setDialogOpen(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => localApi.projects.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });

  const handleSubmit = () => {
    if (editingProject) updateMutation.mutate({ id: editingProject.id, data: form });
    else createMutation.mutate(form);
  };

  return (
    <div>
      <PageHeader title="Projetos" description="Gerencie seus projetos de análise emergética">
        <Button onClick={() => { setForm(emptyProject); setEditingProject(null); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" /> Novo Projeto
        </Button>
      </PageHeader>

      {projects.length === 0 && !isLoading ? (
        <EmptyState icon={FolderKanban} title="Nenhum projeto" description="Crie um projeto para começar." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(project => (
            <Link key={project.id} to={`/projects/${project.id}`}>
              <Card className="hover:shadow-md transition-all cursor-pointer h-full border-slate-200">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <Leaf className="w-5 h-5 text-emerald-600" />
                    <Badge variant="secondary" className={statusColors[project.status] || statusColors.draft}>
                      {statusLabels[project.status] || 'Rascunho'}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-slate-800 text-sm mb-1">{project.name}</h3>
                  {project.description && <p className="text-xs text-slate-500 line-clamp-2">{project.description}</p>}
                  <div className="flex justify-end gap-1 mt-4">
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500" onClick={(e) => { e.preventDefault(); setForm(project); setEditingProject(project); setDialogOpen(true); }}>
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={(e) => { e.preventDefault(); if(window.confirm('Excluir este projeto?')) deleteMutation.mutate(project.id); }}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingProject ? 'Editar' : 'Novo'} Projeto</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid gap-2">
               <Label>Nome do Projeto *</Label>
               <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex: Produção de Milho" />
            </div>
            <div className="grid gap-2">
               <Label>Status</Label>
               <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue placeholder="Selecione o status" /></SelectTrigger>
                  <SelectContent>
                     <SelectItem value="draft">Rascunho</SelectItem>
                     <SelectItem value="active">Ativo</SelectItem>
                     <SelectItem value="completed">Concluído</SelectItem>
                     <SelectItem value="archived">Arquivado</SelectItem>
                  </SelectContent>
               </Select>
            </div>
            <div className="grid gap-2">
               <Label>Descrição</Label>
               <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Breve descrição do projeto..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSubmit} disabled={!form.name}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}