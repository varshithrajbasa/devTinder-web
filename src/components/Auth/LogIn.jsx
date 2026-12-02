import { useState } from "react";
import axios from "../../api/apiClient";
import { Link, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { addUser } from "../../utils/userSlice";
import { emailValidator, passwordValidator } from "../../utils/validators";
import { Terminal, Eye, EyeOff, AlertCircle } from "lucide-react";

const LogIn = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [emailId, setEmailId] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({
        emailId: "",
        password: "",
        api: "",
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleEmailChange = (e) => {
        setEmailId(e.target.value);
        if (errors.emailId || errors.api) {
            setErrors((prev) => ({ ...prev, emailId: "", api: "" }));
        }
    };

    const handlePasswordChange = (e) => {
        setPassword(e.target.value);
        if (errors.password || errors.api) {
            setErrors((prev) => ({ ...prev, password: "", api: "" }));
        }
    };

    const handleEmailBlur = () => {
        if (emailId.trim()) {
            const isEmailValid = emailValidator(emailId);
            if (isEmailValid !== true) {
                setErrors((prev) => ({ ...prev, emailId: isEmailValid }));
            }
        }
    };

    const handlePasswordBlur = () => {
        if (password) {
            const isPasswordValid = passwordValidator(password);
            if (isPasswordValid !== true) {
                setErrors((prev) => ({ ...prev, password: isPasswordValid }));
            }
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        const emailValidation = emailValidator(emailId);
        const passwordValidation = passwordValidator(password);

        const newErrors = {
            emailId: emailValidation === true ? "" : emailValidation,
            password: passwordValidation === true ? "" : passwordValidation,
            api: "",
        };

        if (newErrors.emailId || newErrors.password) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post("/auth/login", {
                emailId: emailId.trim(),
                password,
            });
            const userData = response.data?.user;
            dispatch(addUser(userData));
            navigate("/discover");
        } catch (err) {
            console.error("Login error:", err);
            const apiMessage =
                err.response?.data?.message ||
                (typeof err.response?.data === "string"
                    ? err.response?.data
                    : "") ||
                err.message ||
                "Login failed. Please check your credentials.";
            setErrors((prev) => ({ ...prev, api: apiMessage }));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-1 flex items-center justify-center px-4 py-12 bg-grid-pattern min-h-[calc(100vh-4rem)]">
            <div className="w-full max-w-md rounded-2xl bg-[#111827] border border-slate-800 p-6 sm:p-8 shadow-2xl">
                <div className="text-center mb-6">
                    <div className="inline-flex w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 items-center justify-center text-indigo-400 mb-3 shadow-lg shadow-indigo-500/10">
                        <Terminal className="w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Welcome Back, Dev</h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Sign in to check your matches and connections.
                    </p>
                </div>

                {errors.api && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errors.api}</span>
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                            Email Address
                        </label>
                        <input
                            type="email"
                            required
                            value={emailId}
                            onChange={handleEmailChange}
                            onBlur={handleEmailBlur}
                            placeholder="you@domain.com"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                        {errors.emailId && (
                            <span className="text-xs text-rose-400 mt-1 block">
                                {errors.emailId}
                            </span>
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Password
                            </label>
                            <Link
                                to="/change-password"
                                className="text-xs text-indigo-400 hover:text-indigo-300"
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <div className="relative">
                            <input
                                id="login-pass"
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={handlePasswordChange}
                                onBlur={handlePasswordBlur}
                                placeholder="••••••••••••"
                                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition-colors"
                            >
                                {showPassword ? (
                                    <EyeOff className="w-4 h-4" />
                                ) : (
                                    <Eye className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                        {errors.password && (
                            <span className="text-xs text-rose-400 mt-1 block">
                                {errors.password}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                defaultChecked
                                className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>Keep session active</span>
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50 cursor-pointer"
                    >
                        {isLoading ? "Signing in..." : "Log In to DevConnect"}
                    </button>
                </form>

                <p className="text-center text-sm text-slate-400 mt-6">
                    New to DevConnect?{" "}
                    <Link
                        to="/signup"
                        className="text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default LogIn;
