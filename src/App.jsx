import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router";
import Body from "./components/Layout/Body";
import Home from "./components/Layout/Home";
import LogIn from "./components/Auth/LogIn";
import SignUp from "./components/Auth/SignUp";
import LogOut from "./components/Auth/LogOut";
import { Provider } from "react-redux";
import appStore from "./utils/appStore";
import Profile from "./components/Profile/Profile";
import EditProfile from "./components/Profile/EditProfile";
import ChangePassword from "./components/Profile/ChangePassword";
import Connections from "./components/Connections/Connections";
import Discover from "./components/Connections/Discover";
import Requests from "./components/Connections/Requests";
import Messages from "./components/Messages/Messages";
import NotFound from "./components/Layout/NotFound";
import { SocketProvider } from "./context/SocketProvider";
import { Analytics } from "@vercel/analytics/react";

function App() {
    return (
        <>
            <Provider store={appStore}>
                <SocketProvider>
                    <BrowserRouter basename={import.meta.env.BASE_URL}>
                        <Routes>
                            <Route path="/" element={<Body />}>
                                <Route path="/" element={<Home />} />
                                <Route path="/login" element={<LogIn />} />
                                <Route path="/signup" element={<SignUp />} />
                                <Route path="/logout" element={<LogOut />} />
                                <Route path="/profile" element={<Profile />} />
                                <Route
                                    path="/profile/edit"
                                    element={<EditProfile />}
                                />
                                <Route
                                    path="/change-password"
                                    element={<ChangePassword />}
                                />
                                <Route
                                    path="/connections"
                                    element={<Connections />}
                                />
                                <Route path="/discover" element={<Discover />} />
                                <Route path="/requests" element={<Requests />} />
                                <Route path="/messages" element={<Messages />} />
                                <Route
                                    path="/messages/:targetUserId"
                                    element={<Messages />}
                                />
                                <Route path="*" element={<NotFound />} />
                            </Route>
                        </Routes>
                    </BrowserRouter>
                </SocketProvider>
            </Provider>
            <Analytics />
        </>
    );
}

export default App;
