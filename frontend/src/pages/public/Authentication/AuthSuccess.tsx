import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "@/store/hooks";
import { AuthServices } from "@/services";
import { addUser } from "@/store/slices/authSlice";
import { LoaderOne } from "@/components/ui/loader";

export default function AuthSuccess() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  useEffect(() => {
    AuthServices.getCurrentUser()
      .then((user) => {
        dispatch(addUser(user));
        navigate("/secure/connect", { replace: true });
      })
      .catch(() => navigate("/login", { replace: true }));
  }, [dispatch, navigate]);

  return <div className="flex h-screen items-center justify-center"><LoaderOne /></div>;
}
