// src/pages/ProjectDetail.jsx
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { localApi } from '@/lib/localApi';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/shared/PageHeader';
import ProcessList from '@/components/project/ProcessList';
import FlowList from '@/components/project/FlowList';
import EmergyDiagram from '@/components/project/EmergyDiagram';
import CalculationPanel from '@/components/project/CalculationPanel';

export default function ProjectDetail() {
  const { id: projectId } = useParams();

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const results = await localApi.projects.filter({ id: projectId });
      return results[0];
    },
  });

  const { data: processes = [] } = useQuery({
    queryKey: ['processes', projectId],
    queryFn: () => localApi.processes.filter({ project_id: projectId }),
  });

  const { data: flows = [] } = useQuery({
    queryKey: ['flows', projectId],
    queryFn: () => localApi.flows.filter({ project_id: projectId }),
  });

  if (!project) return <div className="p-8 text-center">Carregando projeto local...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/projects"><Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button></Link>
        <PageHeader title={project.name} description={project.description} />
      </div>

      <Tabs defaultValue="processes">
        <TabsList>
          <TabsTrigger value="processes">Processos & Fluxos</TabsTrigger>
          <TabsTrigger value="diagram">Diagrama (Fronteira)</TabsTrigger>
          <TabsTrigger value="calculation">Cálculo SCALE</TabsTrigger>
        </TabsList>

        <TabsContent value="processes" className="space-y-6 mt-6">
          <ProcessList projectId={projectId} processes={processes} />
          <FlowList projectId={projectId} flows={flows} processes={processes} />
        </TabsContent>

        <TabsContent value="diagram" className="mt-6">
          <EmergyDiagram processes={processes} flows={flows} project={project} />
        </TabsContent>

        <TabsContent value="calculation" className="mt-6">
          <CalculationPanel project={project} processes={processes} flows={flows} />
        </TabsContent>
      </Tabs>
    </div>
  );
}