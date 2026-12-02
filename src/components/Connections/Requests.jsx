import { useEffect, useState } from "react";
import axiosInstance from "../../api/apiClient";
import { useDispatch, useSelector } from "react-redux";
import { addRequests, removeRequest } from "../../utils/requestSlice";
import { addSingleConnection } from "../../utils/connectionSlice";
import { Link } from "react-router";
import {
    Inbox,
    Check,
    X,
    CheckCircle2,
    AlertCircle,
    Compass,
    UserPlus,
} from "lucide-react";

const Requests = () => {
    const requests = useSelector((store) => store.requests);
    const dispatch = useDispatch();

    const [isLoading, setIsLoading] = useState(true);
    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");

    const fetchRequests = async () => {
        setIsLoading(true);
        setError("");
        try {
            const response = await axiosInstance.get(
                "/user/requests/received",
            );
            const reqList =
                response.data?.connectionRequests ||
                response.data?.requests ||
                response.data?.data ||
                response.data;

            dispatch(addRequests(Array.isArray(reqList) ? reqList : []));
        } catch (err) {
            console.error("Fetch requests error:", err);
            setError(
                err.response?.data?.message ||
                    err.message ||
                    "Failed to load connection requests. Please try again.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;
        axiosInstance
            .get("/user/requests/received")
            .then((response) => {
                if (!isMounted) return;
                const reqList =
                    response.data?.connectionRequests ||
                    response.data?.requests ||
                    response.data?.data ||
                    response.data;
                dispatch(addRequests(Array.isArray(reqList) ? reqList : []));
            })
            .catch((err) => {
                if (!isMounted) return;
                console.error("Fetch requests error:", err);
                setError(
                    err.response?.data?.message ||
                        err.message ||
                        "Failed to load connection requests. Please try again.",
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
        }, 2500);
        return () => clearTimeout(timer);
    }, [toast]);

    const handleReview = async (status, request) => {
        const requestId = request._id;
        if (!requestId || actionLoadingId) return;

        const sender =
            typeof request.fromUserId === "object" && request.fromUserId !== null
                ? request.fromUserId
                : request;
        const senderName = sender.firstName || "Developer";

        setActionLoadingId(requestId);

        // Optimistically remove request from Redux store
        dispatch(removeRequest(requestId));

        if (status === "accepted") {
            setToast(`Accepted connection with ${senderName}!`);
            if (sender._id) {
                dispatch(addSingleConnection(sender));
            }
        } else {
            setToast(`Declined request from ${senderName}.`);
        }

        try {
            await axiosInstance.post(
                `/request/review/${status}/${requestId}`,
            );
        } catch (err) {
            console.error(`Error reviewing request (${status}):`, err);
        } finally {
            setActionLoadingId(null);
        }
    };

    return (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6 min-h-[calc(100vh-4rem)]">
            {/* Toast Notification */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 toast-enter">
                    <div className="px-4 py-2.5 rounded-xl bg-slate-900 border border-emerald-500/40 text-emerald-300 text-sm shadow-2xl flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{toast}</span>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-5">
                <div>
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-mono-code mb-1.5">
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Inbound Requests</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white">
                        Connection Requests
                    </h1>
                    <p className="text-sm text-slate-400 mt-0.5">
                        Developers who expressed interest in collaborating with you.
                    </p>
                </div>

                <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-mono-code bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {requests?.length || 0} Pending
                </span>
            </div>

            {/* Content States */}
            {isLoading ? (
                /* Skeleton Loading State */
                <div className="grid md:grid-cols-2 gap-5 animate-pulse">
                    {[1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className="rounded-2xl bg-[#111827] border border-slate-800 p-5 space-y-3"
                        >
                            <div className="flex items-center gap-3.5">
                                <div className="w-14 h-14 bg-slate-800 rounded-2xl shrink-0"></div>
                                <div className="space-y-2 flex-1">
                                    <div className="h-4 bg-slate-800 rounded w-32"></div>
                                    <div className="h-3 bg-slate-850 rounded w-24"></div>
                                </div>
                            </div>
                            <div className="h-12 bg-slate-900 rounded-xl"></div>
                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <div className="h-9 bg-slate-800 rounded-xl"></div>
                                <div className="h-9 bg-slate-800 rounded-xl"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : error && (!requests || requests.length === 0) ? (
                /* Error State */
                <div className="rounded-2xl bg-[#111827] border border-slate-800 p-8 text-center space-y-4 max-w-md mx-auto shadow-xl">
                    <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
                        <AlertCircle className="w-6 h-6" />
                    </div>
                    <h2 className="text-lg font-bold text-white">Unable to Load Requests</h2>
                    <p className="text-xs text-slate-400">{error}</p>
                    <button
                        onClick={fetchRequests}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition cursor-pointer"
                    >
                        Try Again
                    </button>
                </div>
            ) : requests && requests.length > 0 ? (
                /* Grid of Requests matching prototype */
                <div className="grid md:grid-cols-2 gap-5">
                    {requests.map((request) => {
                        const sender =
                            typeof request.fromUserId === "object" &&
                            request.fromUserId !== null
                                ? request.fromUserId
                                : request;
                        const fullName = `${sender.firstName || ""} ${sender.lastName || ""}`.trim() || "Developer";
                        const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            fullName,
                        )}&background=6366f1&color=fff&size=256`;
                        const avatarSrc = sender.photoUrl || fallbackAvatar;
                        const isActionActive = actionLoadingId === request._id;

                        const receivedDate = request.createdAt
                            ? new Date(request.createdAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                              })
                            : "Recently";

                        return (
                            <div
                                key={request._id}
                                className="rounded-2xl bg-[#111827] border border-slate-800 p-5 flex flex-col justify-between gap-4 shadow-lg hover:border-slate-700 transition-colors"
                            >
                                <div className="space-y-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3.5">
                                            <img
                                                src={avatarSrc}
                                                alt={fullName}
                                                className="w-14 h-14 rounded-2xl object-cover border border-slate-700 shrink-0"
                                                onError={(e) => {
                                                    e.target.src = fallbackAvatar;
                                                }}
                                            />
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className="font-bold text-white text-base">
                                                        {fullName}
                                                    </h3>
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code bg-slate-800 text-slate-300 border border-slate-700 capitalize">
                                                        {sender.gender || "Other"}
                                                    </span>
                                                </div>
                                                {sender.tagline && (
                                                    <p className="text-xs text-indigo-300 font-medium mt-0.5 line-clamp-2">
                                                        {sender.tagline}
                                                    </p>
                                                )}
                                                <p className="text-[11px] text-slate-500 mt-0.5">
                                                    Received {receivedDate}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {sender.about ? (
                                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 line-clamp-2">
                                            &ldquo;{sender.about}&rdquo;
                                        </p>
                                    ) : null}

                                    {sender.skills && sender.skills.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {sender.skills.slice(0, 4).map((s, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-2 py-0.5 rounded-md text-[11px] font-mono-code bg-slate-900 text-slate-300 border border-slate-800"
                                                >
                                                    {s}
                                                </span>
                                            ))}
                                            {sender.skills.length > 4 && (
                                                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-code text-slate-500">
                                                    +{sender.skills.length - 4}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800/80">
                                    <button
                                        type="button"
                                        disabled={isActionActive}
                                        onClick={() => handleReview("rejected", request)}
                                        className="py-2.5 rounded-xl bg-slate-900 hover:bg-rose-500/15 text-slate-300 hover:text-rose-300 border border-slate-800 hover:border-rose-500/40 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                        <span>Reject</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={isActionActive}
                                        onClick={() => handleReview("accepted", request)}
                                        className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        <Check className="w-3.5 h-3.5" />
                                        <span>Accept &amp; Connect</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                /* Empty State matching prototype */
                <div className="rounded-2xl bg-[#111827] border border-slate-800 p-12 text-center space-y-4 shadow-xl">
                    <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mx-auto">
                        <Inbox className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-lg font-bold text-white">No Pending Requests</h3>
                        <p className="text-sm text-slate-400 max-w-sm mx-auto">
                            Head over to Discover to connect with more developers across the globe.
                        </p>
                    </div>
                    <div className="pt-2">
                        <Link
                            to="/discover"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition"
                        >
                            <Compass className="w-4 h-4 text-emerald-400" />
                            <span>Go to Discover</span>
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Requests;
