import { useState, useEffect } from "react";
import { BarChart3, TrendingUp, Users, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStoreOrFallback } from "@/lib/storeContext";

export default function Analytics() {
  const { currentStore: dataStore } = useStoreOrFallback();
  const [cases, setCases] = useState([]);
  const [clients, setClients] = useState([]);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [casesData, clientsData, tasksData] = await Promise.all([
          dataStore.getCases(),
          dataStore.getClients(),
          dataStore.getTasks(),
        ]);
        setCases(casesData);
        setClients(clientsData);
        setTasks(tasksData);
      } catch (error) {
        console.error("Error loading analytics data:", error);
      }
    };

    loadData();
  }, [dataStore]);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Analytics Dashboard
          </h1>
          <p className="text-muted-foreground">
            Comprehensive insights into your legal practice performance
          </p>
        </div>
        <Button>
          <BarChart3 className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold">{cases.length}</div>
              <div className="text-sm text-muted-foreground">Total Cases</div>
            </div>
            <FolderOpen className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>

        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold">{clients.length}</div>
              <div className="text-sm text-muted-foreground">Total Clients</div>
            </div>
            <Users className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>

        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold">{tasks.length}</div>
              <div className="text-sm text-muted-foreground">Total Tasks</div>
            </div>
            <BarChart3 className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>

        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold">87%</div>
              <div className="text-sm text-muted-foreground">Success Rate</div>
            </div>
            <TrendingUp className="h-8 w-8 text-green-500" />
          </div>
        </div>
      </div>

      <div className="bg-card border rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Practice Overview</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {cases.filter((c) => c.type === "idco").length}
            </div>
            <div className="text-sm text-muted-foreground">IDCO Cases</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {cases.filter((c) => c.type === "private").length}
            </div>
            <div className="text-sm text-muted-foreground">Private Cases</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {cases.filter((c) => c.status === "active").length}
            </div>
            <div className="text-sm text-muted-foreground">Active Cases</div>
          </div>
        </div>
      </div>
    </div>
  );
}
