import { Minus, Plus, ShieldCheck, Sparkles } from "lucide-react";

const ProfileCard = ({
    user = {},
    actionType = "preview",
    onConnect,
    onPass,
    className = "",
}) => {
    if (!user) return null;

    const {
        firstName = "Developer",
        lastName = "",
        photoUrl = "",
        age: userAge,
        yearOfBirth,
        gender = "",
        tagline = "",
        about = "",
        skills = [],
        isVerified = false,
    } = user;

    const fullName = `${firstName} ${lastName}`.trim() || "Developer";
    const calculatedAge =
        userAge ||
        (yearOfBirth ? new Date().getFullYear() - Number(yearOfBirth) : null);

    const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
        fullName,
    )}&background=6366f1&color=fff&size=512`;

    const avatarSrc = photoUrl || fallbackAvatar;

    return (
        <div
            className={`rounded-3xl bg-[#111827] border border-slate-800 overflow-hidden shadow-2xl transition-all duration-200 ${className}`}
        >
            <div className="relative h-72 sm:h-80 w-full bg-slate-900 overflow-hidden">
                <img
                    src={avatarSrc}
                    alt={fullName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.target.src = fallbackAvatar;
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-[#111827]/30 to-transparent"></div>

                <div className="absolute bottom-4 left-5 right-5 text-white">
                    <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-2xl font-extrabold tracking-tight">
                            {fullName}
                            {calculatedAge && (
                                <span className="font-normal text-slate-300 ml-1.5">
                                    {calculatedAge}
                                </span>
                            )}
                        </h2>
                        {isVerified && (
                            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                        )}
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-mono-code bg-slate-950/75 text-slate-200 border border-white/10 capitalize">
                            {gender || "Other"}
                        </span>
                    </div>
                    {tagline?.trim() && (
                        <p className="text-xs sm:text-sm text-indigo-300 font-medium mt-1 line-clamp-2">
                            {tagline}
                        </p>
                    )}
                </div>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
                <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                    {about?.trim() ||
                        "Passionate software engineer looking to connect and collaborate on awesome open-source projects."}
                </p>

                {skills && skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {skills.slice(0, 6).map((skill, i) => (
                            <span
                                key={i}
                                className="px-2.5 py-1 rounded-lg text-xs font-mono-code bg-slate-950 text-emerald-300 border border-slate-800"
                            >
                                {skill}
                            </span>
                        ))}
                        {skills.length > 6 && (
                            <span className="px-2 py-1 rounded-lg text-xs font-mono-code bg-slate-900 text-slate-400 border border-slate-800">
                                +{skills.length - 6} more
                            </span>
                        )}
                    </div>
                )}

                {actionType === "discover" ? (
                    <div className="flex justify-center items-center gap-6 pt-4 border-t border-slate-800">
                        <button
                            type="button"
                            onClick={onPass}
                            className="w-14 h-14 rounded-full bg-slate-900 hover:bg-rose-500/15 border border-slate-700 hover:border-rose-500/50 text-rose-400 flex items-center justify-center shadow-lg transition-all hover:scale-105 active:scale-95"
                            title="Ignore / Pass"
                            aria-label="Pass developer"
                        >
                            <Minus className="w-6 h-6" />
                        </button>
                        <button
                            type="button"
                            onClick={onConnect}
                            className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 to-emerald-500 text-white flex items-center justify-center shadow-xl shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
                            title="Interested / Connect"
                            aria-label="Send connection request"
                        >
                            <Plus className="w-6 h-6 fill-current" />
                        </button>
                    </div>
                ) : actionType === "connect" ? (
                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={onConnect}
                            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-colors flex items-center justify-center gap-1.5"
                        >
                            <Sparkles className="w-4 h-4" />
                            <span>Send Connection Request</span>
                        </button>
                    </div>
                ) : actionType === "preview" ? (
                    <div className="flex justify-center items-center gap-4 pt-4 border-t border-slate-800">
                        <button
                            type="button"
                            className="w-12 h-12 rounded-full bg-slate-900/60 border border-slate-800 text-slate-600 flex items-center justify-center cursor-not-allowed"
                            disabled
                        >
                            <Minus className="w-5 h-5" />
                        </button>
                        <button
                            type="button"
                            className="w-12 h-12 rounded-full bg-indigo-600/30 border border-indigo-500/30 text-indigo-400 flex items-center justify-center cursor-not-allowed"
                            disabled
                        >
                            <Plus className="w-5 h-5 fill-current" />
                        </button>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default ProfileCard;
