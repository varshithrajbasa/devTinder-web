const Input = ({
    id,
    required,
    label,
    placeholder,
    value,
    onHandleChange,
    onHandleBlur,
    error,
    info,
    type = "text",
    className = "flex flex-col w-1/2",
}) => {
    return (
        <div className={className}>
            <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                {label} {required && <span className="text-rose-400">*</span>}
            </label>
            <input
                type={type}
                id={id}
                name={id}
                value={value}
                onChange={onHandleChange}
                onBlur={onHandleBlur}
                placeholder={placeholder}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors ${
                    error ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500" : "border-slate-800"
                }`}
            />
            {error && <span className="text-rose-400 text-xs mt-1">{error}</span>}
            {!error && info && (
                <span className="text-[11px] font-mono-code text-slate-500 mt-1">
                    {info}
                </span>
            )}
        </div>
    );
};

export default Input;
