import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation, Link } from "react-router";
import {
    Terminal,
    Flame,
    UserPlus,
    Users,
    MessageSquare,
    User,
    Edit3,
    ShieldCheck,
    LogOut,
    Menu,
    X,
} from "lucide-react";
import { useState } from "react";
import axiosInstance from "../../api/apiClient";
import { removeUser } from "../../utils/userSlice";
import { clearChatState } from "../../utils/chatSlice";
import { clearConnections } from "../../utils/connectionSlice";
import { clearRequests } from "../../utils/requestSlice";

const NavBar = () => {
    const user = useSelector((store) => store.user);
    const requests = useSelector((store) => store.requests);
    const conversations = useSelector((store) => store.chat?.conversations);
    const requestCount = Array.isArray(requests) ? requests.length : 0;
    const unreadCount = Array.isArray(conversations)
        ? conversations.reduce((sum, c) => sum + Number(c.unreadCount || 0), 0)
        : 0;
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const isActive = (path) =>
        path === "/messages"
            ? location.pathname.startsWith("/messages")
            : location.pathname === path;

    const navLinkClass = (path) =>
        `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
            isActive(path)
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                : "text-slate-400 hover:text-white hover:bg-slate-800/60"
        }`;

    const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();
    const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
        fullName || "Dev",
    )}&background=6366f1&color=fff&size=256`;
    const avatarSrc = user?.photoUrl || fallbackAvatar;

    const handleLogout = async () => {
        try {
            await axiosInstance.post("/auth/logout");
        } catch (err) {
            console.error("Logout request error:", err);
        } finally {
            dispatch(removeUser());
            dispatch(clearChatState());
            dispatch(clearConnections());
            dispatch(clearRequests());
            navigate("/login");
        }
    };

    return (
        <header className="bg-[#0F1629]/90 backdrop-blur-md border-b border-slate-800/90 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                {/* Brand Logo */}
                <Link
                    to="/"
                    className="flex items-center gap-2.5 group focus:outline-none"
                >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
                        <Terminal className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-left">
                        <span className="font-bold text-lg tracking-tight text-white">
                            Dev<span className="text-indigo-400">Connect</span>
                        </span>
                        <span className="hidden sm:inline-block ml-1.5 text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                            v2.0
                        </span>
                    </div>
                </Link>

                {/* Desktop Nav Links */}
                {user && (
                    <nav className="hidden md:flex items-center gap-1.5">
                        <Link
                            to="/discover"
                            className={navLinkClass("/discover")}
                        >
                            <Flame className="w-4 h-4 text-amber-400" />
                            <span>Discover</span>
                        </Link>

                        <Link
                            to="/requests"
                            className={navLinkClass("/requests")}
                        >
                            <UserPlus className="w-4 h-4 text-indigo-400" />
                            <span>Requests</span>
                            {requestCount > 0 && (
                                <span className="px-2 py-0.5 text-xs font-mono-code rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                    {requestCount}
                                </span>
                            )}
                        </Link>

                        <Link
                            to="/connections"
                            className={navLinkClass("/connections")}
                        >
                            <Users className="w-4 h-4 text-emerald-400" />
                            <span>Connections</span>
                        </Link>

                        <Link
                            to="/messages"
                            className={navLinkClass("/messages")}
                        >
                            <MessageSquare className="w-4 h-4 text-purple-400" />
                            <span>Messages</span>
                            {unreadCount > 0 && (
                                <span className="px-2 py-0.5 text-xs font-mono-code rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                    {unreadCount}
                                </span>
                            )}
                        </Link>
                    </nav>
                )}

                {/* Right Controls */}
                <div className="hidden md:flex items-center gap-3">
                    {user ? (
                        <div className="dropdown dropdown-end">
                            <div
                                tabIndex={0}
                                role="button"
                                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-[#111827] border border-slate-800 hover:border-indigo-500/50 transition cursor-pointer"
                            >
                                <img
                                    src={avatarSrc}
                                    alt={fullName}
                                    className="w-7 h-7 rounded-full object-cover border border-indigo-500/40"
                                />
                                <span className="text-sm font-medium text-slate-200">
                                    {user.firstName}
                                </span>
                            </div>

                            <ul
                                tabIndex={0}
                                className="dropdown-content menu bg-[#111827] border border-slate-800 rounded-2xl z-50 mt-2 w-56 p-2 shadow-2xl space-y-1"
                            >
                                <li>
                                    <Link
                                        to="/profile"
                                        className="rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 py-2"
                                    >
                                        <User className="w-4 h-4 text-indigo-400" />
                                        <span>View Profile</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/profile/edit"
                                        className="rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 py-2"
                                    >
                                        <Edit3 className="w-4 h-4 text-slate-400" />
                                        <span>Edit Profile</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/change-password"
                                        className="rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 py-2"
                                    >
                                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                        <span>Change Password</span>
                                    </Link>
                                </li>
                                <div className="border-t border-slate-800 my-1"></div>
                                <li>
                                    <button
                                        onClick={handleLogout}
                                        className="rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 py-2"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        <span>Log Out</span>
                                    </button>
                                </li>
                            </ul>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link
                                to="/login"
                                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition"
                            >
                                Log In
                            </Link>
                            <Link
                                to="/signup"
                                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="md:hidden p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
                    aria-label="Toggle Menu"
                >
                    {mobileMenuOpen ? (
                        <X className="w-5 h-5" />
                    ) : (
                        <Menu className="w-5 h-5" />
                    )}
                </button>
            </div>

            {/* Mobile Menu Dropdown */}
            {mobileMenuOpen && (
                <div className="md:hidden bg-[#0F1629] border-b border-slate-800 px-4 py-4 space-y-2">
                    {user ? (
                        <>
                            <Link
                                to="/discover"
                                onClick={() => setMobileMenuOpen(false)}
                                className={navLinkClass("/discover")}
                            >
                                <Flame className="w-4 h-4 text-amber-400" />
                                <span>Discover</span>
                            </Link>
                            <Link
                                to="/requests"
                                onClick={() => setMobileMenuOpen(false)}
                                className={navLinkClass("/requests")}
                            >
                                <UserPlus className="w-4 h-4 text-indigo-400" />
                                <span>Requests ({requestCount})</span>
                            </Link>
                            <Link
                                to="/connections"
                                onClick={() => setMobileMenuOpen(false)}
                                className={navLinkClass("/connections")}
                            >
                                <Users className="w-4 h-4 text-emerald-400" />
                                <span>Connections</span>
                            </Link>
                            <Link
                                to="/messages"
                                onClick={() => setMobileMenuOpen(false)}
                                className={navLinkClass("/messages")}
                            >
                                <MessageSquare className="w-4 h-4 text-purple-400" />
                                <span>
                                    Messages
                                    {unreadCount > 0 ? ` (${unreadCount})` : ""}
                                </span>
                            </Link>
                            <div className="border-t border-slate-800 my-2"></div>
                            <Link
                                to="/profile"
                                onClick={() => setMobileMenuOpen(false)}
                                className={navLinkClass("/profile")}
                            >
                                <User className="w-4 h-4 text-indigo-400" />
                                <span>Profile</span>
                            </Link>
                            <Link
                                to="/change-password"
                                onClick={() => setMobileMenuOpen(false)}
                                className={navLinkClass("/change-password")}
                            >
                                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                <span>Change Password</span>
                            </Link>
                            <button
                                onClick={() => {
                                    setMobileMenuOpen(false);
                                    handleLogout();
                                }}
                                className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Log Out</span>
                            </button>
                        </>
                    ) : (
                        <div className="flex flex-col gap-2 pt-2">
                            <Link
                                to="/login"
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-full text-center py-2.5 rounded-xl border border-slate-800 text-sm font-medium text-slate-300 hover:text-white bg-slate-900"
                            >
                                Log In
                            </Link>
                            <Link
                                to="/signup"
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-full text-center py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </header>
    );
};

export default NavBar;
