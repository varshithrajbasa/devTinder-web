import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    conversations: [],
    messagesByUser: {},
    onlineUsers: {},
    lastSeenByUser: {},
    typingByUser: {},
    socketConnected: false,
    socketStatus: "idle",
};

const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        setSocketConnected: (state, action) => {
            state.socketConnected = Boolean(action.payload);
            state.socketStatus = action.payload ? "connected" : "disconnected";
        },
        setSocketStatus: (state, action) => {
            state.socketStatus = action.payload;
            state.socketConnected = action.payload === "connected";
        },
        setOnlineUsers: (state, action) => {
            const payload = action.payload;
            const nextMap = {};
            if (Array.isArray(payload)) {
                payload.forEach((id) => {
                    if (id) nextMap[String(id)] = true;
                });
            } else if (payload && typeof payload === "object") {
                Object.entries(payload).forEach(([id, val]) => {
                    nextMap[String(id)] = Boolean(val);
                });
            }
            state.onlineUsers = nextMap;
        },
        updateUserStatus: (state, action) => {
            const { userId, isOnline, online, lastSeen } = action.payload || {};
            if (!userId) return;
            const idStr = String(userId);
            const status = Boolean(isOnline ?? online);
            state.onlineUsers[idStr] = status;
            if (lastSeen) {
                state.lastSeenByUser[idStr] = lastSeen;
            }
            state.conversations = state.conversations.map((conv) =>
                String(conv.targetUserId) === idStr
                    ? {
                          ...conv,
                          isOnline: status,
                          ...(lastSeen ? { lastSeen } : {}),
                      }
                    : conv,
            );
        },
        setConversations: (state, action) => {
            const list = Array.isArray(action.payload) ? action.payload : [];
            state.conversations = list;
            list.forEach((conv) => {
                if (conv.targetUserId) {
                    const idStr = String(conv.targetUserId);
                    if (typeof conv.isOnline === "boolean") {
                        state.onlineUsers[idStr] = conv.isOnline;
                    }
                    if (conv.lastSeen) {
                        state.lastSeenByUser[idStr] = conv.lastSeen;
                    }
                }
            });
        },
        setMessagesForUser: (state, action) => {
            const {
                targetUserId,
                items = [],
                hasMore = false,
                nextCursor = null,
                page = 1,
                prepend = false,
            } = action.payload || {};
            if (!targetUserId) return;
            const idStr = String(targetUserId);
            const existing = state.messagesByUser[idStr]?.items || [];

            if (prepend) {
                const existingIds = new Set(existing.map((m) => String(m._id)));
                const uniqueOlder = items.filter(
                    (m) => !existingIds.has(String(m._id)),
                );
                state.messagesByUser[idStr] = {
                    items: [...uniqueOlder, ...existing],
                    hasMore,
                    nextCursor,
                    page,
                    loaded: true,
                };
            } else {
                const fetchedIds = new Set(items.map((m) => String(m._id)));
                const inFlightNew = existing.filter(
                    (m) => !fetchedIds.has(String(m._id)),
                );
                state.messagesByUser[idStr] = {
                    items: [...items, ...inFlightNew],
                    hasMore,
                    nextCursor,
                    page,
                    loaded: true,
                };
            }
        },
        appendMessage: (state, action) => {
            const { targetUserId, message, currentUserId, activeChatUserId } =
                action.payload || {};
            if (!targetUserId || !message) return;
            const idStr = String(targetUserId);

            if (!state.messagesByUser[idStr]) {
                state.messagesByUser[idStr] = {
                    items: [],
                    hasMore: false,
                    nextCursor: null,
                    page: 1,
                    loaded: true,
                };
            }

            const existingItems = state.messagesByUser[idStr].items;
            const msgId = String(message._id);

            // Replace matching optimistic pending message if present
            const optimisticIndex = existingItems.findIndex(
                (m) =>
                    m.isOptimistic &&
                    (String(m.senderId) === String(message.senderId) ||
                        m.senderId === "me") &&
                    m.text === message.text,
            );

            if (optimisticIndex !== -1) {
                existingItems[optimisticIndex] = {
                    ...message,
                    isOptimistic: false,
                };
            } else if (!existingItems.some((m) => String(m._id) === msgId)) {
                existingItems.push(message);
            }

            const isFromPartner = currentUserId
                ? String(message.senderId) !== String(currentUserId)
                : String(message.senderId) === idStr;
            const isViewingChat =
                activeChatUserId && String(activeChatUserId) === idStr;

            // Update conversation preview (or insert if brand new conversation)
            const convIndex = state.conversations.findIndex(
                (c) => String(c.targetUserId) === idStr,
            );
            if (convIndex !== -1) {
                const prevConv = state.conversations[convIndex];
                const updatedConv = {
                    ...prevConv,
                    lastMessage: message.text,
                    lastMessageAt: message.createdAt,
                    unreadCount:
                        isFromPartner && !isViewingChat
                            ? (prevConv.unreadCount || 0) + 1
                            : isViewingChat
                              ? 0
                              : prevConv.unreadCount || 0,
                };
                state.conversations.splice(convIndex, 1);
                state.conversations.unshift(updatedConv);
            } else {
                const profile = message.senderProfile;
                state.conversations.unshift({
                    targetUserId: idStr,
                    user: {
                        _id: idStr,
                        firstName: profile?.firstName || "Developer",
                        lastName: profile?.lastName || "",
                        photoUrl: profile?.photoUrl || "",
                        tagline: profile?.tagline || "",
                        gender: profile?.gender || "",
                    },
                    lastMessage: message.text,
                    lastMessageAt: message.createdAt,
                    unreadCount: isFromPartner && !isViewingChat ? 1 : 0,
                    isOnline: Boolean(state.onlineUsers[idStr]),
                    lastSeen: state.lastSeenByUser[idStr] || null,
                });
            }
        },
        markConversationRead: (state, action) => {
            const targetUserId = action.payload;
            if (!targetUserId) return;
            const idStr = String(targetUserId);
            state.conversations = state.conversations.map((conv) =>
                String(conv.targetUserId) === idStr
                    ? { ...conv, unreadCount: 0 }
                    : conv,
            );
            if (state.messagesByUser[idStr]) {
                state.messagesByUser[idStr].items = state.messagesByUser[
                    idStr
                ].items.map((m) =>
                    String(m.senderId) === idStr ? { ...m, isRead: true } : m,
                );
            }
        },
        markOutgoingMessagesRead: (state, action) => {
            const { partnerId, currentUserId } = action.payload || {};
            if (!partnerId) return;
            const idStr = String(partnerId);
            if (state.messagesByUser[idStr]) {
                state.messagesByUser[idStr].items = state.messagesByUser[
                    idStr
                ].items.map((m) =>
                    (currentUserId
                        ? String(m.senderId) === String(currentUserId)
                        : String(m.senderId) !== idStr)
                        ? { ...m, isRead: true }
                        : m,
                );
            }
        },
        setTypingStatus: (state, action) => {
            const { userId, isTyping } = action.payload || {};
            if (!userId) return;
            state.typingByUser[String(userId)] = Boolean(isTyping);
        },
        clearChatState: () => initialState,
    },
});

export const {
    setSocketConnected,
    setSocketStatus,
    setOnlineUsers,
    updateUserStatus,
    setConversations,
    setMessagesForUser,
    appendMessage,
    markConversationRead,
    markOutgoingMessagesRead,
    setTypingStatus,
    clearChatState,
} = chatSlice.actions;

export default chatSlice.reducer;
