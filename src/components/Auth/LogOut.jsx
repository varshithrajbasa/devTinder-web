import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { removeUser } from "../../utils/userSlice";
import { clearChatState } from "../../utils/chatSlice";
import { clearConnections } from "../../utils/connectionSlice";
import { clearRequests } from "../../utils/requestSlice";
import axiosInstance from "../../api/apiClient";
import { LogOut as LogOutIcon } from "lucide-react";

const LogOut = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;
        const logoutUser = async () => {
            try {
                await axiosInstance.post("/auth/logout");
            } catch (err) {
                console.error("Logout error:", err);
            } finally {
                if (isMounted) {
                    dispatch(removeUser());
                    dispatch(clearChatState());
                    dispatch(clearConnections());
                    dispatch(clearRequests());
                    navigate("/login");
                }
            }
        };

        logoutUser();
        return () => {
            isMounted = false;
        };
    }, [dispatch, navigate]);

    return (
        <div className="flex-1 flex items-center justify-center px-4 py-16 bg-grid-pattern min-h-[calc(100vh-4rem)]">
            <div className="rounded-2xl bg-[#111827] border border-slate-800 p-8 shadow-2xl text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
                    <LogOutIcon className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-white">Logging Out</h2>
                <p className="text-xs text-slate-400">
                    Clearing session and redirecting you to login...
                </p>
            </div>
        </div>
    );
};

export default LogOut;
