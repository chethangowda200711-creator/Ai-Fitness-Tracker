import { useState } from "react"
import { Toaster, toast } from "react-hot-toast"
import { useAppContext } from "../context/AppContext"
import type { ProfileFormData } from "../assets/types"
import { ArrowRight, ArrowLeft, User, Ruler, Target, PersonStanding as PersonStandingIcon } from "lucide-react"
import Slider from "../assets/ui/Slider"
import ProgressBar from "../components/ProgressBar"
import { goalOptions } from "../assets/assets"

type GoalType = "lose" | "maintain" | "gain";

const Onboarding = () => {
  const totalSteps = 3
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)

  const { setOnboardingCompleted, fetchUser, updateUser } = useAppContext()

  const [formData, setFormData] = useState<ProfileFormData>({
    age: 0,
    weight: 0,
    height: 0,
    goal: "maintain" as GoalType,
    dailyCalorieIntake: 2000,
    dailyCalorieBurn: 400
  })

  const updateField = <K extends keyof ProfileFormData>(
    field: K,
    value: ProfileFormData[K]
  ) => {
    setFormData((prev: ProfileFormData) => ({
      ...prev,
      [field]: value
    }))
  }

  const validateStep = () => {
    if (step === 1) {
      if (!formData.age || isNaN(formData.age) || formData.age < 13 || formData.age > 120) {
        toast.error("Valid age is required (13–120)")
        return false
      }
    }
    if (step === 2) {
      if (!formData.weight || formData.weight <= 0 || formData.weight > 400) {
        toast.error("Valid weight is required")
        return false
      }
      if (!formData.height || formData.height <= 0 || formData.height > 250) {
        toast.error("Valid height is required")
        return false
      }
    }
    return true
  }

  const handleNext = async () => {
    if (loading) return
    if (!validateStep()) return

    if (step < totalSteps) {
      setStep((prev) => prev + 1)
      return
    }

    try {
      setLoading(true)
      await updateUser(formData)
      await setOnboardingCompleted(true)
      await fetchUser()
      toast.success("Profile updated successfully")
    } catch (error) {
      console.error(error)
      toast.error("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center p-6 transition-colors duration-300">
      <Toaster />

      {/* Header Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="size-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <PersonStandingIcon className="size-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          FitTrack
        </h1>
      </div>

      <div className="w-full max-w-lg">
        <ProgressBar currentStep={step} totalSteps={totalSteps} />

        <div className="text-center mb-10">
          <p className="text-emerald-500 font-medium text-sm mb-2">Step {step} of {totalSteps}</p>
          {step === 1 && (
            <>
              <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">How old are you?</h2>
              <p className="text-slate-500 dark:text-slate-400">This helps us calculate your needs</p>
            </>
          )}
          {step === 2 && (
            <>
              <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Your measurements</h2>
              <p className="text-slate-500 dark:text-slate-400">Help us track your progress</p>
            </>
          )}
          {step === 3 && (
            <>
              <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">What's your goal?</h2>
              <p className="text-slate-500 dark:text-slate-400">We'll tailor your experience</p>
            </>
          )}
        </div>

        <div className="space-y-8 min-h-[320px]">
          {/* STEP 1: AGE */}
          {step === 1 && (
            <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="size-16 rounded-2xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center mb-6">
                <User className="size-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="w-full relative">
                <label className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 block">Age <span className="text-rose-500">*</span></label>
                <input
                  type="number"
                  min={13}
                  max={120}
                  value={formData.age || ""}
                  onChange={(e) => updateField("age", Number(e.target.value))}
                  placeholder="0"
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-transparent focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800 text-2xl font-semibold text-slate-800 dark:text-white focus:outline-none transition-all duration-200"
                />
              </div>
            </div>
          )}

          {/* STEP 2: MEASUREMENTS */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-center mb-4">
                <div className="size-16 rounded-2xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center">
                  <Ruler className="size-8 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 block">Weight (kg) <span className="text-rose-500">*</span></label>
                  <input
                    type="number"
                    min={20}
                    max={400}
                    value={formData.weight || ""}
                    onChange={(e) => updateField("weight", Number(e.target.value))}
                    placeholder="20"
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-transparent focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800 text-xl font-semibold text-slate-800 dark:text-white focus:outline-none transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 block">Height (cm) - Optional</label>
                  <input
                    type="number"
                    min={100}
                    max={250}
                    value={formData.height || ""}
                    onChange={(e) => updateField("height", Number(e.target.value))}
                    placeholder="100"
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-transparent focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800 text-xl font-semibold text-slate-800 dark:text-white focus:outline-none transition-all duration-200"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: GOALS & TARGETS */}
          {step === 3 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-center mb-4">
                <div className="size-16 rounded-2xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center">
                  <Target className="size-8 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>

              <div className="space-y-3">
                {goalOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => updateField("goal", option.value as GoalType)}
                    className={`block w-full px-6 py-4 rounded-2xl border-2 text-left font-semibold transition-all duration-200 ${formData.goal === option.value
                      ? "border-emerald-500 bg-emerald-500/5 text-slate-800 dark:text-white shadow-lg shadow-emerald-500/10"
                      : "border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900"
                      }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="space-y-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Daily Targets</p>
                <Slider
                  label="Daily Calorie Intake"
                  min={1200}
                  max={4000}
                  step={50}
                  value={formData.dailyCalorieIntake}
                  onChange={(v: number) => updateField("dailyCalorieIntake", v)}
                  unit="kcal"
                />

                <Slider
                  label="Daily Calorie Burn"
                  min={100}
                  max={2000}
                  step={50}
                  value={formData.dailyCalorieBurn}
                  onChange={(v: number) => updateField("dailyCalorieBurn", v)}
                  unit="kcal"
                />
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="mt-12 flex gap-4">
          {step > 1 && (
            <button
              onClick={handleBack}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors duration-200"
            >
              <ArrowLeft className="size-5" />
              Back
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={loading}
            className={`flex-[2] flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-bold transition-all duration-300 shadow-xl ${loading
              ? "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none"
              : "bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/20 active:scale-[0.98]"
              }`}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="size-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Processing...
              </span>
            ) : (
              <>
                {step === totalSteps ? "Get Started" : "Continue"}
                <ArrowRight className="size-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Onboarding
