import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import axios from "../../api/apiClient";
import {
    passwordValidator,
    confirmPasswordValidator,
} from "../../utils/validators";
import Password from "../shared/Password";
import { KeyRound, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";

const ChangePassword = () => {
    const user = useSelector((store) => store.user);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
    });

    const [errors, setErrors] = useState({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
        api: "",
    });

    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    if (!user) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center px-4 bg-grid-pattern">
                <div className="w-full max-w-md rounded-2xl bg-[#111827] border border-slate-800 p-8 shadow-2xl text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
                        <AlertCircle className="w-7 h-7" />
                    </div>
                    <h2 className="text-xl font-bold text-white">Access Denied</h2>
                    <p className="text-sm text-slate-400">
                        You must be logged in to change your password.
                    </p>
                    <Link
                        to="/login"
                        className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition"
                    >
                        Login Now
                    </Link>
                </div>
            </div>
        );
    }

    // Password strength computation
    const getPasswordStrength = (pass) => {
        if (!pass) return { score: 0, label: "Enter password", color: "bg-slate-700", width: "w-0" };
        let score = 0;
        if (pass.length >= 8) score++;
        if (/[A-Z]/.test(pass)) score++;
        if (/[0-9]/.test(pass)) score++;
        if (/[^A-Za-z0-9]/.test(pass)) score++;

        if (score <= 1) return { score, label: "Weak", color: "bg-rose-500", width: "w-1/4" };
        if (score === 2) return { score, label: "Fair", color: "bg-amber-500", width: "w-2/4" };
        if (score === 3) return { score, label: "Good", color: "bg-sky-500", width: "w-3/4" };
        return { score, label: "Strong", color: "bg-emerald-500", width: "w-full" };
    };

    const strength = getPasswordStrength(formData.newPassword);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        if (errors[name] || errors.api) {
            setErrors((prev) => ({ ...prev, [name]: "", api: "" }));
        }
        if (successMessage) {
            setSuccessMessage("");
        }
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        let validationResult = true;

        if (name === "currentPassword") {
            if (!value) {
                validationResult = "Current password is required.";
            }
        } else if (name === "newPassword") {
            validationResult = passwordValidator(value);
            if (
                validationResult === true &&
                formData.currentPassword &&
                value === formData.currentPassword
            ) {
                validationResult =
                    "New password must be different from current password.";
            }
            if (formData.confirmNewPassword) {
                const matchResult = confirmPasswordValidator(
                    value,
                    formData.confirmNewPassword,
                );
                setErrors((prev) => ({
                    ...prev,
                    confirmNewPassword: matchResult === true ? "" : matchResult,
                }));
            }
        } else if (name === "confirmNewPassword") {
            validationResult = confirmPasswordValidator(
                formData.newPassword,
                value,
            );
        }

        if (validationResult !== true) {
            setErrors((prev) => ({ ...prev, [name]: validationResult }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        let currentPassErr = "";
        if (!formData.currentPassword) {
            currentPassErr = "Current password is required.";
        }

        let newPassErr = passwordValidator(formData.newPassword);
        if (
            newPassErr === true &&
            formData.currentPassword &&
            formData.newPassword === formData.currentPassword
        ) {
            newPassErr =
                "New password must be different from current password.";
        }

        const confirmPassErr = confirmPasswordValidator(
            formData.newPassword,
            formData.confirmNewPassword,
        );

        const newErrors = {
            currentPassword: currentPassErr,
            newPassword: newPassErr === true ? "" : newPassErr,
            confirmNewPassword: confirmPassErr === true ? "" : confirmPassErr,
            api: "",
        };

        const hasErrors = Object.values(newErrors).some((err) => Boolean(err));
        if (hasErrors) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        setErrors((prev) => ({ ...prev, api: "" }));

        try {
            const payload = {
                currentPassword: formData.currentPassword,
                oldPassword: formData.currentPassword,
                password: formData.currentPassword,
                newPassword: formData.newPassword,
            };

            let response;
            try {
                response = await axios.patch("/profile/password/update", payload);
            } catch (patchErr) {
                if (
                    patchErr.response?.status === 404 ||
                    patchErr.response?.status === 405
                ) {
                    response = await axios.patch("/profile/password", payload);
                } else {
                    throw patchErr;
                }
            }

            const successMsg =
                response?.data?.message ||
                (typeof response?.data === "string" ? response?.data : "") ||
                "Password updated successfully! Redirecting...";

            setSuccessMessage(successMsg);
            setFormData({
                currentPassword: "",
                newPassword: "",
                confirmNewPassword: "",
            });

            setTimeout(() => {
                navigate("/logout");
            }, 1800);
        } catch (err) {
            console.error("Change password error:", err);
            const apiMessage =
                err.response?.data?.message ||
                (typeof err.response?.data === "string"
                    ? err.response?.data
                    : "") ||
                err.message ||
                "Failed to update password. Please verify your current password.";
            setErrors((prev) => ({ ...prev, api: apiMessage }));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-1 flex items-center justify-center px-4 py-12 bg-grid-pattern min-h-[calc(100vh-4rem)]">
            <div className="w-full max-w-md rounded-2xl bg-[#111827] border border-slate-800 p-6 sm:p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <KeyRound className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-white">Change Password</h1>
                        <p className="text-xs text-slate-400">
                            Update your account credentials securely.
                        </p>
                    </div>
                </div>

                {errors.api && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errors.api}</span>
                    </div>
                )}

                {successMessage && (
                    <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{successMessage}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Password
                        required={true}
                        label="Current Password"
                        id="currentPassword"
                        value={formData.currentPassword}
                        placeholder="Enter current password"
                        onHandleChange={handleChange}
                        onHandleBlur={handleBlur}
                        error={errors.currentPassword}
                    />

                    <div>
                        <Password
                            required={true}
                            label="New Password"
                            id="newPassword"
                            value={formData.newPassword}
                            placeholder="At least 8 characters"
                            onHandleChange={handleChange}
                            onHandleBlur={handleBlur}
                            error={errors.newPassword}
                        />
                        {/* Strength Meter */}
                        <div className="mt-2">
                            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                                <div
                                    className={`h-full ${strength.color} ${strength.width} transition-all duration-300`}
                                ></div>
                            </div>
                            <span className="text-[11px] font-mono-code text-slate-500 mt-1 inline-block">
                                Strength: {strength.label}
                            </span>
                        </div>
                    </div>

                    <Password
                        required={true}
                        label="Confirm New Password"
                        id="confirmNewPassword"
                        value={formData.confirmNewPassword}
                        placeholder="Repeat new password"
                        onHandleChange={handleChange}
                        onHandleBlur={handleBlur}
                        error={errors.confirmNewPassword}
                    />

                    <div className="pt-2 flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => navigate("/profile")}
                            className="flex-1 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm font-medium text-slate-300 hover:text-white transition flex items-center justify-center gap-1.5"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back</span>
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition disabled:opacity-50 cursor-pointer"
                        >
                            {isLoading ? "Updating..." : "Update Password"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;
