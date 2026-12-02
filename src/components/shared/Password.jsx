import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const Password = ({
    label,
    required,
    id,
    value,
    placeholder,
    onHandleBlur,
    onHandleChange,
    error,
}) => {
    const [showPassword, setShowPassword] = useState(false);
    return (
        <div className="flex flex-col">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5" htmlFor={id}>
                {label} {required && <span className="text-rose-400">*</span>}
            </label>
            <div className="relative">
                <input
                    id={id}
                    name={id}
                    type={showPassword ? "text" : "password"}
                    value={value}
                    onChange={onHandleChange}
                    onBlur={onHandleBlur}
                    placeholder={placeholder}
                    autoComplete="current-password"
                    className={`w-full px-3.5 py-2.5 pr-10 rounded-xl bg-slate-950 border text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors ${
                        error ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500" : "border-slate-800"
                    }`}
                />
                <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition-colors"
                    aria-label="Toggle password visibility"
                >
                    {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                    ) : (
                        <Eye className="w-4 h-4" />
                    )}
                </button>
            </div>
            {error && <span className="text-rose-400 text-xs mt-1">{error}</span>}
        </div>
    );
};

export default Password;
