import { useCallback, useEffect, useRef, useState } from "react";
import axiosInstance from "../../api/apiClient";
import { useDispatch, useSelector } from "react-redux";
import {
    addUsers,
    appendUsers,
    removeUserFromFeed,
} from "../../utils/discoverSlice";
import ProfileCard from "../shared/ProfileCard";
import { Link } from "react-router";
import {
    Sparkles,
    RotateCcw,
    Users,
    CheckCircle2,
    AlertCircle,
    Plus,
    Minus,
} from "lucide-react";

const FEED_BATCH_LIMIT = 10;
const PREFETCH_THRESHOLD = 2;

const Discover = () => {
    const data = useSelector((store) => store.discover);
    const dispatch = useDispatch();

    const [isLoading, setIsLoading] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");

    const reviewedIdsRef = useRef(new Set());
    const isFetchingMoreRef = useRef(false);
    const feedExhaustedRef = useRef(false);

    const fetchMoreProfiles = useCallback(async () => {
        if (isFetchingMoreRef.current || feedExhaustedRef.current) return;
        isFetchingMoreRef.current = true;
        setIsFetchingMore(true);

        try {
            const response = await axiosInstance.get("/user/feed", {
                params: { page: 1, limit: FEED_BATCH_LIMIT },
            });
            const rawUsers = Array.isArray(response.data?.users)
                ? response.data.users
                : [];
            const freshUsers = rawUsers.filter(
                (u) => u?._id && !reviewedIdsRef.current.has(String(u._id)),
            );

            if (freshUsers.length === 0) {
                feedExhaustedRef.current = true;
            } else {
                dispatch(appendUsers(freshUsers));
            }
        } catch (err) {
            console.error("Auto-fetch feed error:", err);
        } finally {
            isFetchingMoreRef.current = false;
            setIsFetchingMore(false);
        }
    }, [dispatch]);

    const discoverConnections = async () => {
        feedExhaustedRef.current = false;
        setIsLoading(true);
        setError("");
        try {
            const response = await axiosInstance.get("/user/feed", {
                params: { page: 1, limit: FEED_BATCH_LIMIT },
            });
            const rawUsers = Array.isArray(response.data?.users)
                ? response.data.users
                : [];
            const freshUsers = rawUsers.filter(
                (u) => u?._id && !reviewedIdsRef.current.has(String(u._id)),
            );
            dispatch(addUsers(freshUsers));
            if (freshUsers.length === 0) {
                feedExhaustedRef.current = true;
            }
        } catch (err) {
            console.error("Feed fetch error:", err);
            setError(
                err.response?.data?.message ||
                    err.message ||
                    "Failed to load developers. Please try again.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;
        axiosInstance
            .get("/user/feed", {
                params: { page: 1, limit: FEED_BATCH_LIMIT },
            })
            .then((response) => {
                if (!isMounted) return;
                const rawUsers = Array.isArray(response.data?.users)
                    ? response.data.users
                    : [];
                const freshUsers = rawUsers.filter(
                    (u) => u?._id && !reviewedIdsRef.current.has(String(u._id)),
                );
                dispatch(addUsers(freshUsers));
                if (freshUsers.length === 0) {
                    feedExhaustedRef.current = true;
                }
            })
            .catch((err) => {
                if (!isMounted) return;
                console.error("Feed fetch error:", err);
                setError(
                    err.response?.data?.message ||
                        err.message ||
                        "Failed to load developers. Please try again.",
                );
            })
            .finally(() => {
                if (isMounted) setIsLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [dispatch]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => {
            setToast("");
        }, 2200);
        return () => clearTimeout(timer);
    }, [toast]);

    const handleRequest = async (status, userId) => {
        if (actionLoading || !userId) return;
        setActionLoading(true);

        const targetUser = data?.find((u) => u._id === userId);
        const name = targetUser?.firstName || "Developer";
        const remainingCount = Math.max(0, (data?.length || 1) - 1);

        reviewedIdsRef.current.add(String(userId));
        dispatch(removeUserFromFeed(userId));

        if (status === "interested") {
            setToast(`Connection request sent to ${name}!`);
        } else {
            setToast(`Ignored ${name}.`);
        }

        if (remainingCount === 0 && !feedExhaustedRef.current) {
            setIsFetchingMore(true);
        }

        try {
            await axiosInstance.post(`/request/send/${status}/${userId}`);
        } catch (err) {
            console.error(`Error sending ${status} request:`, err);
        } finally {
            setActionLoading(false);
        }

        if (remainingCount <= PREFETCH_THRESHOLD && !feedExhaustedRef.current) {
            await fetchMoreProfiles();
        }
    };

    const showSkeleton =
        isLoading || (isFetchingMore && (!data || data.length === 0));

    return (
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 pb-16 bg-grid-pattern w-full min-h-[calc(100vh-4rem)]">
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 toast-enter">
                    <div className="px-4 py-2.5 rounded-xl bg-slate-900 border border-emerald-500/40 text-emerald-300 text-sm shadow-2xl flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{toast}</span>
                    </div>
                </div>
            )}

            <div className="w-full max-w-md">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h1 className="text-xl font-bold text-white">
                            Discover Developers
                        </h1>
                    </div>
                </div>

                {showSkeleton ? (
                    <div className="rounded-3xl bg-[#111827] border border-slate-800 overflow-hidden shadow-2xl p-6 space-y-4 animate-pulse">
                        <div className="h-72 bg-slate-900 rounded-2xl w-full"></div>
                        <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                        <div className="h-3 bg-slate-850 rounded w-full"></div>
                        <div className="h-3 bg-slate-850 rounded w-5/6"></div>
                        <div className="flex gap-2 pt-2">
                            <div className="h-6 w-16 bg-slate-800 rounded-lg"></div>
                            <div className="h-6 w-16 bg-slate-800 rounded-lg"></div>
                            <div className="h-6 w-16 bg-slate-800 rounded-lg"></div>
                        </div>
                    </div>
                ) : error && (!data || data.length === 0) ? (
                    <div className="rounded-2xl bg-[#111827] border border-slate-800 p-8 text-center space-y-4 shadow-xl">
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
                            <AlertCircle className="w-6 h-6" />
                        </div>
                        <h2 className="text-lg font-bold text-white">
                            Unable to Load Feed
                        </h2>
                        <p className="text-xs text-slate-400">{error}</p>
                        <button
                            onClick={discoverConnections}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
                        >
                            Try Again
                        </button>
                    </div>
                ) : data && data.length > 0 ? (
                    <div className="relative">
                        {data.length > 1 && (
                            <div className="absolute inset-0 bg-[#0F1629]/70 rounded-3xl transform scale-95 translate-y-3 -z-10 border border-slate-800/80 shadow-lg"></div>
                        )}
                        {data.length > 2 && (
                            <div className="absolute inset-0 bg-[#0F1629]/40 rounded-3xl transform scale-90 translate-y-6 -z-20 border border-slate-800/50 shadow-md"></div>
                        )}

                        <ProfileCard
                            user={data[0]}
                            actionType="discover"
                            onConnect={() =>
                                handleRequest("interested", data[0]._id)
                            }
                            onPass={() => handleRequest("ignored", data[0]._id)}
                        />

                        <div className="flex justify-between items-center text-xs text-slate-500 px-3 mt-4 font-mono-code">
                            <span className="flex items-center gap-1">
                                <Minus className="w-4 h-4" /> Pass
                            </span>
                            <span>Reviewing {data[0].firstName}</span>
                            <span className="flex items-center gap-1">
                                <Plus className="w-4 h-4" /> Connect
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-2xl bg-[#111827] border border-slate-800 p-8 text-center space-y-4 shadow-2xl">
                        <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
                            <Sparkles className="w-7 h-7" />
                        </div>
                        <h2 className="text-xl font-bold text-white">
                            You&apos;ve Reviewed All Developers!
                        </h2>
                        <p className="text-sm text-slate-400">
                            Check your incoming requests or start collaborating
                            with your connections.
                        </p>
                        <div className="flex justify-center gap-3 pt-2">
                            <button
                                type="button"
                                onClick={discoverConnections}
                                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition cursor-pointer"
                            >
                                <RotateCcw className="w-4 h-4" />
                                <span>Reload Feed</span>
                            </button>
                            <Link
                                to="/connections"
                                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold flex items-center gap-1.5 transition"
                            >
                                <Users className="w-4 h-4 text-emerald-400" />
                                <span>Connections</span>
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Discover;
