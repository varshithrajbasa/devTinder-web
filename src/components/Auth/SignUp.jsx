import { useState } from "react";
import axios from "../../api/apiClient";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "../../utils/userSlice";
import {
    emailValidator,
    passwordValidator,
    confirmPasswordValidator,
    nameValidator,
    yearOfBirthValidator,
    genderValidator,
    skillsValidator,
    taglineValidator,
} from "../../utils/validators";
import Password from "../shared/Password";
import Input from "../shared/Input";
import { UserPlus, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";

const SignUp = ({ isEdit = false, user: propUser = null, onSuccess }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const reduxUser = useSelector((store) => store.user);
    const currentUser = propUser || (isEdit ? reduxUser : null);

    const getInitialYear = (usr) => {
        if (!usr) return "";
        if (usr.yearOfBirth) return String(usr.yearOfBirth);
        if (usr.age) return String(new Date().getFullYear() - usr.age);
        return "";
    };

    const [formData, setFormData] = useState(() => ({
        firstName: currentUser?.firstName || "",
        lastName: currentUser?.lastName || "",
        emailId: currentUser?.emailId || "",
        password: "",
        re_password: "",
        yearOfBirth: getInitialYear(currentUser),
        gender: currentUser?.gender || "",
        skills: Array.isArray(currentUser?.skills)
            ? currentUser.skills.join(", ")
            : currentUser?.skills || "",
        photoUrl: currentUser?.photoUrl || "",
        tagline: currentUser?.tagline || "",
        about: currentUser?.about || "",
    }));

    const [errors, setErrors] = useState({
        firstName: "",
        lastName: "",
        emailId: "",
        password: "",
        re_password: "",
        yearOfBirth: "",
        gender: "",
        skills: "",
        photoUrl: "",
        tagline: "",
        about: "",
        api: "",
    });

    const [isLoading, setIsLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");

    if (isEdit && !currentUser) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center px-4 bg-grid-pattern">
                <div className="w-full max-w-md rounded-2xl bg-[#111827] border border-slate-800 p-8 shadow-2xl text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
                        <AlertCircle className="w-7 h-7" />
                    </div>
                    <h2 className="text-xl font-bold text-white">
                        Access Denied
                    </h2>
                    <p className="text-sm text-slate-400">
                        You need to be logged in to edit your profile.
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

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name] || errors.api) {
            setErrors((prev) => ({ ...prev, [name]: "", api: "" }));
        }
        if (successMsg) {
            setSuccessMsg("");
        }
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        let validationResult = true;

        if (name === "firstName") {
            validationResult = nameValidator(value, "First Name");
        } else if (name === "lastName" && value.trim()) {
            validationResult = nameValidator(value, "Last Name");
        } else if (name === "emailId" && !isEdit) {
            validationResult = emailValidator(value);
        } else if (name === "password" && !isEdit) {
            validationResult = passwordValidator(value);
            if (formData.re_password) {
                const matchResult = confirmPasswordValidator(
                    value,
                    formData.re_password,
                );
                setErrors((prev) => ({
                    ...prev,
                    re_password: matchResult === true ? "" : matchResult,
                }));
            }
        } else if (name === "re_password" && !isEdit) {
            validationResult = confirmPasswordValidator(
                formData.password,
                value,
            );
        } else if (name === "yearOfBirth") {
            validationResult = yearOfBirthValidator(value);
        } else if (name === "gender" && value) {
            validationResult = genderValidator(value);
        } else if (name === "skills" && value.trim()) {
            validationResult = skillsValidator(value);
        } else if (name === "tagline") {
            validationResult = taglineValidator(value);
        }

        if (validationResult !== true) {
            setErrors((prev) => ({ ...prev, [name]: validationResult }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const fnError = nameValidator(formData.firstName, "First Name");
        const lnError = nameValidator(formData.lastName, "Last Name");
        const yobError = yearOfBirthValidator(formData.yearOfBirth);
        const genderError = genderValidator(formData.gender);
        const skillsError = skillsValidator(formData.skills);
        const taglineError = taglineValidator(formData.tagline);

        let emailError = true;
        let passwordError = true;
        let rePasswordError = true;

        if (!isEdit) {
            emailError = emailValidator(formData.emailId);
            passwordError = passwordValidator(formData.password);
            rePasswordError = confirmPasswordValidator(
                formData.password,
                formData.re_password,
            );
        }

        const newErrors = {
            firstName: fnError === true ? "" : fnError,
            lastName: lnError === true ? "" : lnError,
            emailId: emailError === true ? "" : emailError,
            password: passwordError === true ? "" : passwordError,
            re_password: rePasswordError === true ? "" : rePasswordError,
            yearOfBirth: yobError === true ? "" : yobError,
            gender: genderError === true ? "" : genderError,
            skills: skillsError === true ? "" : skillsError,
            photoUrl: "",
            tagline: taglineError === true ? "" : taglineError,
            about: "",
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
            const fields = [
                "firstName",
                "lastName",
                "yearOfBirth",
                "skills",
                "gender",
                "photoUrl",
                "tagline",
                "about",
            ];
            const payload = {};
            fields.forEach((field) => {
                if (field === "skills") {
                    payload.skills = formData.skills
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean);
                } else if (field === "yearOfBirth") {
                    payload.yearOfBirth = Number(formData.yearOfBirth);
                } else if (formData[field] !== undefined) {
                    payload[field] = formData[field].trim();
                }
            });
            if (isEdit) {
                const response = await axios.patch("/profile/edit", payload);
                const updatedUser = response.data.user;

                dispatch(addUser(updatedUser));
                setSuccessMsg("Profile updated successfully!");

                if (onSuccess) {
                    onSuccess(updatedUser);
                } else {
                    setTimeout(() => {
                        navigate("/profile");
                    }, 1200);
                }
            } else {
                payload.emailId = formData.emailId;
                payload.password = formData.password;
                const response = await axios.post("/auth/signup", payload);
                const userData = response.data?.user;

                setSuccessMsg(
                    "Sign Up Successful! Redirecting you to Login...",
                );
                dispatch(addUser(userData));
                setTimeout(() => {
                    navigate("/login");
                }, 1200);
            }
        } catch (err) {
            console.error(
                `${isEdit ? "Update profile" : "Signup"} error:`,
                err,
            );
            const apiMessage =
                err.response?.data?.message ||
                (typeof err.response?.data === "string"
                    ? err.response?.data
                    : "") ||
                err.message ||
                `${isEdit ? "Profile update" : "Registration"} failed. Please try again.`;
            setErrors((prev) => ({ ...prev, api: apiMessage }));
        } finally {
            setIsLoading(false);
        }
    };

    const maxBirthYear = new Date().getFullYear() - 10;

    return (
        <div className="flex-1 flex items-center justify-center px-4 py-12 bg-grid-pattern min-h-[calc(100vh-4rem)]">
            <div className="w-full max-w-lg rounded-2xl bg-[#111827] border border-slate-800 p-6 sm:p-8 shadow-2xl">
                {isEdit && (
                    <button
                        type="button"
                        onClick={() => navigate("/profile")}
                        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Profile</span>
                    </button>
                )}

                <div className="text-center mb-6">
                    <div className="inline-flex w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 items-center justify-center text-indigo-400 mb-3 shadow-lg shadow-indigo-500/10">
                        <UserPlus className="w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">
                        {isEdit
                            ? "Edit Developer Profile"
                            : "Create Your DevConnect Account"}
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        {isEdit
                            ? "Customize how your profile card appears across DevConnect."
                            : "Join thousands of developers collaborating worldwide."}
                    </p>
                </div>

                {errors.api && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errors.api}</span>
                    </div>
                )}

                {successMsg && (
                    <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{successMsg}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* First Name & Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            id="firstName"
                            required={true}
                            label="First Name"
                            placeholder="Aarav"
                            value={formData.firstName}
                            onHandleChange={handleChange}
                            onHandleBlur={handleBlur}
                            error={errors.firstName}
                            className="flex flex-col"
                        />
                        <Input
                            id="lastName"
                            required={true}
                            label="Last Name"
                            placeholder="Sharma"
                            value={formData.lastName}
                            onHandleChange={handleChange}
                            onHandleBlur={handleBlur}
                            error={errors.lastName}
                            className="flex flex-col"
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label
                            className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                            htmlFor="email"
                        >
                            Email Address{" "}
                            {isEdit ? (
                                <span className="text-[11px] font-mono-code text-slate-500">
                                    (Read-only)
                                </span>
                            ) : (
                                <span className="text-rose-400">*</span>
                            )}
                        </label>
                        <input
                            id="email"
                            name="emailId"
                            type="email"
                            required={!isEdit}
                            value={formData.emailId}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            autoComplete="email"
                            disabled={isEdit}
                            className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors ${
                                isEdit
                                    ? "opacity-60 cursor-not-allowed bg-slate-900 border-slate-800"
                                    : errors.emailId
                                      ? "border-rose-500"
                                      : "border-slate-800"
                            }`}
                            placeholder="you@domain.com"
                        />
                        {errors.emailId && (
                            <span className="text-rose-400 text-xs mt-1 block">
                                {errors.emailId}
                            </span>
                        )}
                    </div>

                    {/* Passwords (only on SignUp) */}
                    {!isEdit && (
                        <div className="space-y-4">
                            <Password
                                required={true}
                                label="Password"
                                id="password"
                                value={formData.password}
                                placeholder="Min. 8 characters"
                                onHandleChange={handleChange}
                                onHandleBlur={handleBlur}
                                error={errors.password}
                            />
                            <Password
                                required={true}
                                label="Confirm Password"
                                id="re_password"
                                value={formData.re_password}
                                placeholder="Re-enter password"
                                onHandleChange={handleChange}
                                onHandleBlur={handleBlur}
                                error={errors.re_password}
                            />
                        </div>
                    )}

                    {/* Year of Birth & Gender */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            id="yearOfBirth"
                            name="yearOfBirth"
                            required={true}
                            label="Year of Birth"
                            value={formData.yearOfBirth}
                            onHandleChange={handleChange}
                            onHandleBlur={handleBlur}
                            placeholder="2000"
                            max={maxBirthYear}
                            min={new Date().getFullYear() - 100}
                            type="number"
                            info={`At least 10 yrs (${maxBirthYear} or earlier)`}
                            error={errors.yearOfBirth}
                            className="flex flex-col"
                        />

                        <div className="flex flex-col">
                            <label
                                htmlFor="gender"
                                className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                            >
                                Gender <span className="text-rose-400">*</span>
                            </label>
                            <select
                                id="gender"
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border text-slate-100 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors ${
                                    errors.gender
                                        ? "border-rose-500"
                                        : "border-slate-800"
                                }`}
                            >
                                <option value="">Select gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                            {errors.gender && (
                                <span className="text-rose-400 text-xs mt-1 block">
                                    {errors.gender}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Skills */}
                    <div>
                        <label
                            htmlFor="skills"
                            className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                            Skills{" "}
                            <span className="text-[11px] font-mono-code text-slate-500">
                                (comma-separated, min 1)
                            </span>
                        </label>
                        <input
                            type="text"
                            id="skills"
                            name="skills"
                            value={formData.skills}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="React, Node.js, MongoDB, TypeScript"
                            className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors ${
                                errors.skills
                                    ? "border-rose-500"
                                    : "border-slate-800"
                            }`}
                        />
                        {errors.skills && (
                            <span className="text-rose-400 text-xs mt-1 block">
                                {errors.skills}
                            </span>
                        )}
                    </div>

                    {/* Edit fields: tagline, photoUrl & about */}
                    {isEdit && (
                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label
                                        htmlFor="tagline"
                                        className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
                                    >
                                        Tagline
                                    </label>
                                    <span className="text-[11px] font-mono-code text-slate-500">
                                        {formData.tagline.length}/200
                                    </span>
                                </div>
                                <input
                                    type="text"
                                    id="tagline"
                                    name="tagline"
                                    maxLength={200}
                                    value={formData.tagline}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    placeholder="e.g. Full-Stack Node.js & React Engineer building open-source tools"
                                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors ${
                                        errors.tagline
                                            ? "border-rose-500"
                                            : "border-slate-800"
                                    }`}
                                />
                                {errors.tagline && (
                                    <span className="text-rose-400 text-xs mt-1 block">
                                        {errors.tagline}
                                    </span>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="photoUrl"
                                    className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                                >
                                    Photo URL
                                </label>
                                <input
                                    type="url"
                                    id="photoUrl"
                                    name="photoUrl"
                                    value={formData.photoUrl}
                                    onChange={handleChange}
                                    placeholder="https://images.unsplash.com/..."
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm font-mono-code focus:outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="about"
                                    className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                                >
                                    About (Bio)
                                </label>
                                <textarea
                                    id="about"
                                    name="about"
                                    value={formData.about}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Tell the community about your coding journey and interests..."
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
                                ></textarea>
                            </div>
                        </div>
                    )}

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50 cursor-pointer"
                        >
                            {isLoading
                                ? isEdit
                                    ? "Saving Changes..."
                                    : "Creating Account..."
                                : isEdit
                                  ? "Save Changes"
                                  : "Create Account & Continue"}
                        </button>
                    </div>

                    {!isEdit && (
                        <p className="text-center text-sm text-slate-400 mt-4">
                            Already have an account?{" "}
                            <Link
                                to="/login"
                                className="text-indigo-400 hover:text-indigo-300 font-semibold"
                            >
                                Log In
                            </Link>
                        </p>
                    )}
                </form>
            </div>
        </div>
    );
};

export default SignUp;
