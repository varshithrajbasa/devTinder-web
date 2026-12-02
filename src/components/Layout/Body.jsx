import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import NavBar from "./NavBar";
import Footer from "./Footer";
import axiosInstance from "../../api/apiClient";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "../../utils/userSlice";
import { addRequests } from "../../utils/requestSlice";
import { setConversations } from "../../utils/chatSlice";
import { decryptMessage } from "../../utils/crypto";

const Body = () => {
    const dispatch = useDispatch();
    const location = useLocation();
    const user = useSelector((store) => store.user);

    const isMessagesPage = location.pathname.startsWith("/messages");

    useEffect(() => {
        if (!["/login", "/signup", "/"].includes(location.pathname) && !user) {
            const fetchProfile = async () => {
                try {
                    const response = await axiosInstance.get("/profile/view");
                    dispatch(addUser(response.data.user));
                } catch (error) {
                    console.error("Error Fetching profile:", error);
                }
            };
            fetchProfile();
        }
    }, [dispatch, location.pathname, user]);

    const isLoggedIn = Boolean(user);

    useEffect(() => {
        if (!isLoggedIn) return;

        let isMounted = true;
        Promise.allSettled([
            axiosInstance.get("/user/requests/received"),
            axiosInstance.get("/chat/conversations"),
        ]).then(([reqRes, convRes]) => {
            if (!isMounted) return;
            if (reqRes.status === "fulfilled") {
                const reqList =
                    reqRes.value.data?.connectionRequests ||
                    reqRes.value.data?.requests ||
                    reqRes.value.data?.data ||
                    reqRes.value.data;
                dispatch(addRequests(Array.isArray(reqList) ? reqList : []));
            }
            if (convRes.status === "fulfilled") {
                const rawConvs =
                    convRes.value.data?.conversations ||
                    convRes.value.data?.data ||
                    convRes.value.data;
                if (Array.isArray(rawConvs)) {
                    const normalized = rawConvs.map((conv) => {
                        const partner =
                            conv.participant ||
                            conv.user ||
                            conv.otherUser ||
                            conv.targetUser ||
                            conv.withUser ||
                            conv;
                        const targetUserId = String(
                            partner?._id ||
                                conv.targetUserId ||
                                conv.userId ||
                                conv._id ||
                                "",
                        );
                        const rawLast =
                            typeof conv.lastMessage === "object" &&
                            conv.lastMessage !== null
                                ? conv.lastMessage.text ??
                                  conv.lastMessage.message ??
                                  conv.lastMessage.content ??
                                  ""
                                : conv.lastMessage || "";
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
                            lastMessage: rawLast ? decryptMessage(rawLast) : "",
                            lastMessageAt:
                                (typeof conv.lastMessage === "object" &&
                                conv.lastMessage !== null
                                    ? conv.lastMessage.createdAt
                                    : null) ||
                                conv.lastMessageAt ||
                                conv.updatedAt ||
                                null,
                            unreadCount: Number(conv.unreadCount || 0),
                            isOnline: Boolean(
                                partner?.isOnline ?? conv.isOnline,
                            ),
                            lastSeen: partner?.lastSeen || conv.lastSeen || null,
                        };
                    });
                    dispatch(
                        setConversations(
                            normalized.filter((c) => c.targetUserId),
                        ),
                    );
                }
            }
        });

        return () => {
            isMounted = false;
        };
    }, [dispatch, isLoggedIn]);

    return (
        <div className="min-h-screen flex flex-col bg-[#0B0F19] text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200">
            <NavBar />
            <main className="flex-1 flex flex-col bg-[#0B0F19]">
                <Outlet />
            </main>
            {!isMessagesPage && <Footer />}
        </div>
    );
};

export default Body;
