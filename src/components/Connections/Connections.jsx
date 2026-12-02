import { useEffect, useState } from "react";
import axiosInstance from "../../api/apiClient";
import { useDispatch, useSelector } from "react-redux";
import { addConnections } from "../../utils/connectionSlice";
import { Link, useNavigate } from "react-router";
import {
    Users,
    MessageSquare,
    Search,
    X,
    Send,
    Compass,
    AlertCircle,
    ShieldCheck,
} from "lucide-react";

const Connections = () => {
    const connections = useSelector((store) => store.connections);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const fetchConnections = async () => {
        setIsLoading(true);
        setError("");
        try {
            const response = await axiosInstance.get("/user/connections");
            const userList =
                response.data?.users ||
                response.data?.data ||
                response.data;

            dispatch(addConnections(Array.isArray(userList) ? userList : []));
        } catch (err) {
            console.error("Fetch connections error:", err);
            setError(
                err.response?.data?.message ||
                    err.message ||
                    "Failed to load connections. Please try again.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;
        axiosInstance
            .get("/user/connections")
            .then((response) => {
                if (!isMounted) return;
                const userList =
                    response.data?.users ||
                    response.data?.data ||
                    response.data;
                dispatch(addConnections(Array.isArray(userList) ? userList : []));
            })
            .catch((err) => {
                if (!isMounted) return;
                console.error("Fetch connections error:", err);
                setError(
                    err.response?.data?.message ||
                        err.message ||
                        "Failed to load connections. Please try again.",
                );
            })
            .finally(() => {
                if (isMounted) setIsLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [dispatch]);

    const filteredConnections = connections?.filter((conn) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const fullName = `${conn.firstName || ""} ${conn.lastName || ""}`.toLowerCase();
        const bio = (conn.about || "").toLowerCase();
        const skillsMatch = Array.isArray(conn.skills)
            ? conn.skills.some((s) => s.toLowerCase().includes(q))
            : false;
        return fullName.includes(q) || bio.includes(q) || skillsMatch;
    });

    return (
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6 min-h-[calc(100vh-4rem)]">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 text-xs font-mono-code mb-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>Active Network</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white">
                        Your Developer Network
                    </h1>
                    <p className="text-sm text-slate-400 mt-0.5">
                        You have {connections?.length || 0} mutual connections ready to collaborate.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        to="/messages"
                        className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/25 transition"
                    >
                        <MessageSquare className="w-4 h-4" />
                        <span>Open Messages</span>
                    </Link>
                </div>
            </div>

            {/* Search Filter Bar */}
            {connections && connections.length > 0 && (
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                        <Search className="w-4 h-4" />
                    </div>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search connections by name, bio, or skill..."
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
            )}

            {/* Content States */}
            {isLoading ? (
                /* Skeleton Loading Grid */
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div
                            key={i}
                            className="rounded-2xl bg-[#111827] border border-slate-800 p-5 space-y-4"
                        >
                            <div className="flex items-center gap-3.5">
                                <div className="w-14 h-14 bg-slate-800 rounded-2xl shrink-0"></div>
                                <div className="space-y-2 flex-1">
                                    <div className="h-4 bg-slate-800 rounded w-28"></div>
                                    <div className="h-3 bg-slate-850 rounded w-20"></div>
                                </div>
                            </div>
                            <div className="h-4 bg-slate-900 rounded w-full"></div>
                            <div className="pt-3 border-t border-slate-800 flex justify-between">
                                <div className="h-4 bg-slate-850 rounded w-16"></div>
                                <div className="h-7 bg-slate-800 rounded-xl w-20"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : error && (!connections || connections.length === 0) ? (
                /* Error State */
                <div className="rounded-2xl bg-[#111827] border border-slate-800 p-8 text-center space-y-4 max-w-md mx-auto shadow-xl">
                    <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
                        <AlertCircle className="w-6 h-6" />
                    </div>
                    <h2 className="text-lg font-bold text-white">Unable to Load Connections</h2>
                    <p className="text-xs text-slate-400">{error}</p>
                    <button
                        onClick={fetchConnections}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition cursor-pointer"
                    >
                        Try Again
                    </button>
                </div>
            ) : connections && connections.length > 0 ? (
                /* Grid of Connections matching prototype */
                <div>
                    {filteredConnections && filteredConnections.length > 0 ? (
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {filteredConnections.map((conn) => {
                                const fullName = `${conn.firstName || ""} ${conn.lastName || ""}`.trim() || "Developer";
                                const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    fullName,
                                )}&background=6366f1&color=fff&size=256`;
                                const avatarSrc = conn.photoUrl || fallbackAvatar;

                                return (
                                    <div
                                        key={conn._id}
                                        className="rounded-2xl bg-[#111827] border border-slate-800 hover:border-indigo-500/40 p-5 flex flex-col justify-between gap-4 transition-all shadow-lg hover:shadow-xl"
                                    >
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3.5">
                                                <div className="relative shrink-0">
                                                    <img
                                                        src={avatarSrc}
                                                        alt={fullName}
                                                        className="w-14 h-14 rounded-2xl object-cover border border-slate-700"
                                                        onError={(e) => {
                                                            e.target.src = fallbackAvatar;
                                                        }}
                                                    />
                                                    <span
                                                        className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#111827] ${
                                                            conn.isOnline ? "bg-emerald-400" : "bg-slate-500"
                                                        }`}
                                                        title={conn.isOnline ? "Online" : "Offline"}
                                                    ></span>
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <h3 className="font-bold text-white text-base">
                                                            {fullName}
                                                        </h3>
                                                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                                    </div>
                                                    {conn.tagline && (
                                                        <p className="text-xs text-indigo-300 font-medium line-clamp-2 mt-0.5">
                                                            {conn.tagline}
                                                        </p>
                                                    )}
                                                    <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5 capitalize">
                                                        <span>{conn.gender || "Other"}</span>
                                                        <span>•</span>
                                                        <span className={conn.isOnline ? "text-emerald-400" : "text-slate-500"}>
                                                            {conn.isOnline ? "Online" : "Offline"}
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>

                                            {conn.about && (
                                                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                                                    {conn.about}
                                                </p>
                                            )}

                                            {conn.skills && conn.skills.length > 0 && (
                                                <div className="flex flex-wrap gap-1.5">
                                                    {conn.skills.slice(0, 4).map((s, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="px-2 py-0.5 rounded-md text-[11px] font-mono-code bg-slate-950 text-slate-300 border border-slate-800"
                                                        >
                                                            {s}
                                                        </span>
                                                    ))}
                                                    {conn.skills.length > 4 && (
                                                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-code text-slate-500">
                                                            +{conn.skills.length - 4}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                                            <span className="text-[11px] text-slate-500 font-mono-code">
                                                Connected
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => navigate(`/messages/${conn._id}`)}
                                                className="px-3.5 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                                            >
                                                <Send className="w-3.5 h-3.5" />
                                                <span>Message</span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="rounded-2xl bg-[#111827] border border-slate-800 p-8 text-center text-slate-400">
                            No connections match &ldquo;{searchQuery}&rdquo;
                        </div>
                    )}
                </div>
            ) : (
                /* Empty State matching prototype */
                <div className="rounded-2xl bg-[#111827] border border-slate-800 p-12 text-center space-y-4 shadow-xl">
                    <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mx-auto">
                        <Users className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-lg font-bold text-white">No Connections Yet</h3>
                        <p className="text-sm text-slate-400 max-w-sm mx-auto">
                            Start exploring developer cards and send connection requests to build your peer network.
                        </p>
                    </div>
                    <div className="pt-2 flex flex-wrap justify-center gap-3">
                        <Link
                            to="/discover"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition"
                        >
                            <Compass className="w-4 h-4 text-emerald-400" />
                            <span>Discover Developers</span>
                        </Link>
                        <Link
                            to="/requests"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold transition"
                        >
                            <span>Pending Requests</span>
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Connections;
