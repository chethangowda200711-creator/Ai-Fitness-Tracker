import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { EyeIcon, EyeOffIcon, MailIcon, LockIcon, AtSignIcon } from "lucide-react"
import { Toaster } from "react-hot-toast"
import { useAppContext } from "../context/AppContext"

export const Login = () => {
  const [state, setState] = useState<"login" | "signup">("login")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()
  const { login, signup, user } = useAppContext()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    if (state === "login") {
      await login({ email, password })
    } else {
      await signup({ username, email, password })
    }

    setIsSubmitting(false)
  }

  useEffect(() => {
    if (user) navigate("/")
  }, [user, navigate])


  return (
    <>
      <Toaster />
      <main className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md"
        >
          <h2 className="text-2xl font-semibold text-center text-gray-800 dark:text-white">
            {state === "login" ? "Sign in" : "Sign up"}
          </h2>

          <p className="mt-2 text-sm text-center text-gray-500 dark:text-gray-400">
            {state === "login"
              ? "Please enter email and password to access."
              : "Please enter your details to create an account."}
          </p>

          {/* Username */}
          {state === "signup" && (
            <div className="mt-4">
              <label className="text-sm text-gray-700 dark:text-gray-300">
                Username
              </label>
              <div className="relative mt-2">
                <AtSignIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="login-input"
                  required
                />
              </div>
            </div>

          )}

          {/* Email */}
          <div className="mt-4">
            <label className="text-sm text-gray-700 dark:text-gray-300">
              Email
            </label>
            <div className="relative mt-2">
              <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="login-input"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="mt-4">
            <label className="text-sm text-gray-700 dark:text-gray-300">
              Password
            </label>
            <div className="relative mt-2">
              <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="login-input pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white py-2 rounded-md"
          >
            {isSubmitting
              ? "Submitting..."
              : state === "login"
                ? "Login"
                : "Sign up"}
          </button>

          {/* Switch */}
          <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
            {state === "login" ? "Don't have an account?" : "Already have an account?"}
            <button
              type="button"
              onClick={() => setState(state === "login" ? "signup" : "login")}
              className="ml-1 text-green-600 hover:underline"
            >
              {state === "login" ? "Sign up" : "Login"}
            </button>
          </p>
        </form>
      </main>
    </>
  )
}

export default Login