import { useSelector } from "react-redux";
import { Link } from "react-router";
import {
    Edit3,
    ShieldCheck,
    Mail,
    Calendar,
    AlertCircle,
    User,
} from "lucide-react";

const Profile = () => {
    const user = useSelector((store) => store.user);

    if (!user) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center px-4 bg-grid-pattern">
                <div className="w-full max-w-md rounded-2xl bg-[#111827] border border-slate-800 p-8 shadow-2xl text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
                        <AlertCircle className="w-7 h-7" />
                    </div>
                    <h2 className="text-xl font-bold text-white">
                        Profile Unavailable
                    </h2>
                    <p className="text-sm text-slate-400">
                        You need to be logged in to view your profile and manage your developer account.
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

    const {
        firstName = "Developer",
        lastName = "",
        emailId = "",
        photoUrl = "",
        gender = "",
        tagline = "",
        about,
        skills = [],
        createdAt,
    } = user;

    const yearOfBirth =
        user.yearOfBirth ||
        (user.age ? new Date().getFullYear() - user.age : null);
    const age =
        user.age ||
        (yearOfBirth ? new Date().getFullYear() - yearOfBirth : null);

    const fullName = `${firstName} ${lastName}`.trim();
    const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
        fullName,
    )}&background=6366f1&color=fff&size=256`;
    const avatarSrc = photoUrl || fallbackAvatar;

    const formattedDate = createdAt
        ? new Date(createdAt).toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
          })
        : "Recently";

    return (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
            {/* Profile Header Card */}
            <div className="rounded-2xl bg-[#111827] border border-slate-800 overflow-hidden shadow-xl">
                <div className="h-32 bg-gradient-to-r from-indigo-900/70 via-purple-900/50 to-slate-900 border-b border-slate-800"></div>
                <div className="px-6 sm:px-8 pb-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-6">
                        <div className="flex items-end gap-4">
                            <img
                                src={avatarSrc}
                                alt={fullName}
                                className="w-24 h-24 rounded-2xl object-cover border-4 border-[#111827] shadow-lg shrink-0"
                                onError={(e) => {
                                    e.target.src = fallbackAvatar;
                                }}
                            />
                            <div className="pb-1">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <h1 className="text-2xl font-bold text-white">
                                        {fullName}
                                    </h1>
                                    {(age || yearOfBirth) && (
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-code bg-slate-800 text-slate-300 border border-slate-700">
                                            {age ? `${age} yrs` : ""}
                                            {yearOfBirth ? ` • YOB ${yearOfBirth}` : ""}
                                        </span>
                                    )}
                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-code bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 capitalize">
                                        {gender || "Other"}
                                    </span>
                                </div>
                                {tagline?.trim() ? (
                                    <p className="text-sm text-indigo-300 font-medium mt-1">
                                        {tagline}
                                    </p>
                                ) : (
                                    <p className="text-xs text-slate-500 italic mt-1">
                                        No tagline set — add one in Edit Profile
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                to="/profile/edit"
                                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center gap-2 transition-colors shadow-md shadow-indigo-600/20"
                            >
                                <Edit3 className="w-4 h-4" />
                                <span>Edit Profile</span>
                            </Link>
                            <Link
                                to="/change-password"
                                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-sm font-medium flex items-center gap-2 transition-colors"
                            >
                                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                <span>Change Password</span>
                            </Link>
                        </div>
                    </div>

                    {/* Bio & Meta Grid */}
                    <div className="grid md:grid-cols-3 gap-6 pt-4 border-t border-slate-800/80">
                        <div className="md:col-span-2 space-y-5">
                            <div>
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    About
                                </h2>
                                <p className="text-sm text-slate-300 leading-relaxed">
                                    {about?.trim() ||
                                        "No bio provided yet. Click 'Edit Profile' to introduce yourself to fellow developers."}
                                </p>
                            </div>

                            <div>
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                    Tech Stack &amp; Skills
                                </h2>
                                {skills && skills.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {skills.map((skill, idx) => (
                                            <span
                                                key={idx}
                                                className="px-3 py-1 rounded-xl text-xs font-mono-code bg-indigo-500/10 text-indigo-300 border border-indigo-500/25"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-slate-500">
                                        No skills added yet.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Side detail card */}
                        <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 text-sm h-fit">
                            <div className="flex items-center gap-2.5 text-slate-300">
                                <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                                <span className="truncate">{emailId}</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-slate-300">
                                <User className="w-4 h-4 text-slate-500 shrink-0" />
                                <span className="capitalize">{gender || "Other"}</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-slate-300">
                                <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                                <span>Joined {formattedDate}</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-slate-300">
                                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span className="text-emerald-400 font-medium">Verified Dev</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
