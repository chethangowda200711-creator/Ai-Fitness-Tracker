import { Routes, Route } from 'react-router-dom'
import Layout from "./pages/Layout"
import Dashboard from "./pages/Dashboard"
import FoodLog from "./pages/FoodLog"
import ActivityLog from "./pages/ActivityLog"
import Profile from "./pages/Profile"
import Onboarding from "./pages/Onboarding"
import { Login } from './pages/Login'
import { useAppContext } from './context/AppContext'
import { Toaster } from 'react-hot-toast'

const App = () => {
  const { user, isUserFetched, onboardingCompleted } = useAppContext()

  // Not logged in yet
  if (!user) {
    return isUserFetched ? <Login /> : <p>Loading...</p>
  }

  // Logged in but onboarding not finished
  if (!onboardingCompleted) {
    return <Onboarding />
  }

  // Fully authenticated + onboarded
  return (
    <>
      <Toaster />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="food" element={<FoodLog />} />
          <Route path="activity" element={<ActivityLog />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
    </>
  )
}

export default App
