import { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { useTheme } from "../context/ThemeContext";
import Card from "../assets/ui/Card";
import Button from "../assets/ui/Button";
import Select from "../assets/ui/Select";
import { User, Calendar, Scale, Target, MoonIcon, SunIcon, LogOutIcon, Activity } from "lucide-react";
import { toast } from "react-hot-toast";

type ProfileFormData = {
  age: number;
  weight: number;
  height: number;
  goal: "lose" | "maintain" | "gain";
  dailyCalorieIntake: number;
  dailyCalorieBurn: number;
  bodyFatPercentage: number;
  activityLevel: "sedentary" | "light" | "active" | "very_active";
};



const goalOptions = [
  { label: "Lose Weight", value: "lose" },
  { label: "Maintain Weight", value: "maintain" },
  { label: "Gain Weight", value: "gain" },
];

const goalLabels: Record<"lose" | "maintain" | "gain", string> = {
  lose: "Lose Weight",
  maintain: "Maintain Weight",
  gain: "Gain Weight",
};

const Profile = () => {
  const { user, logout, fetchUser, updateUser, allFoodLogs, allActivityLogs } =
    useAppContext();

  const { theme, toggleTheme } = useTheme();

  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState<ProfileFormData>({
    age: 0,
    weight: 0,
    height: 0,
    goal: "maintain",
    dailyCalorieIntake: 2000,
    dailyCalorieBurn: 400,
    bodyFatPercentage: 15.0,
    activityLevel: "light",
  });

  const fetchUserData = () => {
    if (user) {
      setFormData({
        age: user.age || 0,
        weight: user.weight || 0,
        height: user.height || 0,
        goal: user.goal || "maintain",
        dailyCalorieIntake: user.dailyCalorieIntake || 2000,
        dailyCalorieBurn: user.dailyCalorieBurn || 400,
        bodyFatPercentage: user.bodyFatPercentage || 15.0,
        activityLevel: user.activityLevel || "light",
      });
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [user]);

  const handleSave = async () => {
    try {
      await updateUser(formData)
      await fetchUser(user?.token || "");

      toast.success("Profile updated successfully");
      setIsEditing(false);
    } catch (error: any) {
      toast.error(error?.message || "Failed to update profile");
    }
  };

  const getStats = () => {
    const totalFoodEntries = allFoodLogs?.length || 0;
    const totalActivities = allActivityLogs?.length || 0;
    return { totalFoodEntries, totalActivities };
  };

  const stats = getStats();

  if (!user) return null;

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          👤 Profile
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Manage your settings
        </p>
      </div>

      <div className="profile-content grid lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="size-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
              <User className="size-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
                Your Profile
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs">
                Member since{" "}
                {new Date(user.createdAt || "").toLocaleDateString()}
              </p>
            </div>
          </div>

          {isEditing ? (
            <div className="space-y-4">
              <input
                type="number"
                className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-4"
                value={formData.age || ""}
                onChange={(e) =>
                  setFormData({ ...formData, age: Number(e.target.value) })
                }
                placeholder="Age"
                min={13}
                max={120}
              />

              <input
                type="number"
                className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-4"
                value={formData.weight || ""}
                onChange={(e) =>
                  setFormData({ ...formData, weight: Number(e.target.value) })
                }
                placeholder="Weight (kg)"
                min={20}
                max={300}
              />

              <input
                type="number"
                className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-4"
                value={formData.height || ""}
                onChange={(e) =>
                  setFormData({ ...formData, height: Number(e.target.value) })
                }
                placeholder="Height (cm)"
                min={100}
                max={250}
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Body Fat %</label>
                <input
                  type="number"
                  value={formData.bodyFatPercentage}
                  onChange={(e) =>
                    setFormData({ ...formData, bodyFatPercentage: Number(e.target.value) })
                  }
                  step={0.1}
                  min={3}
                  max={60}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <Select
                label="Fitness Goal"
                value={formData.goal}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    goal: v as "lose" | "maintain" | "gain",
                  })
                }
                options={goalOptions}
              />

              <Select
                label="Activity Level"
                value={formData.activityLevel}
                onChange={(v) =>
                  setFormData({
                    ...formData,
                    activityLevel: v as "sedentary" | "light" | "active" | "very_active",
                  })
                }
                options={[
                  { label: "Sedentary", value: "sedentary" },
                  { label: "Lightly Active", value: "light" },
                  { label: "Active", value: "active" },
                  { label: "Very Active", value: "very_active" },
                ]}
              />

              <div className="flex gap-3 pt-2">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    setIsEditing(false);
                    fetchUserData();
                  }}
                >
                  Cancel
                </Button>

                <Button onClick={handleSave} className="flex-1">
                  Save Changes
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <Calendar className="size-5 text-blue-500" />
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Age
                    </p>
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {user.age}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <Scale className="size-5 text-purple-500" />
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Weight
                    </p>
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {user.weight} kg
                    </p>
                  </div>
                </div>

                {user.height && user.height !== 0 && (
                  <div className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <User className="size-5 text-green-500" />
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Height
                      </p>
                      <p className="font-semibold text-slate-800 dark:text-white">
                        {user.height} cm
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <Activity className="size-5 text-rose-500" />
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Body Fat
                    </p>
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {formData.bodyFatPercentage}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <Target className="size-5 text-orange-500" />
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Goal
                    </p>
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {goalLabels[(user.goal ?? "maintain") as "lose" | "maintain" | "gain"]}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <Activity className="size-5 text-indigo-500" />
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Activity Level
                    </p>
                    <p className="font-semibold text-slate-800 dark:text-white capitalize">
                      {formData.activityLevel.replace("_", " ")}
                    </p>
                  </div>
                </div>
              </div>

              <Button
                variant="secondary"
                onClick={() => setIsEditing(true)}
                className="w-full mt-4"
              >
                Edit Profile
              </Button>
            </>
          )}
        </Card>

        {/* Right Column */}
        <div className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold text-slate-800 dark:text-white mb-4">
              Your Stats
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-xl">
                <p className="text-2xl font-bold text-emerald-600">
                  {stats.totalFoodEntries}
                </p>
                <p className="text-sm text-slate-500">Food Entries</p>
              </div>

              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl">
                <p className="text-2xl font-bold text-blue-600">
                  {stats.totalActivities}
                </p>
                <p className="text-sm text-slate-500">Activities</p>
              </div>
            </div>
          </Card>

          <Button
            variant="secondary"
            onClick={toggleTheme}
            className="w-full"
          >
            {theme === "light" ? (
              <MoonIcon className="size-5" />
            ) : (
              <SunIcon className="size-5" />
            )}
            {theme === "light" ? "Dark Mode" : "Light Mode"}
          </Button>

          <Button
            variant="danger"
            onClick={logout}
            className="w-full"
          >
            <LogOutIcon className="size-4" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Profile;