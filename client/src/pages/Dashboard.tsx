import { useState, useEffect } from "react";
import { getMotivationalMessage } from "../assets/assets";
import { useAppContext } from "../context/AppContext";
import ProgressBar from "../assets/ui/ProgressBar";
import Card from "../assets/ui/Card";
import {
  ZapIcon,
  FlameIcon,
  Activity,


  HamburgerIcon,
  DropletIcon,
  MoonIcon,
  HeartIcon
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const weeklyData = [
  { name: "Sun", intake: 2200, burn: 1800 },
  { name: "Mon", intake: 2400, burn: 2100 },
  { name: "Tue", intake: 2100, burn: 2300 },
  { name: "Wed", intake: 2600, burn: 1900 },
  { name: "Thu", intake: 2300, burn: 2400 },
  { name: "Fri", intake: 2500, burn: 2000 },
  { name: "Sat", intake: 2150, burn: 2500 },
];

interface FoodEntry {
  id: string;
  calories: number;
  createdAt?: string;
}

interface ActivityEntry {
  id: string;
  duration: number;
  calories?: number;
  createdAt?: string;
}

const Dashboard = () => {
  const { user, allActivityLogs, allFoodLogs } = useAppContext();

  const [todayFood, setTodayFood] = useState<FoodEntry[]>([]);
  const [todayActivities, setTodayActivities] = useState<ActivityEntry[]>([]);
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [sleepHours, setSleepHours] = useState(7.5);

  const DAILY_CALORIE_LIMIT: number = user?.dailyCalorieIntake || 2000;

  const loadUserData = () => {
    const today = new Date().toISOString().split("T")[0];

    const foodData = allFoodLogs.filter(
      (f: FoodEntry) => f.createdAt?.split("T")[0] === today
    );
    setTodayFood(foodData);

    const activityData = allActivityLogs.filter(
      (a: ActivityEntry) => a.createdAt?.split("T")[0] === today
    );
    setTodayActivities(activityData);
  };

  useEffect(() => {
    loadUserData();
  }, [allActivityLogs, allFoodLogs]);

  const totalCalories = todayFood.reduce(
    (sum, item) => sum + item.calories,
    0
  );

  const totalActiveMinutes = todayActivities.reduce(
    (sum, item) => sum + item.duration,
    0
  );

  const totalBurned = todayActivities.reduce(
    (sum, item) => sum + (item.calories || 0),
    0
  );

  const remainingCalories = DAILY_CALORIE_LIMIT - totalCalories;

  const motivation = getMotivationalMessage(
    totalCalories,
    totalActiveMinutes,
    DAILY_CALORIE_LIMIT
  );

  return (
    <div className="page-container">
      {/* Header */}
      <div className="dashboard-header">
        <p className="text-emerald-100 text-sm font-medium">
          Welcome back
        </p>

        <h1 className="text-2xl font-bold mt-1">
          🏠 👋 Hi there! {user?.username}
        </h1>

        <div className="mt-6 bg-white/20 backdrop-blur-sm rounded-2xl p-4 flex justify-between items-center border border-white/10 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{motivation.emoji}</span>
            <p className="text-white font-medium">
              {motivation.text}
            </p>
          </div>
          <div className="bg-white/20 p-2 px-3 rounded-xl flex flex-col items-center border border-white/20 shadow-inner">
            <span className="text-xl -mt-1 drop-shadow-md">🔥</span>
            <span className="text-white font-bold text-sm tracking-wide">3</span>
            <span className="text-white/80 text-[10px] uppercase font-bold tracking-wider">Streak</span>
          </div>
        </div>
      </div>

      {/* Calories Card */}
      <div className="dashboard-grid">
        <Card className="shadow-lg col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
                <HamburgerIcon className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="text-sm text-slate-500">
                  🍽️ Calories Consumed
                </p>
                <p className="text-2xl font-bold text-slate-800 dark:text-white">
                  {totalCalories}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm text-slate-500">Limit</p>
              <p className="text-2xl font-bold">
                {DAILY_CALORIE_LIMIT}
              </p>
            </div>
          </div>

          <ProgressBar
            value={totalCalories}
            max={DAILY_CALORIE_LIMIT}
          />

          <div className="mt-4 flex justify-between items-center">
            <div
              className={`px-3 py-1.5 rounded-lg ${remainingCalories >= 0
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
                }`}
            >
              <span className="text-sm font-medium">
                {remainingCalories >= 0
                  ? `${remainingCalories} kcal remaining`
                  : `${Math.abs(remainingCalories)} kcal over`}
              </span>
            </div>

            <span className="text-sm text-slate-400">
              {Math.round(
                (totalCalories / DAILY_CALORIE_LIMIT) * 100
              )}
              %
            </span>
          </div>
        </Card>

        {/* Burned Calories Card */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <FlameIcon className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                🔥 Calories Burned
              </p>
              <p className="text-2xl font-bold">
                {totalBurned}
              </p>
            </div>
          </div>

          <ProgressBar
            value={totalBurned}
            max={user?.dailyCalorieBurn || 400}
          />
        </Card>

        {/* Active Minutes */}
        <Card>
          <div className="flex items-center gap-3">
            <Activity className="w-6 h-6 text-blue-500" />
            <div>
              <p className="text-sm text-slate-500">🏃 Active</p>
              <p className="text-2xl font-bold">
                {totalActiveMinutes}
              </p>
              <p className="text-sm text-slate-400">
                minutes today
              </p>
            </div>
          </div>
        </Card>

        {/* Workouts */}
        <Card>
          <div className="flex items-center gap-3">
            <ZapIcon className="w-6 h-6 text-purple-500" />
            <div>
              <p className="text-sm text-slate-500">
                ⚡ Workouts
              </p>
              <p className="text-2xl font-bold">
                {todayActivities.length}
              </p>
              <p className="text-sm text-slate-400">
                activities logged
              </p>
            </div>
          </div>
        </Card>

        {/* Your Goal Card */}
        <Card className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <span className="text-xl">📈</span>
            </div>
            <div>
              <p className="text-xs text-slate-500">Your Goal</p>
              <p className="text-sm font-bold">💪 {user?.goal === "maintain" ? "Maintain Weight" : user?.goal === "gain" ? "Gain Muscle" : "Lose Weight"}</p>
            </div>
          </div>
        </Card>

        {/* Resting Heart Rate */}
        <Card className="col-span-2 lg:col-span-1 border-none shadow-sm relative overflow-hidden bg-gradient-to-br from-rose-500 to-rose-600">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 text-white/10">
            <HeartIcon className="w-24 h-24" />
          </div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <p className="text-xs text-rose-100 font-medium mb-1 uppercase tracking-wider">Resting Heart Rate</p>
              <div className="flex items-end gap-1.5">
                <p className="text-3xl font-bold text-white">{(user as any)?.restingHeartRate || 68}</p>
                <p className="text-sm text-rose-100 mb-1 font-medium">bpm</p>
              </div>
            </div>
            <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm animate-pulse">
              <HeartIcon className="w-5 h-5 text-white animate-bounce" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/20 relative z-10 flex justify-between items-center">
            <span className="text-xs text-rose-100">Excellent Range</span>
            <span className="text-xs font-semibold text-white">60-70 bpm</span>
          </div>
        </Card>

        {/* Body Metrics */}
        <Card className="col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
              <span className="text-xl">⚖️</span>
            </div>
            <div>
              <p className="text-sm font-bold">Body Metrics</p>
              <p className="text-xs text-slate-500">Your stats</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2 text-slate-400"><span className="text-lg">⚙️</span> Weight</div>
              <span className="font-medium">{user?.weight || 0} kg</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2 text-slate-400"><span className="text-lg">📏</span> Height</div>
              <span className="font-medium">{user?.height || 0} cm</span>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700/50">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-500">BMI</span>
                <span className="text-red-400 font-bold">
                  {user?.height ? (user.weight / ((user.height / 100) * (user.height / 100))).toFixed(1) : "0.0"}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full flex gap-1 mt-2 overflow-hidden bg-slate-200 dark:bg-slate-800">
                <div className="bg-blue-500 h-full w-[18.5%]"></div>
                <div className="bg-emerald-500 h-full w-[25%]"></div>
                <div className="bg-orange-500 h-full w-[30%]"></div>
                <div className="bg-red-500 h-full flex-1"></div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>18.5</span>
                <span>25</span>
                <span>30</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Today's Summary */}
        <Card className="col-span-2">
          <h3 className="font-bold text-sm mb-4">Today's Summary</h3>
          <div className="space-y-4 text-sm">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-700/50">
              <span className="text-slate-500 dark:text-slate-400">Meals logged</span>
              <span className="font-medium">{todayFood.length}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-700/50">
              <span className="text-slate-500 dark:text-slate-400">Total calories</span>
              <span className="font-medium">{totalCalories} kcal</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Active time</span>
              <span className="font-medium">{totalActiveMinutes} min</span>
            </div>
          </div>
        </Card>

        {/* This Week's Progress */}
        <Card className="col-span-2 shadow-lg border-none mt-2 dark:bg-slate-900 pb-2">
          <h3 className="font-bold text-sm mb-6">This Week's Progress</h3>
          <div className="h-48 w-full -ml-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIntake" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorBurn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="intake"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorIntake)"
                />
                <Area
                  type="monotone"
                  dataKey="burn"
                  stroke="#f97316"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorBurn)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-orange-500"></div>
              <span className="text-orange-500">Burn</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
              <span className="text-emerald-500">Intake</span>
            </div>
          </div>
        </Card>

        {/* Water Tracking */}
        <Card className="col-span-2 lg:col-span-1 shadow-lg border-none mt-2">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                <DropletIcon className="w-5 h-5 text-blue-500" />
              </div>
              <h3 className="font-bold text-sm">Water Intake</h3>
            </div>
            <span className="text-sm font-semibold text-blue-500">{waterGlasses} / 8 glasses</span>
          </div>

          <div className="flex justify-between items-center gap-2 mb-2">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                onClick={() => setWaterGlasses(i + 1)}
                className={`flex-1 h-12 rounded-lg cursor-pointer transition-all ${i < waterGlasses
                  ? "bg-blue-500 shadow-md shadow-blue-500/20"
                  : "bg-slate-100 dark:bg-slate-800"
                  }`}
              />
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2 text-center">Tap to track your daily hydration goal</p>
        </Card>

        {/* Sleep Tracking */}
        <Card className="col-span-2 lg:col-span-1 shadow-lg border-none mt-2">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
                <MoonIcon className="w-5 h-5 text-indigo-500" />
              </div>
              <h3 className="font-bold text-sm">Sleep Quality</h3>
            </div>
            <span className="text-sm font-semibold text-indigo-500">{sleepHours}h / 8h</span>
          </div>

          <div className="space-y-4">
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min((sleepHours / 8) * 100, 100)}%` }}
              />
            </div>

            <div className="flex justify-between items-center gap-2">
              <button
                onClick={() => setSleepHours(Math.max(0, sleepHours - 0.5))}
                className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                type="button"
              >
                -
              </button>
              <div className="text-center">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Last Night</p>
              </div>
              <button
                onClick={() => setSleepHours(Math.min(12, sleepHours + 0.5))}
                className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/40 flex flex-col items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition"
                type="button"
              >
                +
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

