import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"

import type {
  User,
  Credentials,
  FoodEntry,
  ActivityEntry,
} from "../assets/types"
import api from "../configs/api";

const AppContext = createContext<any>(null)

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate()

  const [user, setUser] = useState<User | null>(null)
  const [isUserFetched, setIsUserFetched] = useState(localStorage.getItem("token") ? false : true)
  const [onboardingCompleted, setOnboardingCompleted] = useState(false)
  const [allFoodLogs, setAllFoodLogs] = useState<FoodEntry[]>([])
  const [allActivityLogs, setAllActivityLogs] = useState<ActivityEntry[]>([])

  // ✅ SIGNUP
  const signup = async (credentials: Credentials) => {

    try {
      const { data } = await api.post('/api/auth/local/register', credentials)
      setUser({ ...data.user, token: data.jwt })

      if (data?.user?.age && data?.user?.weight && data?.user?.goal) {
        setOnboardingCompleted(true)
      }

      localStorage.setItem("token", data.jwt)
      api.defaults.headers.common['Authorization'] = `Bearer ${data.jwt}`;

    } catch (error: any) {
      console.log(error);
      toast.error(error?.response?.data?.error?.message ||
        error?.message)
    }
  }

  // ✅ LOGIN
  const login = async (credentials: Credentials) => {
    try {
      const { data } = await api.post('/api/auth/local',
        { identifier: credentials.email, password: credentials.password })
      setUser({ ...data.user, token: data.jwt, goal: data.user.goal as "maintain" | "lose" | "gain" })

      if (data?.user?.age && data?.user?.weight && data?.user?.goal) {
        setOnboardingCompleted(true)
      }

      localStorage.setItem("token", data.jwt)
      api.defaults.headers.common['Authorization'] = `Bearer ${data.jwt}`;
    } catch (error: any) {
      console.log(error);
      toast.error(error?.response?.data?.error?.message ||
        error?.message)
    }
  }

  // ✅ FETCH USER
  const fetchUser = async (token?: string) => {
    const activeToken = token || localStorage.getItem("token");
    if (!activeToken) {
      setIsUserFetched(true);
      return;
    }

    try {
      const { data } = await api.get('/api/users/me', { headers: { Authorization: `Bearer ${activeToken}` } })
      setUser({ ...data, token: activeToken, goal: data.goal as "maintain" | "lose" | "gain" })

      if (data?.age && data?.weight && data?.goal) {
        setOnboardingCompleted(true)
      }
      api.defaults.headers.common['Authorization'] = `Bearer ${activeToken}`;
      setIsUserFetched(true)
    } catch (error: any) {
      console.log(error);
      // Don't toast error on background fetch if just missing token
      if (token) {
        toast.error(error?.response?.data?.error?.message || error?.message)
      }
      setIsUserFetched(true)
    }
  }

  // ✅ UPDATE USER
  const updateUser = async (formData: any) => {
    if (!user?.id) return;
    try {
      const { data } = await api.put(`/api/users/${user.id}`, formData);
      setUser({ ...user, ...data });
      return data;
    } catch (error: any) {
      console.log(error);
      const msg = error?.response?.data?.error?.message || error?.message;
      toast.error(msg);
      throw new Error(msg);
    }
  }

  // ✅ FETCH FOOD LOGS
  const fetchFoodLogs = async (token: string) => {
    try {
      const { data } = await api.get('/api/food-logs', { headers: { Authorization: `Bearer ${token}` } })
      setAllFoodLogs(data)
    } catch (error: any) {
      console.log(error);
      toast.error(error?.response?.data?.error?.message ||
        error?.message)
    }
  }

  // ✅ FETCH ACTIVITY LOGS
  const fetchActivityLogs = async (token: string) => {
    try {
      const { data } = await api.get('/api/activity-logs', { headers: { Authorization: `Bearer ${token}` } })
      setAllActivityLogs(data)
    } catch (error: any) {
      console.log(error);
      toast.error(error?.response?.data?.error?.message ||
        error?.message)
    }
  }

  // ✅ LOGOUT
  const logout = () => {
    localStorage.removeItem("token")
    setUser(null)
    setOnboardingCompleted(false)
    api.defaults.headers.common['Authorization'] = '';
    navigate("/")
  }

  // ✅ ON LOAD
  useEffect(() => {
    const token = localStorage.getItem("token")

    if (token) {
      ; (async () => {
        await fetchUser(token)
        await fetchFoodLogs(token)
        await fetchActivityLogs(token)
      })()
    } else {
      setIsUserFetched(true)
    }
  }, [])

  const value = {
    user,
    setUser,
    isUserFetched,
    fetchUser,
    signup,
    login,
    logout,
    onboardingCompleted,
    setOnboardingCompleted,
    updateUser,
    allFoodLogs,
    allActivityLogs,
    setAllFoodLogs,
    setAllActivityLogs,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export const useAppContext = () => useContext(AppContext)