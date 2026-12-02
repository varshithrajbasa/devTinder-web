import { ShieldCheck } from "lucide-react";

const UserCard = ({
    user = {},
    actions,
    children,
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
    )}&background=6366f1&color=fff&size=256`;

    const avatarSrc = photoUrl || fallbackAvatar;

    return (
        <div
            className={`rounded-2xl bg-[#111827] border border-slate-800 hover:border-indigo-500/40 p-5 flex flex-col justify-between gap-4 transition-all shadow-lg ${className}`}
        >
            <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                        <div className="relative shrink-0">
                            <img
                                src={avatarSrc}
                                alt={fullName}
                                className="w-14 h-14 rounded-2xl object-cover border border-slate-700"
                                onError={(e) => {
                                    e.target.src = fallbackAvatar;
                                }}
                            />
                        </div>

                        <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <h3 className="font-bold text-white text-base">
                                    {fullName}
                                </h3>
                                {isVerified && (
                                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                )}
                            </div>
                            {tagline?.trim() && (
                                <p className="text-xs text-indigo-300 font-medium line-clamp-2">
                                    {tagline}
                                </p>
                            )}
                            <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5 capitalize">
                                <span>{gender || "Other"}</span>
                                {calculatedAge && <span>• {calculatedAge} yrs</span>}
                            </p>
                        </div>
                    </div>
                </div>

                {about?.trim() ? (
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 line-clamp-3">
                        &ldquo;{about}&rdquo;
                    </p>
                ) : null}

                {skills && skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {skills.slice(0, 5).map((skill, index) => (
                            <span
                                key={index}
                                className="px-2 py-0.5 rounded-md text-[11px] font-mono-code bg-slate-900 text-slate-300 border border-slate-800"
                            >
                                {skill}
                            </span>
                        ))}
                        {skills.length > 5 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-code text-slate-500">
                                +{skills.length - 5}
                            </span>
                        )}
                    </div>
                )}
            </div>

            {actions && (
                <div className="pt-3 border-t border-slate-800/80">
                    {actions}
                </div>
            )}
            {children}
        </div>
    );
};

export default UserCard;
