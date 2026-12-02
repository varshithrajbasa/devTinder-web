import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { io } from "socket.io-client";
import { SocketContext } from "./SocketContext";
import axiosInstance from "../api/apiClient";
import { encryptMessage, normalizeAndDecryptMessage } from "../utils/crypto";
import {
    setSocketStatus,
    setOnlineUsers,
    updateUserStatus,
    appendMessage,
    markConversationRead,
    markOutgoingMessagesRead,
    setTypingStatus,
} from "../utils/chatSlice";
import { updateConnectionPresence } from "../utils/connectionSlice";

export const SocketProvider = ({ children }) => {
    const user = useSelector((store) => store.user);
    const connections = useSelector((store) => store.connections);
    const conversations = useSelector((store) => store.chat?.conversations);
    const dispatch = useDispatch();
    const socketRef = useRef(null);
    const activeChatIdRef = useRef(null);
    const knownPartnerIdsRef = useRef(new Set());
    const [chatError, setChatError] = useState("");

    const isLoggedIn = Boolean(user);
    const rawUserId = user?._id || user?.id || null;
    const userId = rawUserId ? String(rawUserId) : null;

    useEffect(() => {
        const nextSet = new Set();
        (connections || []).forEach((c) => {
            if (c?._id) nextSet.add(String(c._id));
        });
        (conversations || []).forEach((c) => {
            if (c?.targetUserId) nextSet.add(String(c.targetUserId));
        });
        knownPartnerIdsRef.current = nextSet;
    }, [connections, conversations]);

    const markAsRead = useCallback(
        async (targetUserId) => {
            if (!targetUserId || !isLoggedIn) return;
            const idStr = String(targetUserId);
            dispatch(markConversationRead(idStr));
            if (socketRef.current?.connected) {
                socketRef.current.emit("markAsRead", { targetUserId: idStr });
            }
            try {
                await axiosInstance.patch(`/chat/${idStr}/read`);
            } catch (err) {
                console.error("Failed to mark messages as read:", err);
            }
        },
        [dispatch, isLoggedIn],
    );

    useEffect(() => {
        if (!isLoggedIn) {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
            dispatch(setSocketStatus("idle"));
            return;
        }

        const socketUrl =
            import.meta.env.VITE_API_URL || "http://localhost:3000";

        dispatch(setSocketStatus("connecting"));

        const socket = io(socketUrl, {
            withCredentials: true,
        });
        socketRef.current = socket;

        socket.on("connect", () => {
            dispatch(setSocketStatus("connected"));
            setChatError("");
            if (activeChatIdRef.current) {
                socket.emit("joinChat", {
                    targetUserId: activeChatIdRef.current,
                    ...(userId ? { userId } : {}),
                });
            }
        });

        socket.on("disconnect", () => {
            dispatch(setSocketStatus("disconnected"));
        });

        socket.on("connect_error", (err) => {
            console.error("Socket connection error:", err.message);
            dispatch(setSocketStatus("error"));
            setChatError(
                `Real-time connection unavailable (${err.message}). Messages still sync via REST.`,
            );
        });

        socket.on("onlineUsers", (payload) => {
            const ids = Array.isArray(payload)
                ? payload
                : payload?.userIds || payload?.onlineUsers || payload;
            dispatch(setOnlineUsers(ids));
        });

        socket.on("userStatus", (payload) => {
            if (!payload) return;
            dispatch(updateUserStatus(payload));
            dispatch(updateConnectionPresence(payload));
        });

        socket.on("onlineStatus", (payload) => {
            if (!payload) return;
            if (payload.userId) {
                dispatch(updateUserStatus(payload));
                dispatch(updateConnectionPresence(payload));
            } else if (Array.isArray(payload.statuses)) {
                payload.statuses.forEach((item) => {
                    dispatch(updateUserStatus(item));
                    dispatch(updateConnectionPresence(item));
                });
            }
        });

        const handleIncomingMessage = (rawMsg) => {
            const msg = normalizeAndDecryptMessage(rawMsg);
            if (!msg) return;

            let partnerId;
            if (userId) {
                partnerId =
                    String(msg.senderId) === userId
                        ? String(msg.receiverId || activeChatIdRef.current || "")
                        : String(msg.senderId);
            } else if (
                msg.senderId &&
                knownPartnerIdsRef.current.has(String(msg.senderId))
            ) {
                partnerId = String(msg.senderId);
            } else if (
                msg.receiverId &&
                knownPartnerIdsRef.current.has(String(msg.receiverId))
            ) {
                partnerId = String(msg.receiverId);
            } else if (activeChatIdRef.current) {
                partnerId = String(activeChatIdRef.current);
            } else {
                partnerId = String(msg.senderId || "");
            }

            if (!partnerId) return;

            dispatch(
                appendMessage({
                    targetUserId: partnerId,
                    message: msg,
                    currentUserId: userId,
                    activeChatUserId: activeChatIdRef.current,
                }),
            );

            const isFromPartner = userId
                ? String(msg.senderId) !== userId
                : String(msg.senderId) === partnerId;

            if (
                isFromPartner &&
                activeChatIdRef.current &&
                String(activeChatIdRef.current) === partnerId
            ) {
                markAsRead(partnerId);
            }
        };

        socket.on("receiveMessage", handleIncomingMessage);
        socket.on("messageReceived", handleIncomingMessage);
        socket.on("newMessage", handleIncomingMessage);

        socket.on("messagesRead", (payload) => {
            const partnerId =
                payload?.byUserId ||
                payload?.readerId ||
                payload?.userId ||
                payload?.targetUserId;
            if (partnerId) {
                dispatch(
                    markOutgoingMessagesRead({
                        partnerId: String(partnerId),
                        currentUserId: userId,
                    }),
                );
            }
        });

        socket.on("typing", (payload) => {
            const sender = payload?.userId || payload?.senderId;
            if (sender && (!userId || String(sender) !== userId)) {
                dispatch(
                    setTypingStatus({ userId: String(sender), isTyping: true }),
                );
            }
        });

        socket.on("stopTyping", (payload) => {
            const sender = payload?.userId || payload?.senderId;
            if (sender && (!userId || String(sender) !== userId)) {
                dispatch(
                    setTypingStatus({
                        userId: String(sender),
                        isTyping: false,
                    }),
                );
            }
        });

        socket.on("chatError", (err) => {
            const message =
                err?.message || (typeof err === "string" ? err : "Chat error");
            console.error("Socket chatError:", message);
            setChatError(message);
        });

        return () => {
            socket.disconnect();
            socketRef.current = null;
            dispatch(setSocketStatus("idle"));
        };
    }, [dispatch, isLoggedIn, userId, markAsRead]);

    const setActiveChatId = useCallback((targetUserId) => {
        activeChatIdRef.current = targetUserId ? String(targetUserId) : null;
    }, []);

    const joinChat = useCallback(
        (targetUserId) => {
            if (!targetUserId || !isLoggedIn) return;
            const idStr = String(targetUserId);
            activeChatIdRef.current = idStr;
            if (socketRef.current?.connected) {
                socketRef.current.emit("joinChat", {
                    targetUserId: idStr,
                    ...(userId ? { userId } : {}),
                });
            }
        },
        [isLoggedIn, userId],
    );

    const joinChatRooms = useCallback(
        (targetUserIds) => {
            if (
                !Array.isArray(targetUserIds) ||
                !isLoggedIn ||
                !socketRef.current?.connected
            ) {
                return;
            }
            targetUserIds.forEach((id) => {
                if (!id) return;
                socketRef.current.emit("joinChat", {
                    targetUserId: String(id),
                    ...(userId ? { userId } : {}),
                });
            });
        },
        [isLoggedIn, userId],
    );

    const emitTyping = useCallback((targetUserId) => {
        if (!targetUserId || !socketRef.current?.connected) return;
        socketRef.current.emit("typing", {
            targetUserId: String(targetUserId),
        });
    }, []);

    const emitStopTyping = useCallback((targetUserId) => {
        if (!targetUserId || !socketRef.current?.connected) return;
        socketRef.current.emit("stopTyping", {
            targetUserId: String(targetUserId),
        });
    }, []);

    const requestOnlineStatus = useCallback((userIds) => {
        if (!socketRef.current?.connected) return;
        socketRef.current.emit("getOnlineStatus", { userIds });
    }, []);

    const sendMessage = useCallback(
        async ({ targetUserId, plainText }) => {
            const trimmed = plainText?.trim();
            if (!trimmed || !targetUserId || !isLoggedIn) return;

            const idStr = String(targetUserId);
            const encryptedText = encryptMessage(trimmed);

            const optimisticMessage = {
                _id: `temp-${Date.now()}-${Math.random()}`,
                senderId: userId || "me",
                receiverId: idStr,
                text: trimmed,
                createdAt: new Date().toISOString(),
                isRead: false,
                isOptimistic: true,
            };

            dispatch(
                appendMessage({
                    targetUserId: idStr,
                    message: optimisticMessage,
                    currentUserId: userId,
                    activeChatUserId: activeChatIdRef.current,
                }),
            );

            if (socketRef.current?.connected) {
                socketRef.current.emit("sendMessage", {
                    targetUserId: idStr,
                    ...(userId ? { senderId: userId } : {}),
                    text: encryptedText,
                });
                return;
            }

            // Fallback to REST endpoint when socket is disconnected
            try {
                const response = await axiosInstance.post(
                    `/chat/${idStr}/messages`,
                    { text: encryptedText },
                );
                const saved =
                    response.data?.message ||
                    response.data?.data ||
                    response.data;
                const normalized = normalizeAndDecryptMessage(saved);
                if (normalized) {
                    dispatch(
                        appendMessage({
                            targetUserId: idStr,
                            message: normalized,
                            currentUserId: userId,
                            activeChatUserId: activeChatIdRef.current,
                        }),
                    );
                }
            } catch (err) {
                console.error("Failed to send message via REST:", err);
                setChatError(
                    err.response?.data?.message ||
                        "Failed to send message. Please try again.",
                );
            }
        },
        [dispatch, isLoggedIn, userId],
    );

    const value = useMemo(
        () => ({
            joinChat,
            joinChatRooms,
            setActiveChatId,
            emitTyping,
            emitStopTyping,
            markAsRead,
            sendMessage,
            requestOnlineStatus,
            chatError,
            clearChatError: () => setChatError(""),
        }),
        [
            joinChat,
            joinChatRooms,
            setActiveChatId,
            emitTyping,
            emitStopTyping,
            markAsRead,
            sendMessage,
            requestOnlineStatus,
            chatError,
        ],
    );

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    );
};
