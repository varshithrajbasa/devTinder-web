import { createSlice } from "@reduxjs/toolkit";

const connectionSlice = createSlice({
    name: "connections",
    initialState: null,
    reducers: {
        addConnections: (state, action) => {
            return action.payload;
        },
        addSingleConnection: (state, action) => {
            if (!state) return [action.payload];
            return [action.payload, ...state];
        },
        removeConnection: (state, action) => {
            if (!state) return state;
            return state.filter(
                (connection) => connection._id !== action.payload,
            );
        },
        updateConnectionPresence: (state, action) => {
            if (!state) return state;
            const { userId, isOnline, lastSeen } = action.payload || {};
            if (!userId) return state;
            return state.map((conn) =>
                String(conn._id) === String(userId)
                    ? {
                          ...conn,
                          isOnline: Boolean(isOnline),
                          ...(lastSeen ? { lastSeen } : {}),
                      }
                    : conn,
            );
        },
        clearConnections: () => null,
    },
});

export const {
    addConnections,
    addSingleConnection,
    removeConnection,
    updateConnectionPresence,
    clearConnections,
} = connectionSlice.actions;

export default connectionSlice.reducer;
