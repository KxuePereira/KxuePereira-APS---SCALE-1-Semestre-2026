import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { localApi } from '@/lib/localApi';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FolderKanban, Database, ArrowRight, Leaf, TrendingUp, Zap, BarChart3, Plus } from 'lucide-react';
import StatCard from '@/components/shared/StatCard';
import EmptyState from '@/components/shared/EmptyState';
import PageHeader from '@/components/shared/PageHeader';
import { formatEmergy } from '@/lib/emergyEngine';

const statusLabels = { draft: 'Rascunho', active: 'Ativo', completed: 'Concluído', archived: 'Arquivado' };
const statusColors = {
  draft: 'bg-muted text-muted-foreground',
  active: 'bg-primary/10 text-primary',
  completed: 'bg-emerald-100 text-emerald-700',
  archived: 'bg-orange-100 text-orange-700',
};

export default function Dashboard() {
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => localApi.projects.list(),
  });

  const { data: results = [] } = useQuery({
    queryKey: ['results'],
    queryFn: () => localApi.results.list(),
  });

  const { data: uevs = [] } = useQuery({
    queryKey: ['uevs'],
    queryFn: () => localApi.uevs.list(),
  });

  const activeProjects = projects.filter(p => p.status === 'active').length;
  const latestResult = results[results.length - 1];

  return (
    <div className="space-y-8">
      <PageHeader title="Dashboard" description="Visão geral do sistema local de cálculo emergético">
        <Link to="/projects"><Button><Plus className="w-4 h-4 mr-2" /> Novo Projeto</Button></Link>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Projetos" value={projects.length} subtitle={`${activeProjects} ativos`} icon={FolderKanban} />
        <StatCard title="Banco UEV" value={uevs.length} subtitle="Valores locais" icon={Database} />
        <StatCard title="Cálculos" value={results.length} subtitle="Realizados" icon={BarChart3} />
        <StatCard title="Última Emergia" value={latestResult ? formatEmergy(latestResult.total_emergy) : '—'} subtitle="sej" icon={Zap} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-base font-semibold">Projetos Recentes</CardTitle>
            <Link to="/projects"><Button variant="ghost" size="sm">Ver todos <ArrowRight className="w-4 h-4 ml-1" /></Button></Link>
          </CardHeader>
          <CardContent>
            {projects.length === 0 ? (
              <EmptyState icon={FolderKanban} title="Sem projetos" description="Crie um novo projeto para começar." />
            ) : (
              <div className="space-y-3">
                {projects.slice(-5).reverse().map(project => (
                  <Link key={project.id} to={`/projects/${project.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors group">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center"><Leaf className="w-4 h-4 text-primary" /></div>
                      <p className="text-sm font-medium group-hover:text-primary">{project.name}</p>
                    </div>
                    <Badge variant="secondary" className={statusColors[project.status]}>{statusLabels[project.status]}</Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-base font-semibold">Últimos Resultados</CardTitle>
            <Link to="/reports"><Button variant="ghost" size="sm">Ver todos <ArrowRight className="w-4 h-4 ml-1" /></Button></Link>
          </CardHeader>
          <CardContent>
            {results.length === 0 ? (
              <EmptyState icon={TrendingUp} title="Sem resultados" description="Execute cálculos para ver dados aqui." />
            ) : (
              <div className="space-y-3">
                {results.slice(-5).reverse().map(result => (
                  <div key={result.id} className="p-3 rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium">{result.calculation_name}</p>
                      <span className="text-xs font-mono text-primary">{formatEmergy(result.total_emergy)} sej</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}