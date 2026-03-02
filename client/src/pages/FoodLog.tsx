import { useState, useEffect, useRef } from "react";
import { quickActivitiesFoodLog } from "../assets/assets";
import { useAppContext } from "../context/AppContext";
import Button from "../assets/ui/Button";
import Card from "../assets/ui/Card";
import Input from "../assets/ui/Input";
import Select from "../assets/ui/Select";
import {
  PlusIcon,
  SparklesIcon,
  Loader2Icon,
  Trash2Icon,
  UtensilsCrossedIcon,
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../configs/api";

type MealType = "breakfast" | "lunch" | "dinner" | "snack";

type FoodEntry = {
  id: string;
  name: string;
  calories: number;
  mealType: MealType;
  createdAt?: string;
  documentId?: string;
};

type FoodFormData = {
  name: string;
  calories: number | "";
  mealType: MealType | "";
};

const mealTypeOptions = [
  { label: "Breakfast", value: "breakfast" },
  { label: "Lunch", value: "lunch" },
  { label: "Dinner", value: "dinner" },
  { label: "Snack", value: "snack" },
];

const FoodLog = () => {
  const { allFoodLogs, setAllFoodLogs } = useAppContext();

  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<FoodFormData>({
    name: "",
    calories: "",
    mealType: "",
  });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [macros, setMacros] = useState({ carbs: 0, protein: 0, fat: 0 });

  const today = new Date().toISOString().split("T")[0];

  // Load today's entries safely
  const loadEntries = () => {
    const todaysEntries = allFoodLogs.filter((e: FoodEntry) => {
      if (!e.createdAt) return false;
      return e.createdAt.split("T")[0] === today;
    });

    setEntries(todaysEntries);

    // Mock macro calculation based on calories
    const totalCals = todaysEntries.reduce((sum: number, e: FoodEntry) => sum + e.calories, 0);
    setMacros({
      carbs: Math.round((totalCals * 0.4) / 4),
      protein: Math.round((totalCals * 0.3) / 4),
      fat: Math.round((totalCals * 0.3) / 9),
    });
  };

  useEffect(() => {
    loadEntries();
  }, [allFoodLogs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.calories || !formData.mealType) {
      return toast.error("Please fill all fields");
    }

    try {
      const { data } = await api.post('/api/food-logs', {
        data: {
          ...formData,
          calories: Number(formData.calories),
        },
      });

      setAllFoodLogs((prev: FoodEntry[]) => [...prev, data]);

      setFormData({
        name: "",
        calories: "",
        mealType: "",
      });

      setShowForm(false);
      toast.success(`Successfully added ${formData.name}`);
    } catch (error: any) {
      toast.error(error?.message || "Failed to add food");
    }
  };

  const handleDelete = async (documentId?: string) => {
    if (!documentId) return;

    try {
      const isConfirmed = window.confirm(
        "Are you sure you want to delete this entry?"
      );
      if (!isConfirmed) return;

      await api.delete(`/api/food-logs/${documentId}`);

      setAllFoodLogs((prev: FoodEntry[]) =>
        prev.filter((e) => e.documentId !== documentId)
      );

      toast.success("Entry deleted");
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete food");
    }
  };

  const handleImageChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("image", file)
    try {
      const { data } = await api.post('/api/image-analysis', formData);
      const result = data.result;
      let mealType = '';

      const hour = new Date().getHours()

      if (hour >= 0 && hour < 12) { mealType = 'breakfast'; }
      else if (hour >= 12 && hour < 16) { mealType = 'lunch'; }
      else if (hour >= 16 && hour < 18) { mealType = 'snack'; }
      else { mealType = 'dinner'; }

      if (!mealType || !result.name || !result.calories) {
        return toast.error("Missing data")
      }

      // Save the result to the database 
      const { data: newEntryResponse } = await api.post('/api/food-logs', { data: { name: result.name, calories: result.calories, mealType } });
      const newEntry = newEntryResponse.data || newEntryResponse;
      setAllFoodLogs((prev: FoodEntry[]) => [...prev, newEntry]);
      toast.success(`Added ${newEntry.name} (${newEntry.calories} kcal)`);

      //reset input
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to analyze image")
    } finally {
      setLoading(false)
    }
  };

  const totalCalories = entries.reduce(
    (sum, e) => sum + e.calories,
    0
  );

  // FIXED groupedEntries (Type-safe)
  const groupedEntries = entries.reduce<
    Partial<Record<MealType, FoodEntry[]>>
  >((acc, entry) => {
    if (!acc[entry.mealType]) {
      acc[entry.mealType] = [];
    }
    acc[entry.mealType]!.push(entry);
    return acc;
  }, {});

  useEffect(() => {
    loadEntries();
  }, [allFoodLogs]);

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            📓 Food Log
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track your daily intake
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Today's Total
          </p>
          <p className="text-emerald-500 font-bold text-xl">
            {totalCalories} kcal
          </p>
        </div>
      </div>

      {/* Macros */}
      <div className="px-4 mt-6">
        <Card className="p-4 shadow-sm border-none dark:bg-slate-900">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm">Macronutrients</h3>
            <span className="text-xs text-slate-500">Estimates</span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="text-center p-3 rounded-xl bg-orange-50 dark:bg-orange-900/10">
              <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 mb-1">Carbs</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">{macros.carbs}g</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-blue-50 dark:bg-blue-900/10">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">Protein</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">{macros.protein}g</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-yellow-50 dark:bg-yellow-900/10">
              <p className="text-xs font-semibold text-yellow-600 dark:text-yellow-400 mb-1">Fat</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">{macros.fat}g</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/10">
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">Fiber</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">{Math.round(macros.carbs * 0.15)}g</p>
            </div>
          </div>
        </Card>
      </div>

      {!showForm && (

        <div className="mt-4 px-4 space-y-4">
          <Card className="p-4 border-none shadow-sm dark:bg-slate-900">
            <h3 className="text-xs font-semibold mb-3 text-slate-800 dark:text-slate-200">Quick Add</h3>
            <div className="flex flex-wrap gap-2">
              {quickActivitiesFoodLog.map((act) => (
                <button
                  key={act.name}
                  onClick={() => {
                    setFormData({ ...formData, mealType: act.name as MealType });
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
            Add Food Entry
          </Button>

          <Button
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white dark:text-slate-900 font-semibold py-3 flex items-center justify-center rounded-lg transition-colors border-none"
            onClick={() => inputRef.current?.click()}
          >
            <SparklesIcon className="size-4 flex-shrink-0 mr-2" />
            AI Food Snap
          </Button>

          <input
            type="file"
            accept="image/*"
            hidden
            ref={inputRef}
            onChange={handleImageChange}
          />
        </div>
      )}

      {/* Form */}
      {showForm && (
        <Card className="mt-6 p-6">
          <h3 className="font-semibold mb-4">New Food Entry</h3>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input
              label="Food Name"
              value={formData.name}
              onChange={(v) =>
                setFormData({ ...formData, name: String(v) })
              }
              required
            />

            <Input
              label="Calories"
              type="number"
              value={formData.calories}
              onChange={(v) =>
                setFormData({
                  ...formData,
                  calories: v === "" ? "" : Number(v),
                })
              }
              min={1}
              required
            />

            <Select
              label="Meal Type"
              value={formData.mealType}
              onChange={(v) =>
                setFormData({
                  ...formData,
                  mealType: v as MealType,
                })
              }
              options={mealTypeOptions}
              required
            />

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  setShowForm(false);
                  setFormData({
                    name: "",
                    calories: "",
                    mealType: "",
                  });
                }}
              >
                Cancel
              </Button>

              <Button type="submit" className="flex-1">
                Add Entry
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Entries */}
      <div className="space-y-6 mt-6">
        {entries.length === 0 ? (
          <Card className="text-center py-12 px-4 shadow-sm border-none dark:bg-slate-900 flex flex-col items-center justify-center h-48 mx-4">
            <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-3 text-slate-400 dark:text-slate-500">
              <UtensilsCrossedIcon className="size-5" />
            </div>
            <h3 className="font-semibold mb-1 text-sm text-slate-800 dark:text-slate-200">No food logged today</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Start tracking your meals to stay on target</p>
          </Card>
        ) : (
          (["breakfast", "lunch", "dinner", "snack"] as MealType[]).map(
            (mealType) => {
              const mealEntries = groupedEntries[mealType];
              if (!mealEntries) return null;

              const mealCalories = mealEntries.reduce(
                (sum, e) => sum + e.calories,
                0
              );

              return (
                <Card key={mealType} className="p-4">
                  <h3 className="font-semibold capitalize mb-2">
                    {mealType === "breakfast" ? "🌅 " : mealType === "lunch" ? "☀️ " : mealType === "dinner" ? "🌙 " : "🍪 "}
                    {mealType} ({mealCalories} kcal)
                  </h3>

                  {mealEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex justify-between items-center py-2 border-b last:border-none"
                    >
                      <div>
                        <p className="font-medium">
                          🍽️ {entry.name}
                        </p>
                        <p className="text-sm text-slate-500">
                          {entry.calories} kcal
                        </p>
                      </div>

                      <Button
                        variant="danger"
                        onClick={() =>
                          handleDelete(entry.documentId)
                        }
                      >
                        <Trash2Icon className="size-4 text-red-500" />
                      </Button>
                    </div>
                  ))}
                </Card>
              );
            }
          )
        )}
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center">
          <Loader2Icon className="size-8 animate-spin text-white" />
        </div>
      )}
    </div>
  );
};

export default FoodLog;