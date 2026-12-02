import { createSlice } from "@reduxjs/toolkit";

const discoverSlice = createSlice({
    name: "discover",
    initialState: null,
    reducers: {
        addUsers: (state, action) => {
            return action.payload;
        },
        appendUsers: (state, action) => {
            const incoming = Array.isArray(action.payload)
                ? action.payload
                : [];
            if (!state) return incoming;
            const existingIds = new Set(state.map((u) => String(u._id)));
            const uniqueNew = incoming.filter(
                (u) => u?._id && !existingIds.has(String(u._id)),
            );
            return [...state, ...uniqueNew];
        },
        removeUserFromFeed: (state, action) => {
            if (!state) return state;
            return state.filter((user) => user._id !== action.payload);
        },
        removeUsers: () => null,
    },
});

export const { addUsers, appendUsers, removeUserFromFeed, removeUsers } =
    discoverSlice.actions;

export default discoverSlice.reducer;
