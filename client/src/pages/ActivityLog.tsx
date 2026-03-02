import { useState, useEffect } from "react";
import { quickActivities } from "../assets/assets";
import { useAppContext } from "../context/AppContext";
import type { ActivityEntry } from "../assets/types";
import Button from "../assets/ui/Button";
import Card from "../assets/ui/Card";
import Input from "../assets/ui/Input";
import { Trash2Icon, PlusIcon, DumbbellIcon, Activity } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../configs/api";

const ActivityLog = () => {
  const { allActivityLogs, setAllActivityLogs } = useAppContext();

  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [stepCount, setStepCount] = useState(0);
  const DAILY_STEP_GOAL = 10000;
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    duration: 0,
    calories: 0,
  });

  const today = new Date().toISOString().split("T")[0];

  // Load today's activities
  useEffect(() => {
    const todaysActivities = allActivityLogs.filter(
      (a: ActivityEntry) =>
        a.createdAt?.split("T")[0] === today
    );

    setActivities(todaysActivities);
  }, [allActivityLogs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || formData.duration <= 0) {
      toast.error("Please enter valid data");
      return;
    }

    try {
      const { data } = await api.post('/api/activity-logs', {
        data: formData,
      });

      setAllActivityLogs((prev: ActivityEntry[]) => [
        ...prev,
        data,
      ]);

      setFormData({
        name: "",
        duration: 0,
        calories: 0,
      });

      setShowForm(false);
      toast.success(`Successfully added activity: ${data.name}`);
    } catch (error: any) {
      toast.error(error?.message || "Failed to add activity");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/activity-logs/${id}`);

      setAllActivityLogs((prev: ActivityEntry[]) =>
        prev.filter((a) => a.id !== id)
      );

      toast.success("Activity deleted");
    } catch (error: any) {
      toast.error(error?.message || "Delete failed");
    }
  };

  const totalMinutes = activities.reduce(
    (sum, a) => sum + a.duration,
    0
  );

  return (
    <div className="page-container">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            🏃 Activity Log
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track your workouts
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Active Today
          </p>
          <p className="text-emerald-500 font-bold text-xl">
            {totalMinutes} min
          </p>
        </div>
      </div>

      {/* Step Tracker */}
      <div className="px-4 mt-6">
        <Card className="p-4 shadow-sm border-none dark:bg-slate-900 flex items-center gap-4">
          <div className="h-14 w-14 rounded-full border-4 border-emerald-100 flex items-center justify-center relative overflow-hidden">
            <div className="absolute bottom-0 w-full bg-emerald-500 transition-all duration-1000" style={{ height: `${Math.min((stepCount / DAILY_STEP_GOAL) * 100, 100)}%`, opacity: 0.2 }} />
            <span className="text-2xl z-10">👟</span>
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-end mb-1">
              <p className="text-xl font-bold text-slate-800 dark:text-white">{stepCount.toLocaleString()} <span className="text-xs font-normal text-slate-500">steps</span></p>
              <p className="text-xs text-emerald-500 font-medium">{Math.round((stepCount / DAILY_STEP_GOAL) * 100)}% of goal</p>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min((stepCount / DAILY_STEP_GOAL) * 100, 100)}%` }}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <button onClick={() => setStepCount(s => s + 500)} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">+</button>
            <button onClick={() => setStepCount(s => Math.max(0, s - 500))} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">-</button>
          </div>
        </Card>
      </div>

      {/* Recovery Status / Readiness Score */}
      <div className="px-4 mt-4">
        <Card className="p-5 shadow-lg border-none bg-gradient-to-br from-indigo-500 to-purple-600 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 opacity-10">
            <Activity className="w-32 h-32 text-white" />
          </div>
          <div className="relative z-10 text-white flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full border-4 border-indigo-200 flex items-center justify-center text-lg font-bold">
                92
              </div>
              <div>
                <p className="text-[10px] text-indigo-100 uppercase tracking-widest font-bold mb-0.5">Readiness Score</p>
                <p className="text-xl font-bold">Optimal 🔋</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-indigo-100 mb-0.5 uppercase tracking-wider">Suggested Activity</p>
              <p className="font-base text-sm bg-white/20 px-2 py-0.5 rounded pl-2 backdrop-blur-sm">High Intensity</p>
            </div>
          </div>
        </Card>
      </div>

      {!showForm && (
        <div className="mt-4 px-4 space-y-4">
          <Card className="p-4 border-none shadow-sm dark:bg-slate-900">
            <h3 className="text-xs font-semibold mb-3 text-slate-800 dark:text-slate-200">Quick Add</h3>
            <div className="flex flex-wrap gap-2">
              {quickActivities.map((act) => (
                <button
                  key={act.name}
                  onClick={() => {
                    setFormData({ ...formData, name: act.name, duration: 30, calories: act.rate * 30 });
                    setShowForm(true);
                  }}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors border border-transparent dark:border-slate-700/50"
                  type="button"
                >
                  <span className="text-sm">{act.emoji}</span>
                  <span className="font-medium tracking-wide">{act.name}</span>
                </button>
              ))}
            </div>
          </Card>

          <Button
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white dark:text-slate-900 font-semibold py-3 flex items-center justify-center rounded-lg transition-colors border-none"
            onClick={() => setShowForm(true)}
          >
            <PlusIcon className="size-4 flex-shrink-0 mr-2" />
            Add Custom Activity
          </Button>
        </div>
      )}

      {showForm && (
        <Card className="mt-4 p-6">
          <form
            className="space-y-4"
            onSubmit={handleSubmit}
          >
            <Input
              label="Activity Name"
              value={formData.name}
              onChange={(v) =>
                setFormData({
                  ...formData,
                  name: String(v),
                })
              }
              required
            />

            <Input
              label="Duration (minutes)"
              type="number"
              value={formData.duration}
              onChange={(v) =>
                setFormData({
                  ...formData,
                  duration: Number(v),
                })
              }
              min={1}
              required
            />

            <Input
              label="Calories Burned"
              type="number"
              value={formData.calories}
              onChange={(v) =>
                setFormData({
                  ...formData,
                  calories: Number(v),
                })
              }
              min={0}
              required
            />

            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                className="flex-1"
              >
                Add
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="mt-6 space-y-3">
        {activities.length === 0 ? (
          <Card className="text-center py-12 px-4 shadow-sm border-none dark:bg-slate-900 flex flex-col items-center justify-center h-48 mx-4">
            <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-3 text-slate-400 dark:text-slate-500">
              <DumbbellIcon className="size-5" />
            </div>
            <h3 className="font-semibold mb-1 text-sm text-slate-800 dark:text-slate-200">No activities logged today</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Start moving and track your progress</p>
          </Card>
        ) : (
          activities.map((activity) => (
            <Card
              key={activity.id}
              className="flex justify-between items-center p-4"
            >
              <div>
                <p className="font-semibold">
                  ⚡ {activity.name}
                </p>
                <p className="text-sm text-slate-500">
                  {activity.duration} min •{" "}
                  {activity.calories} kcal
                </p>
              </div>

              <Button
                variant="danger"
                onClick={() =>
                  handleDelete(activity.id)
                }
              >
                <Trash2Icon className="size-4 text-red-500" />
              </Button>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityLog;