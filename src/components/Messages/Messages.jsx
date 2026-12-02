import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router";
import {
    Search,
    X,
    Send,
    Code,
    ArrowLeft,
    UserCheck,
    MessageSquare,
    Check,
    CheckCheck,
    Lock,
    Loader2,
    Compass,
    ChevronUp,
    AlertCircle,
} from "lucide-react";
import axiosInstance from "../../api/apiClient";
import { useSocket } from "../../hooks/useSocket";
import { decryptMessage, normalizeAndDecryptMessage } from "../../utils/crypto";
import { addConnections } from "../../utils/connectionSlice";
import {
    setConversations,
    setMessagesForUser,
} from "../../utils/chatSlice";

const INITIAL_MESSAGE_LIMIT = 20;

const formatTime = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "";
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
        return date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    }
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
};

const formatLastSeen = (isoString) => {
    if (!isoString) return "Offline";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Offline";
    return `Last seen ${formatTime(isoString)}`;
};

/**
 * Safely renders inline `code` snippets inside message bubbles without raw HTML injection.
 */
const MessageContent = ({ text }) => {
    if (!text) return null;
    const parts = text.split(/(`[^`]+`)/g);
    return (
        <span className="whitespace-pre-wrap break-words">
            {parts.map((part, idx) => {
                if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
                    return (
                        <code
                            key={idx}
                            className="font-mono-code text-xs bg-slate-950/80 text-emerald-300 px-1.5 py-0.5 rounded border border-slate-700/80 mx-0.5"
                        >
                            {part.slice(1, -1)}
                        </code>
                    );
                }
                return <span key={idx}>{part}</span>;
            })}
        </span>
    );
};

const normalizeConversationItem = (conv) => {
    const partner =
        conv.participant ||
        conv.user ||
        conv.otherUser ||
        conv.targetUser ||
        conv.withUser ||
        conv;

    const targetUserId = String(
        partner?._id || conv.targetUserId || conv.userId || conv._id || "",
    );

    const rawLastMsg =
        typeof conv.lastMessage === "object" && conv.lastMessage !== null
            ? conv.lastMessage.text ??
              conv.lastMessage.message ??
              conv.lastMessage.content ??
              ""
            : conv.lastMessage || "";

    const lastMessageAt =
        (typeof conv.lastMessage === "object" && conv.lastMessage !== null
            ? conv.lastMessage.createdAt
            : null) ||
        conv.lastMessageAt ||
        conv.updatedAt ||
        null;

    return {
        targetUserId,
        user: {
            _id: targetUserId,
            firstName: partner?.firstName || "Developer",
            lastName: partner?.lastName || "",
            photoUrl: partner?.photoUrl || "",
            tagline: partner?.tagline || "",
            gender: partner?.gender || "",
        },
        lastMessage: rawLastMsg ? decryptMessage(rawLastMsg) : "",
        lastMessageAt,
        unreadCount: Number(conv.unreadCount || 0),
        isOnline: Boolean(partner?.isOnline ?? conv.isOnline),
        lastSeen: partner?.lastSeen || conv.lastSeen || null,
    };
};

const Messages = () => {
    const { targetUserId: paramTargetUserId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const user = useSelector((store) => store.user);
    const connections = useSelector((store) => store.connections);
    const {
        conversations,
        messagesByUser,
        onlineUsers,
        lastSeenByUser,
        typingByUser,
        socketConnected,
        socketStatus,
    } = useSelector((store) => store.chat);

    const {
        joinChat,
        joinChatRooms,
        setActiveChatId,
        emitTyping,
        emitStopTyping,
        markAsRead,
        sendMessage,
        requestOnlineStatus,
        chatError,
        clearChatError,
    } = useSocket();

    const [selectedUserId, setSelectedUserId] = useState(null);
    const [mobileChatOpen, setMobileChatOpen] = useState(false);
    const [chatSearch, setChatSearch] = useState("");
    const [chatFilter, setChatFilter] = useState("all");
    const [inputText, setInputText] = useState("");
    const isLoggedIn = Boolean(user);
    const rawUserId = user?._id || user?.id || null;
    const currentUserId = rawUserId ? String(rawUserId) : null;
    const [isSidebarLoading, setIsSidebarLoading] = useState(isLoggedIn);
    const [failedMessagesUserId, setFailedMessagesUserId] = useState(null);
    const [isLoadingOlder, setIsLoadingOlder] = useState(false);
    const [sidebarError, setSidebarError] = useState("");

    const scrollAreaRef = useRef(null);
    const inputRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const prevScrollHeightRef = useRef(0);
    const shouldScrollToBottomRef = useRef(true);

    const isMobileChatOpen = Boolean(paramTargetUserId) || mobileChatOpen;

    // Fetch conversations & connections on mount
    useEffect(() => {
        if (!isLoggedIn) return;
        let isMounted = true;

        Promise.allSettled([
            axiosInstance.get("/chat/conversations"),
            axiosInstance.get("/user/connections"),
        ])
            .then(([convRes, connRes]) => {
                if (!isMounted) return;
                setSidebarError("");

                if (convRes.status === "fulfilled") {
                    const rawConvs =
                        convRes.value.data?.conversations ||
                        convRes.value.data?.data ||
                        convRes.value.data;
                    const normalized = Array.isArray(rawConvs)
                        ? rawConvs
                              .map(normalizeConversationItem)
                              .filter((c) => c.targetUserId)
                        : [];
                    dispatch(setConversations(normalized));
                }

                if (connRes.status === "fulfilled") {
                    const userList =
                        connRes.value.data?.users ||
                        connRes.value.data?.data ||
                        connRes.value.data;
                    dispatch(
                        addConnections(Array.isArray(userList) ? userList : []),
                    );
                }

                if (
                    convRes.status === "rejected" &&
                    connRes.status === "rejected"
                ) {
                    setSidebarError(
                        "Failed to load your conversations. Please try again.",
                    );
                }
            })
            .finally(() => {
                if (isMounted) setIsSidebarLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [isLoggedIn, dispatch]);

    // Merge existing conversations with accepted connections so all connections can be messaged
    const mergedChats = useMemo(() => {
        const map = new Map();

        (conversations || []).forEach((conv) => {
            const idStr = String(conv.targetUserId);
            if (!idStr || idStr === currentUserId) return;
            map.set(idStr, {
                ...conv,
                isOnline:
                    onlineUsers[idStr] !== undefined
                        ? onlineUsers[idStr]
                        : conv.isOnline,
                lastSeen: lastSeenByUser[idStr] || conv.lastSeen,
            });
        });

        (connections || []).forEach((conn) => {
            const idStr = String(conn._id || "");
            if (!idStr || idStr === currentUserId) return;
            if (map.has(idStr)) {
                const existing = map.get(idStr);
                map.set(idStr, {
                    ...existing,
                    user: {
                        ...existing.user,
                        firstName: conn.firstName || existing.user.firstName,
                        lastName: conn.lastName || existing.user.lastName,
                        photoUrl: conn.photoUrl || existing.user.photoUrl,
                        tagline: conn.tagline ?? existing.user.tagline,
                        gender: conn.gender || existing.user.gender,
                    },
                    isOnline:
                        onlineUsers[idStr] !== undefined
                            ? onlineUsers[idStr]
                            : Boolean(conn.isOnline ?? existing.isOnline),
                    lastSeen:
                        lastSeenByUser[idStr] ||
                        conn.lastSeen ||
                        existing.lastSeen,
                });
            } else {
                map.set(idStr, {
                    targetUserId: idStr,
                    user: {
                        _id: idStr,
                        firstName: conn.firstName || "Developer",
                        lastName: conn.lastName || "",
                        photoUrl: conn.photoUrl || "",
                        tagline: conn.tagline || "",
                        gender: conn.gender || "",
                    },
                    lastMessage: "",
                    lastMessageAt: null,
                    unreadCount: 0,
                    isOnline:
                        onlineUsers[idStr] !== undefined
                            ? onlineUsers[idStr]
                            : Boolean(conn.isOnline),
                    lastSeen: lastSeenByUser[idStr] || conn.lastSeen || null,
                });
            }
        });

        return Array.from(map.values()).sort((a, b) => {
            const timeA = a.lastMessageAt
                ? new Date(a.lastMessageAt).getTime()
                : 0;
            const timeB = b.lastMessageAt
                ? new Date(b.lastMessageAt).getTime()
                : 0;
            if (timeB !== timeA) return timeB - timeA;
            return Number(b.isOnline) - Number(a.isOnline);
        });
    }, [conversations, connections, onlineUsers, lastSeenByUser, currentUserId]);

    // Default select URL param or first conversation on desktop
    const activeTargetId = useMemo(() => {
        if (paramTargetUserId) return String(paramTargetUserId);
        if (selectedUserId) return selectedUserId;
        if (mergedChats.length > 0) return mergedChats[0].targetUserId;
        return null;
    }, [paramTargetUserId, selectedUserId, mergedChats]);

    const mergedChatIdsKey = useMemo(
        () => mergedChats.map((c) => c.targetUserId).join(","),
        [mergedChats],
    );

    // Ask socket for fresh online status and join chat rooms for visible chats
    useEffect(() => {
        if (socketConnected && mergedChatIdsKey) {
            const ids = mergedChatIdsKey.split(",");
            requestOnlineStatus(ids);
            joinChatRooms(ids);
        }
    }, [socketConnected, mergedChatIdsKey, requestOnlineStatus, joinChatRooms]);

    const isActiveThreadLoaded = Boolean(
        activeTargetId && messagesByUser[activeTargetId]?.loaded,
    );
    const isLoadingMessages = Boolean(
        activeTargetId &&
            !isActiveThreadLoaded &&
            failedMessagesUserId !== activeTargetId,
    );

    // Join chat room & mark read when activeTargetId or socket connectivity changes
    useEffect(() => {
        if (!activeTargetId || !isLoggedIn) {
            setActiveChatId(null);
            return;
        }

        setActiveChatId(activeTargetId);
        joinChat(activeTargetId);
        markAsRead(activeTargetId);

        return () => {
            setActiveChatId(null);
        };
    }, [
        activeTargetId,
        isLoggedIn,
        socketConnected,
        joinChat,
        markAsRead,
        setActiveChatId,
    ]);

    // Fetch initial 20 messages once per conversation
    useEffect(() => {
        if (!activeTargetId || !isLoggedIn || isActiveThreadLoaded) {
            return;
        }

        let isMounted = true;

        axiosInstance
            .get(`/chat/${activeTargetId}/messages`, {
                params: { limit: INITIAL_MESSAGE_LIMIT },
            })
            .then((response) => {
                if (!isMounted) return;
                const data = response.data || {};
                const rawList =
                    data.messages || data.data || (Array.isArray(data) ? data : []);

                const decrypted = rawList
                    .map(normalizeAndDecryptMessage)
                    .filter(Boolean)
                    .sort(
                        (a, b) =>
                            new Date(a.createdAt).getTime() -
                            new Date(b.createdAt).getTime(),
                    );

                const nextCursor =
                    data.nextCursor ||
                    (decrypted.length >= INITIAL_MESSAGE_LIMIT
                        ? decrypted[0]?._id
                        : null);

                const hasMore =
                    typeof data.hasMore === "boolean"
                        ? data.hasMore
                        : decrypted.length >= INITIAL_MESSAGE_LIMIT;

                shouldScrollToBottomRef.current = true;
                dispatch(
                    setMessagesForUser({
                        targetUserId: activeTargetId,
                        items: decrypted,
                        hasMore,
                        nextCursor,
                        page: 1,
                        prepend: false,
                    }),
                );
            })
            .catch((err) => {
                console.error("Failed to fetch messages:", err);
                if (isMounted) setFailedMessagesUserId(activeTargetId);
            });

        return () => {
            isMounted = false;
        };
    }, [activeTargetId, isLoggedIn, isActiveThreadLoaded, dispatch]);

    // Load older messages (pagination with limit=20)
    const handleLoadOlder = useCallback(async () => {
        if (!activeTargetId || isLoadingOlder) return;
        const threadState = messagesByUser[activeTargetId];
        if (!threadState?.hasMore) return;

        setIsLoadingOlder(true);
        const scrollEl = scrollAreaRef.current;
        prevScrollHeightRef.current = scrollEl ? scrollEl.scrollHeight : 0;
        shouldScrollToBottomRef.current = false;

        try {
            const nextPage = (threadState.page || 1) + 1;
            const params = { limit: INITIAL_MESSAGE_LIMIT };
            if (threadState.nextCursor) {
                params.before = threadState.nextCursor;
            } else {
                params.page = nextPage;
            }

            const response = await axiosInstance.get(
                `/chat/${activeTargetId}/messages`,
                { params },
            );
            const data = response.data || {};
            const rawList =
                data.messages || data.data || (Array.isArray(data) ? data : []);

            const decrypted = rawList
                .map(normalizeAndDecryptMessage)
                .filter(Boolean)
                .sort(
                    (a, b) =>
                        new Date(a.createdAt).getTime() -
                        new Date(b.createdAt).getTime(),
                );

            const nextCursor =
                data.nextCursor ||
                (decrypted.length >= INITIAL_MESSAGE_LIMIT
                    ? decrypted[0]?._id
                    : null);

            const hasMore =
                typeof data.hasMore === "boolean"
                    ? data.hasMore
                    : decrypted.length >= INITIAL_MESSAGE_LIMIT;

            dispatch(
                setMessagesForUser({
                    targetUserId: activeTargetId,
                    items: decrypted,
                    hasMore,
                    nextCursor,
                    page: nextPage,
                    prepend: true,
                }),
            );

            requestAnimationFrame(() => {
                if (scrollEl && prevScrollHeightRef.current) {
                    const diff =
                        scrollEl.scrollHeight - prevScrollHeightRef.current;
                    scrollEl.scrollTop = diff;
                }
            });
        } catch (err) {
            console.error("Failed to fetch older messages:", err);
        } finally {
            setIsLoadingOlder(false);
        }
    }, [activeTargetId, dispatch, isLoadingOlder, messagesByUser]);

    const activeThread = useMemo(() => {
        return activeTargetId ? messagesByUser[activeTargetId]?.items || [] : [];
    }, [activeTargetId, messagesByUser]);

    const hasMoreOlder = Boolean(
        activeTargetId && messagesByUser[activeTargetId]?.hasMore,
    );

    // Scroll to bottom when active thread receives new messages
    useEffect(() => {
        if (!shouldScrollToBottomRef.current) return;
        const el = scrollAreaRef.current;
        if (el) {
            el.scrollTop = el.scrollHeight;
        }
    }, [activeThread.length, activeTargetId]);

    const totalUnreadChats = useMemo(
        () => mergedChats.filter((c) => c.unreadCount > 0).length,
        [mergedChats],
    );

    const filteredChats = useMemo(() => {
        return mergedChats.filter((chat) => {
            const fullName =
                `${chat.user.firstName} ${chat.user.lastName}`.toLowerCase();
            const tagline = (chat.user.tagline || "").toLowerCase();
            const q = chatSearch.trim().toLowerCase();
            const matchesSearch =
                !q || fullName.includes(q) || tagline.includes(q);
            const matchesUnread =
                chatFilter === "all" || (chat.unreadCount || 0) > 0;
            return matchesSearch && matchesUnread;
        });
    }, [mergedChats, chatSearch, chatFilter]);

    const activePartner = useMemo(() => {
        if (!activeTargetId) return null;
        return (
            mergedChats.find(
                (c) => String(c.targetUserId) === String(activeTargetId),
            ) || null
        );
    }, [mergedChats, activeTargetId]);

    const isPartnerTyping = Boolean(
        activeTargetId && typingByUser[String(activeTargetId)],
    );

    const handleSelectChat = (id) => {
        shouldScrollToBottomRef.current = true;
        setSelectedUserId(id);
        setMobileChatOpen(true);
        navigate(`/messages/${id}`, { replace: true });
    };

    const handleInputChange = (e) => {
        const val = e.target.value;
        setInputText(val);
        if (!activeTargetId) return;

        emitTyping(activeTargetId);
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
            emitStopTyping(activeTargetId);
        }, 1800);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputText.trim() || !activeTargetId) return;

        shouldScrollToBottomRef.current = true;
        const textToSend = inputText;
        setInputText("");

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        emitStopTyping(activeTargetId);

        await sendMessage({
            targetUserId: activeTargetId,
            plainText: textToSend,
        });
    };

    const handleInsertCodeSnippet = () => {
        setInputText((prev) =>
            prev ? `${prev} \`const code = true;\`` : "`const code = true;`",
        );
        inputRef.current?.focus();
    };

    if (!user) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center px-4 bg-grid-pattern">
                <div className="w-full max-w-md rounded-2xl bg-[#111827] border border-slate-800 p-8 shadow-2xl text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
                        <MessageSquare className="w-7 h-7" />
                    </div>
                    <h2 className="text-xl font-bold text-white">
                        Sign In to Message Developers
                    </h2>
                    <p className="text-sm text-slate-400">
                        Connect with fellow developers to start real-time encrypted chats.
                    </p>
                    <Link
                        to="/login"
                        className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition"
                    >
                        Log In
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 max-w-7xl w-full mx-auto px-0 sm:px-6 py-0 sm:py-6 flex flex-col">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 bg-[#111827] sm:rounded-2xl border-y sm:border border-slate-800 overflow-hidden shadow-2xl h-[calc(100vh-4rem)] sm:h-[calc(100vh-7rem)] min-h-[540px]">
                {/* LEFT PANE: CONVERSATIONS LIST */}
                <aside
                    className={`${
                        isMobileChatOpen ? "hidden md:flex" : "flex"
                    } md:col-span-4 border-r border-slate-800 flex-col bg-[#0E1422] h-full overflow-hidden`}
                >
                    <div className="p-4 border-b border-slate-800 space-y-3 shrink-0">
                        <div className="flex items-center justify-between gap-2">
                            <h1 className="text-lg font-bold text-white">
                                Messages
                            </h1>
                            <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-mono-code border ${
                                    socketStatus === "connected"
                                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                        : socketStatus === "error" ||
                                            socketStatus === "disconnected"
                                          ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                                          : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                }`}
                            >
                                {socketStatus === "connected"
                                    ? "Socket Connected"
                                    : socketStatus === "error" ||
                                        socketStatus === "disconnected"
                                      ? "Socket Offline"
                                      : "Connecting..."}
                            </span>
                        </div>

                        {/* Search Input */}
                        <div className="relative">
                            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                            <input
                                type="text"
                                value={chatSearch}
                                onChange={(e) => setChatSearch(e.target.value)}
                                placeholder="Search connections..."
                                className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                            />
                            {chatSearch && (
                                <button
                                    type="button"
                                    onClick={() => setChatSearch("")}
                                    className="absolute right-2.5 top-2 text-slate-500 hover:text-slate-300"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex gap-1.5">
                            <button
                                type="button"
                                onClick={() => setChatFilter("all")}
                                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                    chatFilter === "all"
                                        ? "bg-indigo-600 text-white"
                                        : "bg-slate-900 text-slate-400 hover:text-white"
                                }`}
                            >
                                All Chats
                            </button>
                            <button
                                type="button"
                                onClick={() => setChatFilter("unread")}
                                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                    chatFilter === "unread"
                                        ? "bg-indigo-600 text-white"
                                        : "bg-slate-900 text-slate-400 hover:text-white"
                                }`}
                            >
                                Unread ({totalUnreadChats})
                            </button>
                        </div>
                    </div>

                    {/* Thread List */}
                    <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
                        {isSidebarLoading ? (
                            <div className="p-4 space-y-3 animate-pulse">
                                {[1, 2, 3, 4].map((i) => (
                                    <div
                                        key={i}
                                        className="flex items-center gap-3 p-2"
                                    >
                                        <div className="w-11 h-11 rounded-xl bg-slate-800 shrink-0" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-3.5 bg-slate-800 rounded w-28" />
                                            <div className="h-3 bg-slate-900 rounded w-40" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : sidebarError ? (
                            <div className="p-6 text-center space-y-2">
                                <AlertCircle className="w-6 h-6 text-rose-400 mx-auto" />
                                <p className="text-xs text-slate-400">
                                    {sidebarError}
                                </p>
                            </div>
                        ) : filteredChats.length === 0 ? (
                            <div className="p-8 text-center space-y-3">
                                <MessageSquare className="w-8 h-8 text-slate-600 mx-auto" />
                                <p className="text-xs text-slate-400">
                                    {chatSearch || chatFilter === "unread"
                                        ? "No matching chats found."
                                        : "Connect with developers first to start chatting."}
                                </p>
                                {!chatSearch && chatFilter === "all" && (
                                    <Link
                                        to="/discover"
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                                    >
                                        <Compass className="w-3.5 h-3.5" />
                                        <span>Discover Devs</span>
                                    </Link>
                                )}
                            </div>
                        ) : (
                            filteredChats.map((chat) => {
                                const fullName =
                                    `${chat.user.firstName} ${chat.user.lastName}`.trim();
                                const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    fullName,
                                )}&background=6366f1&color=fff&size=256`;
                                const avatarSrc =
                                    chat.user.photoUrl || fallbackAvatar;
                                const isSelected =
                                    String(chat.targetUserId) ===
                                    String(activeTargetId);
                                const isTyping =
                                    typingByUser[String(chat.targetUserId)];

                                return (
                                    <button
                                        key={chat.targetUserId}
                                        type="button"
                                        onClick={() =>
                                            handleSelectChat(chat.targetUserId)
                                        }
                                        className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                                            isSelected
                                                ? "bg-indigo-600/15 border-l-2 border-l-indigo-500"
                                                : "hover:bg-slate-900/70"
                                        }`}
                                    >
                                        <div className="relative shrink-0">
                                            <img
                                                src={avatarSrc}
                                                alt={fullName}
                                                className="w-11 h-11 rounded-xl object-cover border border-slate-700"
                                                onError={(e) => {
                                                    e.target.src = fallbackAvatar;
                                                }}
                                            />
                                            <span
                                                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#0E1422] ${
                                                    chat.isOnline
                                                        ? "bg-emerald-400"
                                                        : "bg-slate-500"
                                                }`}
                                            ></span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-semibold text-sm text-white truncate">
                                                    {fullName}
                                                </span>
                                                <span className="text-[10px] font-mono-code text-slate-500 shrink-0">
                                                    {formatTime(
                                                        chat.lastMessageAt,
                                                    )}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-2 mt-0.5">
                                                <p
                                                    className={`text-xs truncate ${
                                                        isTyping
                                                            ? "text-emerald-400 font-medium"
                                                            : "text-slate-400"
                                                    }`}
                                                >
                                                    {isTyping
                                                        ? "typing..."
                                                        : chat.lastMessage ||
                                                          chat.user.tagline ||
                                                          "Start a conversation..."}
                                                </p>
                                                {chat.unreadCount > 0 && (
                                                    <span className="px-1.5 py-0.5 min-w-[18px] text-center rounded-full text-[10px] font-bold bg-indigo-600 text-white shrink-0">
                                                        {chat.unreadCount}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </aside>

                {/* RIGHT PANE: ACTIVE CHAT WINDOW */}
                <section
                    className={`${
                        isMobileChatOpen ? "flex" : "hidden md:flex"
                    } md:col-span-8 flex-col bg-[#111827] h-full overflow-hidden`}
                >
                    {activePartner ? (
                        <>
                            {/* Active Chat Header */}
                            <div className="px-4 sm:px-6 py-3.5 border-b border-slate-800 flex items-center justify-between bg-[#0F1629]/80 shrink-0">
                                <div className="flex items-center gap-3 min-w-0">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMobileChatOpen(false);
                                            navigate("/messages", {
                                                replace: true,
                                            });
                                        }}
                                        className="md:hidden p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                                        aria-label="Back to chats"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                    </button>

                                    <div className="relative shrink-0">
                                        <img
                                            src={
                                                activePartner.user.photoUrl ||
                                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                    `${activePartner.user.firstName} ${activePartner.user.lastName}`.trim(),
                                                )}&background=6366f1&color=fff&size=256`
                                            }
                                            alt={activePartner.user.firstName}
                                            className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                                        />
                                        <span
                                            className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#0F1629] ${
                                                activePartner.isOnline
                                                    ? "bg-emerald-400"
                                                    : "bg-slate-500"
                                            }`}
                                        ></span>
                                    </div>

                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h2 className="font-bold text-sm sm:text-base text-white truncate">
                                                {activePartner.user.firstName}{" "}
                                                {activePartner.user.lastName}
                                            </h2>
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code bg-slate-800 text-slate-300 border border-slate-700 capitalize shrink-0">
                                                {activePartner.user.gender ||
                                                    "Other"}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 flex items-center gap-1.5 truncate">
                                            {isPartnerTyping ? (
                                                <span className="text-emerald-400 font-medium">
                                                    ● typing...
                                                </span>
                                            ) : activePartner.isOnline ? (
                                                <span className="text-emerald-400">
                                                    ● Online
                                                </span>
                                            ) : (
                                                <span className="text-slate-500">
                                                    ○{" "}
                                                    {formatLastSeen(
                                                        activePartner.lastSeen,
                                                    )}
                                                </span>
                                            )}
                                            {activePartner.user.tagline && (
                                                <>
                                                    <span>•</span>
                                                    <span className="truncate max-w-[180px] sm:max-w-xs">
                                                        {
                                                            activePartner.user
                                                                .tagline
                                                        }
                                                    </span>
                                                </>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <Link
                                        to="/connections"
                                        title="View Connections"
                                        className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
                                    >
                                        <UserCheck className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>

                            {/* Chat Error Banner */}
                            {chatError && (
                                <div className="px-4 py-2 bg-rose-500/10 border-b border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
                                    <span>{chatError}</span>
                                    <button
                                        type="button"
                                        onClick={clearChatError}
                                        className="text-rose-200 hover:text-white"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            )}

                            {/* Scrollable Message History */}
                            <div
                                ref={scrollAreaRef}
                                className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-grid-pattern"
                            >
                                {/* Load Older Messages (Pagination, limit 20) */}
                                {hasMoreOlder && (
                                    <div className="flex justify-center">
                                        <button
                                            type="button"
                                            onClick={handleLoadOlder}
                                            disabled={isLoadingOlder}
                                            className="px-3.5 py-1.5 rounded-full text-xs font-mono-code bg-slate-900 hover:bg-slate-800 text-indigo-300 border border-slate-700 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                                        >
                                            {isLoadingOlder ? (
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            ) : (
                                                <ChevronUp className="w-3.5 h-3.5" />
                                            )}
                                            <span>
                                                {isLoadingOlder
                                                    ? "Loading older messages..."
                                                    : "Load older messages (20)"}
                                            </span>
                                        </button>
                                    </div>
                                )}

                                <div className="text-center">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono-code bg-slate-900/90 text-slate-400 border border-slate-800">
                                        <Lock className="w-3 h-3 text-emerald-400" />
                                        <span>
                                            End-to-end encrypted thread • Wrap inline code in backticks
                                        </span>
                                    </span>
                                </div>

                                {isLoadingMessages ? (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
                                    </div>
                                ) : activeThread.length === 0 ? (
                                    <div className="text-center py-12 space-y-2">
                                        <p className="text-sm text-slate-400">
                                            No messages yet with{" "}
                                            <span className="text-white font-semibold">
                                                {activePartner.user.firstName}
                                            </span>
                                            .
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            Say hi or share a snippet to kick off a conversation!
                                        </p>
                                    </div>
                                ) : (
                                    activeThread.map((msg) => {
                                        const isMe = currentUserId
                                            ? String(msg.senderId) ===
                                              currentUserId
                                            : msg.senderId === "me" ||
                                              String(msg.senderId) !==
                                                  String(activeTargetId);
                                        return (
                                            <div
                                                key={msg._id}
                                                className={`flex ${
                                                    isMe
                                                        ? "justify-end"
                                                        : "justify-start"
                                                }`}
                                            >
                                                <div className="max-w-[82%] sm:max-w-[70%] space-y-1">
                                                    <div
                                                        className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-md ${
                                                            isMe
                                                                ? "bg-indigo-600 text-white rounded-br-sm"
                                                                : "bg-slate-800/95 text-slate-100 border border-slate-700/80 rounded-bl-sm"
                                                        }`}
                                                    >
                                                        <MessageContent
                                                            text={msg.text}
                                                        />
                                                    </div>
                                                    <div
                                                        className={`text-[10px] font-mono-code text-slate-500 flex items-center gap-1 ${
                                                            isMe
                                                                ? "justify-end"
                                                                : "justify-start"
                                                        }`}
                                                    >
                                                        <span>
                                                            {formatTime(
                                                                msg.createdAt,
                                                            )}
                                                        </span>
                                                        {isMe &&
                                                            (msg.isRead ? (
                                                                <CheckCheck className="w-3 h-3 text-emerald-400" />
                                                            ) : (
                                                                <Check className="w-3 h-3 text-slate-500" />
                                                            ))}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            {/* Message Composer Bar */}
                            <form
                                onSubmit={handleSendMessage}
                                className="p-3 sm:p-4 border-t border-slate-800 bg-[#0F1629] shrink-0"
                            >
                                <div className="flex items-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={handleInsertCodeSnippet}
                                        title="Insert Inline Code Snippet"
                                        className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-indigo-400 transition-colors shrink-0 cursor-pointer"
                                    >
                                        <Code className="w-4 h-4" />
                                    </button>
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={inputText}
                                        onChange={handleInputChange}
                                        placeholder="Write a message or paste `code`..."
                                        className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!inputText.trim()}
                                        className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/20 shrink-0 transition-all cursor-pointer"
                                    >
                                        <span className="hidden sm:inline">
                                            Send
                                        </span>
                                        <Send className="w-4 h-4" />
                                    </button>
                                </div>
                            </form>
                        </>
                    ) : (
                        /* No Chat Selected State */
                        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3 bg-grid-pattern">
                            <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                                <MessageSquare className="w-7 h-7" />
                            </div>
                            <h2 className="text-lg font-bold text-white">
                                Select a Conversation
                            </h2>
                            <p className="text-sm text-slate-400 max-w-xs">
                                Choose a developer from the sidebar to view encrypted message history or start chatting in real time.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default Messages;
