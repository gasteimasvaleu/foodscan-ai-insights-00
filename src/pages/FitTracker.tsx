import { AppPageHeader } from '@/components/AppPageHeader';
import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, BarChart3, Heart } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExerciseForm } from "@/components/ExerciseForm";
import { ExerciseDashboard } from "@/components/ExerciseDashboard";
import { ExerciseHistory } from "@/components/ExerciseHistory";
import { Navbar } from "@/components/Navbar";
import { HealthKitConnect } from "@/components/HealthKitConnect";
import { HealthKitDashboard } from "@/components/HealthKitDashboard";
import { useHealthKit } from "@/hooks/useHealthKit";
import { healthProviderName } from "@/lib/healthProvider";
import { useAuth } from "@/hooks/useAuth";
import { AuthCard } from "@/components/AuthCard";
import { useNavigate } from "react-router-dom";

const HEALTHKIT_DISMISSED_KEY = 'healthkit_prompt_dismissed';

export default function FitTracker() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [promptDismissed, setPromptDismissed] = useState(
    () => localStorage.getItem(HEALTHKIT_DISMISSED_KEY) === 'true'
  );

  const {
    isSupported,
    isConnected,
    isLoading: hkLoading,
    dailySteps,
    dailyCalories,
    weight,
    weeklyData,
    debugStatus,
    requestPermissions,
    disconnect,
    refreshData,
  } = useHealthKit();

  const handleExerciseAdded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleDismissPrompt = () => {
    localStorage.setItem(HEALTHKIT_DISMISSED_KEY, 'true');
    setPromptDismissed(true);
  };

  const handleDisconnect = () => {
    disconnect();
    localStorage.removeItem(HEALTHKIT_DISMISSED_KEY);
    setPromptDismissed(false);
  };

  const showHealthKitPrompt = isSupported && !isConnected && !promptDismissed;

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-28">
        <Navbar />
        <div className="container max-w-4xl mx-auto px-[13px] py-4 pt-[calc(env(safe-area-inset-top)+4rem)]">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-64 bg-muted rounded"></div>
            <div className="h-96 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background pb-28">
        <Navbar />
        <div className="container max-w-4xl mx-auto px-[13px] py-4 pt-[calc(env(safe-area-inset-top)+4rem)]">
          <div className="max-w-md mx-auto space-y-4">
            <div className="text-center">
              <h1 className="text-lg font-semibold text-foreground mb-4">Acesso Restrito</h1>
              <p className="text-muted-foreground mb-3">Você precisa estar logado para acessar o FitTracker</p>
            </div>
            <AuthCard mode="login" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)+4rem)] pb-28">
        <Navbar />
        <div className="container max-w-4xl mx-auto px-[13px] pb-4">
          {/* Header Card */}
          <div className="mb-3 animate-fade-in">
            <AppPageHeader title="FitTracker" icon="fittracker" />
          </div>


          {/* HealthKit Connect Prompt */}
          {showHealthKitPrompt && (
            <HealthKitConnect
              onConnect={requestPermissions}
              onDismiss={handleDismissPrompt}
              isLoading={hkLoading}
              debugStatus={debugStatus}
            />
          )}

          <Tabs defaultValue="register" className="space-y-3">
            <TabsList className="grid h-10 w-full grid-cols-3 rounded-full bg-muted p-1">
              <TabsTrigger value="register" className="gap-1.5 rounded-full text-xs">
                <Activity className="h-4 w-4" />
                Registrar
              </TabsTrigger>
              <TabsTrigger value="dashboard" className="gap-1.5 rounded-full text-xs">
                <BarChart3 className="h-4 w-4" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-1.5 rounded-full text-xs">
                <Activity className="h-4 w-4" />
                Histórico
              </TabsTrigger>
            </TabsList>

            <TabsContent value="register" className="space-y-4">
              <ExerciseForm onExerciseAdded={handleExerciseAdded} />
            </TabsContent>

            <TabsContent value="dashboard" className="space-y-4">
              {isConnected && (
                <>
                  <HealthKitDashboard
                    dailySteps={dailySteps}
                    dailyCalories={dailyCalories}
                    weight={weight}
                    isLoading={hkLoading}
                    onRefresh={refreshData}
                    onDisconnect={handleDisconnect}
                  />
                  <Button
                    variant="outline"
                    onClick={() => navigate('/apple-health')}
                    className="h-10 w-full rounded-full text-xs"
                  >
                    <Heart className="w-4 h-4 mr-2" fill="currentColor" />
                    Ver detalhes {healthProviderName()}
                  </Button>
                </>
              )}
              <ExerciseDashboard key={refreshTrigger} healthKitCalories={isConnected ? dailyCalories : 0} healthKitWeeklyData={isConnected ? weeklyData : []} />
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              <ExerciseHistory key={refreshTrigger} />
            </TabsContent>
          </Tabs>
        </div>
        
      </div>
  );
}
