import { useState, useEffect } from 'react';
import { LivingAppsService, extractRecordId } from '@/services/livingAppsService';
import type { Workout, Ernaehrung, Ziel, Koerperdaten, WorkoutLog, Uebung } from '@/types/gym';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Apple,
  Target,
  Dumbbell,
  Calendar,
  Clock,
  Flame,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { format, subDays, isAfter } from 'date-fns';
import { de } from 'date-fns/locale';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Chart color scheme
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

interface DashboardData {
  workouts: Workout[];
  ernaehrung: Ernaehrung[];
  ziele: Ziel[];
  koerperdaten: Koerperdaten[];
  workoutLogs: WorkoutLog[];
  uebungen: Uebung[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Dialog states for quick actions
  const [openWorkoutDialog, setOpenWorkoutDialog] = useState(false);
  const [openNutritionDialog, setOpenNutritionDialog] = useState(false);
  const [openBodyDataDialog, setOpenBodyDataDialog] = useState(false);

  // Form states
  const [workoutForm, setWorkoutForm] = useState({
    datum: format(new Date(), 'yyyy-MM-dd'),
    typ: 'push' as Workout['fields']['typ'],
    dauer_minuten: 60,
    stimmung: 'gut' as Workout['fields']['stimmung'],
    rest_day: false,
  });

  const [nutritionForm, setNutritionForm] = useState({
    datum: format(new Date(), 'yyyy-MM-dd'),
    mahlzeit_typ: 'mittagessen' as Ernaehrung['fields']['mahlzeit_typ'],
    beschreibung: '',
    kalorien: 0,
    protein: 0,
    carbs: 0,
    fett: 0,
  });

  const [bodyDataForm, setBodyDataForm] = useState({
    datum: format(new Date(), 'yyyy-MM-dd'),
    gewicht_kg: 0,
    kfa_geschaetzt: 0,
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      setLoading(true);
      setError(null);

      const [workouts, ernaehrung, ziele, koerperdaten, workoutLogs, uebungen] = await Promise.all([
        LivingAppsService.getWorkouts(),
        LivingAppsService.getErnaehrung(),
        LivingAppsService.getZiele(),
        LivingAppsService.getKoerperdaten(),
        LivingAppsService.getWorkoutLogs(),
        LivingAppsService.getUebungen(),
      ]);

      setData({
        workouts,
        ernaehrung,
        ziele,
        koerperdaten,
        workoutLogs,
        uebungen,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Daten');
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateWorkout() {
    try {
      await LivingAppsService.createWorkout(workoutForm);
      setOpenWorkoutDialog(false);
      await loadDashboardData();
      // Reset form
      setWorkoutForm({
        datum: format(new Date(), 'yyyy-MM-dd'),
        typ: 'push',
        dauer_minuten: 60,
        stimmung: 'gut',
        rest_day: false,
      });
    } catch (err) {
      console.error('Error creating workout:', err);
      alert('Fehler beim Erstellen des Workouts');
    }
  }

  async function handleCreateNutrition() {
    try {
      await LivingAppsService.createErnaehrung(nutritionForm);
      setOpenNutritionDialog(false);
      await loadDashboardData();
      // Reset form
      setNutritionForm({
        datum: format(new Date(), 'yyyy-MM-dd'),
        mahlzeit_typ: 'mittagessen',
        beschreibung: '',
        kalorien: 0,
        protein: 0,
        carbs: 0,
        fett: 0,
      });
    } catch (err) {
      console.error('Error creating nutrition:', err);
      alert('Fehler beim Erstellen der Ernährung');
    }
  }

  async function handleCreateBodyData() {
    try {
      await LivingAppsService.createKoerperdaten(bodyDataForm);
      setOpenBodyDataDialog(false);
      await loadDashboardData();
      // Reset form
      setBodyDataForm({
        datum: format(new Date(), 'yyyy-MM-dd'),
        gewicht_kg: 0,
        kfa_geschaetzt: 0,
      });
    } catch (err) {
      console.error('Error creating body data:', err);
      alert('Fehler beim Erstellen der Körperdaten');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Activity className="w-12 h-12 animate-pulse mx-auto mb-4 text-blue-500" />
          <p className="text-lg text-muted-foreground">Lade Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="max-w-md w-full border-red-200">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <CardTitle className="text-red-700">Fehler</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button onClick={loadDashboardData} variant="outline" className="w-full">
              Erneut versuchen
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!data) return null;

  // Calculate KPIs
  const last7Days = subDays(new Date(), 7);
  const last30Days = subDays(new Date(), 30);

  const recentWorkouts = data.workouts.filter(w =>
    isAfter(new Date(w.fields.datum), last7Days) && !w.fields.rest_day
  );
  const workoutsThisWeek = recentWorkouts.length;

  const recentNutrition = data.ernaehrung.filter(n =>
    isAfter(new Date(n.fields.datum), last7Days)
  );
  const avgCaloriesToday = recentNutrition.length > 0
    ? Math.round(recentNutrition.reduce((sum, n) => sum + (n.fields.kalorien || 0), 0) / 7)
    : 0;
  const avgProteinToday = recentNutrition.length > 0
    ? Math.round(recentNutrition.reduce((sum, n) => sum + (n.fields.protein || 0), 0) / 7)
    : 0;

  const activeGoals = data.ziele.filter(z => z.fields.status === 'aktiv');
  const targetCalories = activeGoals[0]?.fields.taeglich_kalorien || 2500;
  const targetProtein = activeGoals[0]?.fields.taeglich_protein || 150;
  const targetWorkoutsPerWeek = activeGoals[0]?.fields.trainingstage_pro_woche || 4;

  const sortedBodyData = [...data.koerperdaten].sort((a, b) =>
    new Date(b.fields.datum).getTime() - new Date(a.fields.datum).getTime()
  );
  const currentWeight = sortedBodyData[0]?.fields.gewicht_kg;
  const previousWeight = sortedBodyData[1]?.fields.gewicht_kg;
  const weightChange = currentWeight && previousWeight ? currentWeight - previousWeight : 0;

  // Chart data preparation
  const workoutTypesData = Object.entries(
    data.workouts
      .filter(w => isAfter(new Date(w.fields.datum), last30Days) && !w.fields.rest_day)
      .reduce((acc, w) => {
        acc[w.fields.typ] = (acc[w.fields.typ] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const last14DaysWorkouts = [...Array(14)].map((_, i) => {
    const date = subDays(new Date(), 13 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const workout = data.workouts.find(w => w.fields.datum === dateStr);
    return {
      datum: format(date, 'dd.MM', { locale: de }),
      dauer: workout && !workout.fields.rest_day ? workout.fields.dauer_minuten : 0,
      restDay: workout?.fields.rest_day || false,
    };
  });

  const last14DaysNutrition = [...Array(14)].map((_, i) => {
    const date = subDays(new Date(), 13 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const meals = data.ernaehrung.filter(e => e.fields.datum === dateStr);
    const totalCalories = meals.reduce((sum, m) => sum + (m.fields.kalorien || 0), 0);
    const totalProtein = meals.reduce((sum, m) => sum + (m.fields.protein || 0), 0);
    return {
      datum: format(date, 'dd.MM', { locale: de }),
      kalorien: totalCalories,
      protein: totalProtein,
    };
  });

  const weightProgressData = sortedBodyData
    .slice(0, 10)
    .reverse()
    .map(d => ({
      datum: format(new Date(d.fields.datum), 'dd.MM', { locale: de }),
      gewicht: d.fields.gewicht_kg || 0,
      kfa: d.fields.kfa_geschaetzt || 0,
    }));

  // Muscle group distribution from workout logs
  const muscleGroupData = Object.entries(
    data.workoutLogs
      .filter(log => {
        const uebungId = extractRecordId(log.fields.uebung);
        if (!uebungId) return false;
        return true;
      })
      .reduce((acc, log) => {
        const uebungId = extractRecordId(log.fields.uebung);
        if (!uebungId) return acc;
        const uebung = data.uebungen.find(u => u.record_id === uebungId);
        if (uebung) {
          acc[uebung.fields.muskelgruppe] = (acc[uebung.fields.muskelgruppe] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const totalWorkouts = data.workouts.filter(w => !w.fields.rest_day).length;
  const avgWorkoutDuration = totalWorkouts > 0
    ? Math.round(data.workouts.filter(w => !w.fields.rest_day).reduce((sum, w) => sum + (w.fields.dauer_minuten || 0), 0) / totalWorkouts)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
                Fitness & Ernährungs-Tracker
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Dein persönlicher Fortschritt im Überblick
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Dialog open={openWorkoutDialog} onOpenChange={setOpenWorkoutDialog}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Dumbbell className="w-4 h-4" />
                    Workout hinzufügen
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Neues Workout</DialogTitle>
                    <DialogDescription>
                      Erfasse dein Training für heute
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="workout-datum">Datum</Label>
                      <Input
                        id="workout-datum"
                        type="date"
                        value={workoutForm.datum}
                        onChange={(e) => setWorkoutForm({ ...workoutForm, datum: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="workout-typ">Trainingstyp</Label>
                      <Select
                        value={workoutForm.typ}
                        onValueChange={(value) => setWorkoutForm({ ...workoutForm, typ: value as Workout['fields']['typ'] })}
                      >
                        <SelectTrigger id="workout-typ">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="push">Push</SelectItem>
                          <SelectItem value="pull">Pull</SelectItem>
                          <SelectItem value="beine">Beine</SelectItem>
                          <SelectItem value="ganzkoerper">Ganzkörper</SelectItem>
                          <SelectItem value="oberkoerper">Oberkörper</SelectItem>
                          <SelectItem value="unterkoerper">Unterkörper</SelectItem>
                          <SelectItem value="cardio">Cardio</SelectItem>
                          <SelectItem value="sonstiges">Sonstiges</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="workout-dauer">Dauer (Minuten)</Label>
                      <Input
                        id="workout-dauer"
                        type="number"
                        value={workoutForm.dauer_minuten}
                        onChange={(e) => setWorkoutForm({ ...workoutForm, dauer_minuten: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="workout-stimmung">Stimmung</Label>
                      <Select
                        value={workoutForm.stimmung}
                        onValueChange={(value) => setWorkoutForm({ ...workoutForm, stimmung: value as Workout['fields']['stimmung'] })}
                      >
                        <SelectTrigger id="workout-stimmung">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="schlecht">Schlecht</SelectItem>
                          <SelectItem value="okay">Okay</SelectItem>
                          <SelectItem value="gut">Gut</SelectItem>
                          <SelectItem value="brutal">Brutal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setOpenWorkoutDialog(false)}>
                      Abbrechen
                    </Button>
                    <Button onClick={handleCreateWorkout}>
                      Workout speichern
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog open={openNutritionDialog} onOpenChange={setOpenNutritionDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Apple className="w-4 h-4" />
                    Mahlzeit hinzufügen
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Neue Mahlzeit</DialogTitle>
                    <DialogDescription>
                      Tracke deine Ernährung
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="nutrition-datum">Datum</Label>
                      <Input
                        id="nutrition-datum"
                        type="date"
                        value={nutritionForm.datum}
                        onChange={(e) => setNutritionForm({ ...nutritionForm, datum: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="nutrition-typ">Mahlzeitentyp</Label>
                      <Select
                        value={nutritionForm.mahlzeit_typ}
                        onValueChange={(value) => setNutritionForm({ ...nutritionForm, mahlzeit_typ: value as Ernaehrung['fields']['mahlzeit_typ'] })}
                      >
                        <SelectTrigger id="nutrition-typ">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fruehstueck">Frühstück</SelectItem>
                          <SelectItem value="snack">Snack</SelectItem>
                          <SelectItem value="mittagessen">Mittagessen</SelectItem>
                          <SelectItem value="abendessen">Abendessen</SelectItem>
                          <SelectItem value="pre_workout">Pre-Workout</SelectItem>
                          <SelectItem value="post_workout">Post-Workout</SelectItem>
                          <SelectItem value="sonstiges">Sonstiges</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="nutrition-beschreibung">Beschreibung</Label>
                      <Textarea
                        id="nutrition-beschreibung"
                        value={nutritionForm.beschreibung}
                        onChange={(e) => setNutritionForm({ ...nutritionForm, beschreibung: e.target.value })}
                        placeholder="Was hast du gegessen?"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="nutrition-kalorien">Kalorien (kcal)</Label>
                        <Input
                          id="nutrition-kalorien"
                          type="number"
                          value={nutritionForm.kalorien}
                          onChange={(e) => setNutritionForm({ ...nutritionForm, kalorien: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="nutrition-protein">Protein (g)</Label>
                        <Input
                          id="nutrition-protein"
                          type="number"
                          value={nutritionForm.protein}
                          onChange={(e) => setNutritionForm({ ...nutritionForm, protein: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="nutrition-carbs">Kohlenhydrate (g)</Label>
                        <Input
                          id="nutrition-carbs"
                          type="number"
                          value={nutritionForm.carbs}
                          onChange={(e) => setNutritionForm({ ...nutritionForm, carbs: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="nutrition-fett">Fett (g)</Label>
                        <Input
                          id="nutrition-fett"
                          type="number"
                          value={nutritionForm.fett}
                          onChange={(e) => setNutritionForm({ ...nutritionForm, fett: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setOpenNutritionDialog(false)}>
                      Abbrechen
                    </Button>
                    <Button onClick={handleCreateNutrition}>
                      Mahlzeit speichern
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog open={openBodyDataDialog} onOpenChange={setOpenBodyDataDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Körperdaten hinzufügen
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Neue Körperdaten</DialogTitle>
                    <DialogDescription>
                      Tracke deinen Fortschritt
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="body-datum">Datum</Label>
                      <Input
                        id="body-datum"
                        type="date"
                        value={bodyDataForm.datum}
                        onChange={(e) => setBodyDataForm({ ...bodyDataForm, datum: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="body-gewicht">Gewicht (kg)</Label>
                      <Input
                        id="body-gewicht"
                        type="number"
                        step="0.1"
                        value={bodyDataForm.gewicht_kg}
                        onChange={(e) => setBodyDataForm({ ...bodyDataForm, gewicht_kg: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="body-kfa">Körperfettanteil (%)</Label>
                      <Input
                        id="body-kfa"
                        type="number"
                        step="0.1"
                        value={bodyDataForm.kfa_geschaetzt}
                        onChange={(e) => setBodyDataForm({ ...bodyDataForm, kfa_geschaetzt: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setOpenBodyDataDialog(false)}>
                      Abbrechen
                    </Button>
                    <Button onClick={handleCreateBodyData}>
                      Daten speichern
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-blue-500" />
                Workouts diese Woche
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <div className="text-3xl font-bold">{workoutsThisWeek}</div>
                <div className="text-sm text-muted-foreground">/ {targetWorkoutsPerWeek} Ziel</div>
              </div>
              {workoutsThisWeek >= targetWorkoutsPerWeek ? (
                <Badge className="mt-2" variant="default">
                  Ziel erreicht!
                </Badge>
              ) : (
                <Badge className="mt-2" variant="secondary">
                  {targetWorkoutsPerWeek - workoutsThisWeek} noch übrig
                </Badge>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" />
                Ø Kalorien (7 Tage)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <div className="text-3xl font-bold">{avgCaloriesToday}</div>
                <div className="text-sm text-muted-foreground">kcal / Tag</div>
              </div>
              <div className="flex items-center gap-1 mt-2 text-sm">
                {avgCaloriesToday > targetCalories ? (
                  <TrendingUp className="w-4 h-4 text-green-500" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
                <span className={avgCaloriesToday >= targetCalories ? 'text-green-600' : 'text-red-600'}>
                  {Math.abs(avgCaloriesToday - targetCalories)} {avgCaloriesToday >= targetCalories ? 'über' : 'unter'} Ziel
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Apple className="w-4 h-4 text-green-500" />
                Ø Protein (7 Tage)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <div className="text-3xl font-bold">{avgProteinToday}</div>
                <div className="text-sm text-muted-foreground">g / Tag</div>
              </div>
              <div className="flex items-center gap-1 mt-2 text-sm">
                {avgProteinToday >= targetProtein ? (
                  <TrendingUp className="w-4 h-4 text-green-500" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
                <span className={avgProteinToday >= targetProtein ? 'text-green-600' : 'text-red-600'}>
                  {Math.abs(avgProteinToday - targetProtein)} {avgProteinToday >= targetProtein ? 'über' : 'unter'} Ziel
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-500" />
                Aktuelles Gewicht
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <div className="text-3xl font-bold">{currentWeight?.toFixed(1) || '-'}</div>
                <div className="text-sm text-muted-foreground">kg</div>
              </div>
              {weightChange !== 0 && (
                <div className="flex items-center gap-1 mt-2 text-sm">
                  {weightChange > 0 ? (
                    <TrendingUp className="w-4 h-4 text-orange-500" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-green-500" />
                  )}
                  <span className={weightChange > 0 ? 'text-orange-600' : 'text-green-600'}>
                    {weightChange > 0 ? '+' : ''}{weightChange.toFixed(1)} kg
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="overview">Übersicht</TabsTrigger>
            <TabsTrigger value="workouts">Training</TabsTrigger>
            <TabsTrigger value="nutrition">Ernährung</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Workout Duration Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Training (14 Tage)
                  </CardTitle>
                  <CardDescription>Trainingsdauer in Minuten</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={last14DaysWorkouts}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="datum" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="dauer" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Nutrition Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Apple className="w-5 h-5" />
                    Ernährung (14 Tage)
                  </CardTitle>
                  <CardDescription>Kalorien und Protein</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={last14DaysNutrition}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="datum" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Line yAxisId="left" type="monotone" dataKey="kalorien" stroke="#f59e0b" strokeWidth={2} />
                      <Line yAxisId="right" type="monotone" dataKey="protein" stroke="#10b981" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Weight Progress */}
              {weightProgressData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Gewichtsverlauf
                    </CardTitle>
                    <CardDescription>Körpergewicht über Zeit</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={weightProgressData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="datum" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="gewicht" stroke="#8b5cf6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}

              {/* Workout Types Distribution */}
              {workoutTypesData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      Trainingsarten (30 Tage)
                    </CardTitle>
                    <CardDescription>Verteilung der Workouts</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={workoutTypesData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {workoutTypesData.map((_entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Active Goals */}
            {activeGoals.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Aktive Ziele
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {activeGoals.map((goal) => (
                      <div key={goal.record_id} className="border rounded-lg p-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {goal.fields.taeglich_kalorien && (
                            <div>
                              <p className="text-sm text-muted-foreground">Tägliche Kalorien</p>
                              <p className="text-xl font-semibold">{goal.fields.taeglich_kalorien} kcal</p>
                            </div>
                          )}
                          {goal.fields.taeglich_protein && (
                            <div>
                              <p className="text-sm text-muted-foreground">Tägliches Protein</p>
                              <p className="text-xl font-semibold">{goal.fields.taeglich_protein} g</p>
                            </div>
                          )}
                          {goal.fields.trainingstage_pro_woche && (
                            <div>
                              <p className="text-sm text-muted-foreground">Trainingstage/Woche</p>
                              <p className="text-xl font-semibold">{goal.fields.trainingstage_pro_woche}</p>
                            </div>
                          )}
                          {goal.fields.schlaf_ziel_stunden && (
                            <div>
                              <p className="text-sm text-muted-foreground">Schlafziel</p>
                              <p className="text-xl font-semibold">{goal.fields.schlaf_ziel_stunden} h</p>
                            </div>
                          )}
                        </div>
                        {goal.fields.notizen && (
                          <p className="text-sm text-muted-foreground mt-4">{goal.fields.notizen}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="workouts" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Workout Stats */}
              <Card>
                <CardHeader>
                  <CardTitle>Trainingsstatistiken</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Workouts gesamt</span>
                    <span className="text-2xl font-bold">{totalWorkouts}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Ø Dauer</span>
                    <span className="text-2xl font-bold">{avgWorkoutDuration} Min</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Übungen in Datenbank</span>
                    <span className="text-2xl font-bold">{data.uebungen.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Workout-Logs gesamt</span>
                    <span className="text-2xl font-bold">{data.workoutLogs.length}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Muscle Group Distribution */}
              {muscleGroupData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Muskelgruppen-Verteilung</CardTitle>
                    <CardDescription>Anzahl der Sätze pro Muskelgruppe</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={muscleGroupData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={100} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Recent Workouts */}
            <Card>
              <CardHeader>
                <CardTitle>Letzte Workouts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.workouts
                    .slice()
                    .sort((a, b) => new Date(b.fields.datum).getTime() - new Date(a.fields.datum).getTime())
                    .slice(0, 10)
                    .map((workout) => (
                      <div
                        key={workout.record_id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">
                              {format(new Date(workout.fields.datum), 'PPP', { locale: de })}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {workout.fields.rest_day ? 'Ruhetag' : workout.fields.typ}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {!workout.fields.rest_day && (
                            <>
                              <div className="text-right">
                                <p className="text-sm font-medium">{workout.fields.dauer_minuten} Min</p>
                                <Badge variant="secondary" className="text-xs">
                                  {workout.fields.stimmung}
                                </Badge>
                              </div>
                              <ChevronRight className="w-4 h-4 text-muted-foreground" />
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="nutrition" className="space-y-6">
            {/* Today's Nutrition */}
            <Card>
              <CardHeader>
                <CardTitle>Heutige Ernährung</CardTitle>
                <CardDescription>{format(new Date(), 'PPP', { locale: de })}</CardDescription>
              </CardHeader>
              <CardContent>
                {recentNutrition.filter(n => n.fields.datum === format(new Date(), 'yyyy-MM-dd')).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Apple className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Noch keine Mahlzeiten für heute erfasst</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentNutrition
                      .filter(n => n.fields.datum === format(new Date(), 'yyyy-MM-dd'))
                      .map((meal) => (
                        <div
                          key={meal.record_id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{meal.fields.mahlzeit_typ}</p>
                            {meal.fields.beschreibung && (
                              <p className="text-sm text-muted-foreground">{meal.fields.beschreibung}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{meal.fields.kalorien} kcal</p>
                            <p className="text-sm text-muted-foreground">
                              {meal.fields.protein}g P | {meal.fields.carbs}g C | {meal.fields.fett}g F
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Nutrition Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Ernährungs-Übersicht (7 Tage)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="border rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-1">Gesamt Kalorien</p>
                    <p className="text-2xl font-bold">
                      {recentNutrition.reduce((sum, n) => sum + (n.fields.kalorien || 0), 0)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">kcal</p>
                  </div>
                  <div className="border rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-1">Gesamt Protein</p>
                    <p className="text-2xl font-bold">
                      {recentNutrition.reduce((sum, n) => sum + (n.fields.protein || 0), 0)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">g</p>
                  </div>
                  <div className="border rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-1">Gesamt Carbs</p>
                    <p className="text-2xl font-bold">
                      {recentNutrition.reduce((sum, n) => sum + (n.fields.carbs || 0), 0)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">g</p>
                  </div>
                  <div className="border rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-1">Gesamt Fett</p>
                    <p className="text-2xl font-bold">
                      {recentNutrition.reduce((sum, n) => sum + (n.fields.fett || 0), 0)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">g</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
