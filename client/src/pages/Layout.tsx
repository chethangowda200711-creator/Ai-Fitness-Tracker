import { Outlet } from 'react-router-dom'
import Sidebar from "../components/Sidebar"

const Layout = () => {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="flex-1 overflow-y-scroll p-4 md:p-8">
        <Outlet />
      </div>
    </div>
  )
}

export default Layout
