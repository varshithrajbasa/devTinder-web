import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./userSlice";
import discoverReducer from "./discoverSlice";
import connectionReducer from "./connectionSlice";
import requestReducer from "./requestSlice";
import chatReducer from "./chatSlice";

const appStore = configureStore({
    reducer: {
        user: userReducer,
        discover: discoverReducer,
        connections: connectionReducer,
        requests: requestReducer,
        chat: chatReducer,
    },
});

export default appStore;
