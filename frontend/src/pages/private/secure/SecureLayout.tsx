import SideNavbar from "@/components/nav/SideNavbar";
import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";

function SecureLayout() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="max-w-screen max-h-screen w-screen h-screen overflow-hidden flex">
      <SideNavbar />

      <div className="flex-grow p-4">
        <Outlet />
      </div>
    </div>
  );
}

export default SecureLayout;
