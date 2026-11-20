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

function App() {
    return (
        <>
            <Provider store={appStore}>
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
                                path="/profile/change-password"
                                element={<ChangePassword />}
                            />
                        </Route>
                    </Routes>
                </BrowserRouter>
            </Provider>
        </>
    );
}

export default App;
