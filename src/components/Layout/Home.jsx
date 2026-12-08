import { useSelector } from "react-redux";
import { Link } from "react-router";
import {
    GitBranch,
    ArrowRight,
    Compass,
    Layers,
    UserCheck,
    MessageSquareCode,
    Sparkles,
} from "lucide-react";
import ProfileCard from "../shared/ProfileCard";

const Home = () => {
    const user = useSelector((store) => store.user);

    const sampleDeveloper = {
        firstName: "Elena",
        lastName: "Rostova",
        photoUrl:
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80",
        age: 26,
        yearOfBirth: 2000,
        gender: "Female",
        tagline: "Backend & Distributed Systems Architect • Node.js & Kafka",
        about: "Building scalable real-time microservices with Node.js, Kafka & PostgreSQL. Always down for open-source collaboration.",
        skills: ["Node.js", "Kafka", "PostgreSQL", "Docker", "Redis", "TypeScript"],
        isVerified: true,
    };

    return (
        <div className="bg-grid-pattern flex-1 w-full">
            {/* Hero Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
                <div className="grid lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono-code">
                            <GitBranch className="w-3.5 h-3.5" />
                            <span>git checkout -b meaningful-connections</span>
                        </div>

                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
                            Match, Collaborate &amp; Ship Code with{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400">
                                Fellow Developers.
                            </span>
                        </h1>

                        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                            <strong className="text-slate-200">DevMerge</strong> is built by developers, for developers. Break out of your local bubble to discover talented coders across the globe, explore their real-world tech stacks, review verified skills, and send connection requests with a single click.
                        </p>

                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                            {user ? (
                                <>
                                    <Link
                                        to="/discover"
                                        className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-xl shadow-indigo-600/25 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        <Compass className="w-4 h-4 text-emerald-400" />
                                        <span>Explore Live Feed</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </Link>
                                    <Link
                                        to="/profile"
                                        className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold border border-slate-700 flex items-center gap-2 transition-all"
                                    >
                                        <span>View Your Profile</span>
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/signup"
                                        className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-xl shadow-indigo-600/25 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        <span>Create Developer Account</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </Link>
                                    <Link
                                        to="/login"
                                        className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold border border-slate-700 flex items-center gap-2 transition-all"
                                    >
                                        <Compass className="w-4 h-4 text-emerald-400" />
                                        <span>Explore Live Feed</span>
                                    </Link>
                                </>
                            )}
                        </div>

                        {/* Key Metrics */}
                        <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-800/80 max-w-lg mx-auto lg:mx-0 text-left hidden">
                            <div>
                                <div className="text-2xl font-bold text-white">12k+</div>
                                <div className="text-xs text-slate-400 mt-0.5">Active Builders</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-emerald-400">48k+</div>
                                <div className="text-xs text-slate-400 mt-0.5">Dev Matches</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-indigo-400">&lt;25ms</div>
                                <div className="text-xs text-slate-400 mt-0.5">Socket Latency</div>
                            </div>
                        </div>
                    </div>

                    {/* Right Visual: Interactive Profile Preview Card */}
                    <div className="lg:col-span-5 flex justify-center">
                        <div className="w-full max-w-md">
                            <ProfileCard user={sampleDeveloper} actionType="connect" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Feature Highlights Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono-code bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 mb-3">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Designed For Software Engineers</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">
                        Everything You Need to Find Your Next Co-Builder
                    </h2>
                    <p className="text-slate-400 mt-2 text-sm sm:text-base">
                        Designed around signal over noise—no endless recruiter spam, just developers building cool software.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 hover:border-indigo-500/40 transition-colors">
                        <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4">
                            <Layers className="w-5 h-5" />
                        </div>
                        <h3 className="text-lg font-bold text-white">Stack-Aware Discovery</h3>
                        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                            Browse developer cards tailored by primary tech stack, open-source interests, and years of experience. Swipe or click to express interest.
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 hover:border-emerald-500/40 transition-colors">
                        <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
                            <UserCheck className="w-5 h-5" />
                        </div>
                        <h3 className="text-lg font-bold text-white">Mutual Connection Requests</h3>
                        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                            Review incoming requests with full profile context before accepting. Keep your developer network curated and high-trust.
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#111827] border border-slate-800 hover:border-purple-500/40 transition-colors">
                        <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4">
                            <MessageSquareCode className="w-5 h-5" />
                        </div>
                        <h3 className="text-lg font-bold text-white">Real-Time Dev Messaging</h3>
                        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                            Instant chat with live presence indicators, unread counters, and inline backtick code formatting for sharing snippets effortlessly.
                        </p>
                    </div>
                </div>
            </section>

            {/* How It Works Flow */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
                <div className="rounded-3xl bg-[#111827]/70 border border-slate-800 p-8 sm:p-12">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <h2 className="text-2xl sm:text-3xl font-bold text-white">How DevMerge Works</h2>
                        <p className="text-slate-400 text-sm mt-2">A clean three-step flow to expand your developer circle.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="flex gap-4 items-start">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center font-mono-code font-bold shrink-0">
                                01
                            </div>
                            <div>
                                <h4 className="font-bold text-white text-base">Explore Profiles</h4>
                                <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                                    Browse active engineers worldwide, filter by skills, and inspect their github contributions and tech stacks.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4 items-start">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-mono-code font-bold shrink-0">
                                02
                            </div>
                            <div>
                                <h4 className="font-bold text-white text-base">Express Interest</h4>
                                <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                                    Send a connection request with 1 click. No cold corporate emails or awkward introductions required.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4 items-start">
                            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center font-mono-code font-bold shrink-0">
                                03
                            </div>
                            <div>
                                <h4 className="font-bold text-white text-base">Collaborate &amp; Build</h4>
                                <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                                    Once accepted, you are mutual connections. Team up for hackathons, review PRs, and ship side projects together.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
