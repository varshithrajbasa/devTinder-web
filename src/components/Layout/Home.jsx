import { useSelector } from "react-redux";
import { Link } from "react-router";
import ProfileCard from "../shared/ProfileCard";

const Home = () => {
    const user = useSelector((store) => store.user);

    const sampleSkills = [
        "React",
        "TypeScript",
        "Node.js",
        "Python",
        "Docker",
        "GraphQL",
        "Go",
        "Tailwind CSS",
        "Next.js",
        "MongoDB",
        "Rust",
        "Kubernetes",
    ];

    const sampleDeveloper = {
        firstName: "Dev",
        lastName: "Jenkins",
        photoUrl:
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
        age: 27,
        gender: "Female",
        about: "Building scalable distributed systems with Go & React. Looking for open-source contributors and hackathon teammates.",
        skills: ["React", "Node.js", "Go", "PostgreSQL", "Docker"],
        isVerified: true,
    };

    return (
        <div className="w-full max-w-6xl mx-auto px-4 py-8 md:py-12 space-y-16">
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-base-300 via-base-200 to-base-300 border border-base-200 shadow-xl p-8 md:p-14">
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-80 h-80 bg-secondary/10 rounded-full blur-3xl pointer-events-none"></div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
                    <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs md:text-sm font-semibold">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                            The Global Developer Networking Platform
                        </div>

                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                            Discover & Connect with{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
                                Developers
                            </span>{" "}
                            Across the World
                        </h1>

                        <p className="text-base md:text-lg text-base-content/80 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                            <strong>Dev Connect</strong> is built by developers,
                            for developers. Break out of your local bubble to
                            discover talented coders across the globe, explore
                            their real-world tech stacks, review verified
                            skills, and send connection requests with a single
                            click.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                            {user ? (
                                <>
                                    <Link
                                        to="/profile"
                                        className="btn btn-primary btn-md md:btn-lg shadow-lg gap-2 w-full sm:w-auto"
                                    >
                                        <svg
                                            className="w-5 h-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                            />
                                        </svg>
                                        View Your Profile
                                    </Link>
                                    <Link
                                        to="/profile/edit"
                                        className="btn btn-outline btn-md md:btn-lg w-full sm:w-auto"
                                    >
                                        Update Skills & Bio
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/signup"
                                        className="btn btn-primary btn-md md:btn-lg shadow-lg gap-2 w-full sm:w-auto"
                                    >
                                        <span>Get Started Free</span>
                                        <svg
                                            className="w-5 h-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M14 5l7 7m0 0l-7 7m7-7H3"
                                            />
                                        </svg>
                                    </Link>
                                    <Link
                                        to="/login"
                                        className="btn btn-outline btn-md md:btn-lg w-full sm:w-auto"
                                    >
                                        Sign In
                                    </Link>
                                </>
                            )}
                        </div>

                        {/* Social proof / quick summary */}
                        <div className="pt-4 flex items-center justify-center lg:justify-start gap-6 text-xs text-base-content/60">
                            <span className="flex items-center gap-1.5">
                                <svg
                                    className="w-4 h-4 text-success"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2.5"
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                                Verified Tech Stacks
                            </span>
                            <span className="flex items-center gap-1.5">
                                <svg
                                    className="w-4 h-4 text-success"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2.5"
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                                Direct 1-Click Requests
                            </span>
                            <span className="flex items-center gap-1.5">
                                <svg
                                    className="w-4 h-4 text-success"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2.5"
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                                100% Engineer Focused
                            </span>
                        </div>
                    </div>

                    <div className="lg:col-span-5 flex justify-center">
                        <div className="w-full max-w-sm">
                            <ProfileCard
                                user={sampleDeveloper}
                                actionType="connect"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="space-y-8">
                <div className="text-center max-w-2xl mx-auto space-y-3">
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                        How Dev Connect Works
                    </h2>
                    <p className="text-base-content/70 text-sm md:text-base">
                        Connecting with fellow engineers shouldn't require
                        sending cold emails or navigating corporate recruiter
                        spam. Here is our streamlined developer-first flow:
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="card bg-base-200 border border-base-300 shadow-md hover:shadow-lg transition-all duration-200">
                        <div className="card-body p-6 space-y-3">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-xl mb-1">
                                01
                            </div>
                            <h3 className="card-title text-lg font-bold">
                                Discover Developers
                            </h3>
                            <p className="text-sm text-base-content/70 leading-relaxed">
                                Browse a live feed of software engineers from
                                across the globe, discover their latest
                                projects, and explore what they are building.
                            </p>
                        </div>
                    </div>

                    <div className="card bg-base-200 border border-base-300 shadow-md hover:shadow-lg transition-all duration-200">
                        <div className="card-body p-6 space-y-3">
                            <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center font-black text-xl mb-1">
                                02
                            </div>
                            <h3 className="card-title text-lg font-bold">
                                View Tech Stacks & Skills
                            </h3>
                            <p className="text-sm text-base-content/70 leading-relaxed">
                                Each profile clearly showcases the developer's
                                languages, frameworks, and tools so you can
                                learn what technology stack they work with.
                            </p>
                        </div>
                    </div>

                    <div className="card bg-base-200 border border-base-300 shadow-md hover:shadow-lg transition-all duration-200">
                        <div className="card-body p-6 space-y-3">
                            <div className="w-12 h-12 rounded-2xl bg-accent/10 text-accent flex items-center justify-center font-black text-xl mb-1">
                                03
                            </div>
                            <h3 className="card-title text-lg font-bold">
                                Send Connection Requests
                            </h3>
                            <p className="text-sm text-base-content/70 leading-relaxed">
                                Found someone doing inspiring work? Send a
                                connection request directly. Once connected,
                                collaborate on code, brainstorm ideas, and build
                                products together.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="space-y-8">
                <div className="text-center max-w-2xl mx-auto space-y-3">
                    <span className="badge badge-secondary badge-outline font-semibold px-3 py-2 text-xs">
                        Why Engineers Choose Us
                    </span>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                        Built for Genuine Developer Camaraderie
                    </h2>
                    <p className="text-base-content/70 text-sm md:text-base">
                        Traditional professional networks are crowded with sales
                        pitches and job ads. Dev Connect cuts out the noise to
                        focus strictly on peer-to-peer engineering connections.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="card bg-base-300 border border-base-200 shadow-sm p-6 space-y-3">
                        <div className="p-3 w-fit rounded-xl bg-primary/10 text-primary">
                            <svg
                                className="w-6 h-6"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                                />
                            </svg>
                        </div>
                        <h4 className="font-bold text-base">
                            Global Community
                        </h4>
                        <p className="text-xs text-base-content/70 leading-relaxed">
                            Connect with developers from North America, Europe,
                            Asia, Africa, and beyond. Diverse perspectives lead
                            to better architecture and cleaner code.
                        </p>
                    </div>

                    <div className="card bg-base-300 border border-base-200 shadow-sm p-6 space-y-3">
                        <div className="p-3 w-fit rounded-xl bg-secondary/10 text-secondary">
                            <svg
                                className="w-6 h-6"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                                />
                            </svg>
                        </div>
                        <h4 className="font-bold text-base">
                            Transparent Tech Stacks
                        </h4>
                        <p className="text-xs text-base-content/70 leading-relaxed">
                            Every profile puts the developer's skills,
                            languages, and tools front and center, giving you
                            instant insight into their technical interests.
                        </p>
                    </div>

                    <div className="card bg-base-300 border border-base-200 shadow-sm p-6 space-y-3">
                        <div className="p-3 w-fit rounded-xl bg-accent/10 text-accent">
                            <svg
                                className="w-6 h-6"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                />
                            </svg>
                        </div>
                        <h4 className="font-bold text-base">
                            Project Collaboration
                        </h4>
                        <p className="text-xs text-base-content/70 leading-relaxed">
                            Turn shared interests into shipping code. Find
                            co-founders, open-source maintainers, hackathon
                            partners, and peers for mock coding interviews.
                        </p>
                    </div>

                    <div className="card bg-base-300 border border-base-200 shadow-sm p-6 space-y-3">
                        <div className="p-3 w-fit rounded-xl bg-info/10 text-info">
                            <svg
                                className="w-6 h-6"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                />
                            </svg>
                        </div>
                        <h4 className="font-bold text-base">
                            Safe & Spam-Free
                        </h4>
                        <p className="text-xs text-base-content/70 leading-relaxed">
                            Only mutual connections can interact. You maintain
                            full control over who connects with you, keeping
                            your networking experience authentic and focused.
                        </p>
                    </div>
                </div>
            </section>

            <section className="card bg-base-200 border border-base-300 p-8 text-center space-y-6">
                <h3 className="text-xl md:text-2xl font-bold">
                    Connect Across Every Tech Stack
                </h3>
                <p className="text-sm text-base-content/70 max-w-xl mx-auto -mt-2">
                    Whatever your toolchain or language preference, you'll find
                    developers sharing the same passion:
                </p>
                <div className="flex flex-wrap justify-center gap-2 max-w-3xl mx-auto">
                    {sampleSkills.map((skill) => (
                        <span
                            key={skill}
                            className="badge badge-lg badge-neutral font-medium px-4 py-3 text-xs md:text-sm hover:badge-primary transition-all cursor-default"
                        >
                            #{skill}
                        </span>
                    ))}
                </div>
            </section>

            <section className="card bg-gradient-to-r from-primary/90 via-secondary/80 to-accent/90 text-primary-content p-8 md:p-12 shadow-2xl text-center space-y-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-black/10 backdrop-blur-[0.5px]"></div>
                <div className="relative z-10 max-w-2xl mx-auto space-y-4">
                    <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white">
                        Ready to Expand Your Developer Circle?
                    </h2>
                    <p className="text-white/90 text-sm md:text-base leading-relaxed">
                        Create your profile in less than 2 minutes, showcase
                        your tech stack, and start discovering engineers
                        building the future of software today.
                    </p>
                    <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
                        {user ? (
                            <Link
                                to="/profile"
                                className="btn btn-neutral bg-white text-gray-900 hover:bg-gray-100 border-none font-bold shadow-lg"
                            >
                                Go to Your Profile
                            </Link>
                        ) : (
                            <>
                                <Link
                                    to="/signup"
                                    className="btn btn-neutral bg-white text-gray-900 hover:bg-gray-100 border-none font-bold shadow-lg"
                                >
                                    Join Dev Connect Today
                                </Link>
                                <Link
                                    to="/login"
                                    className="btn btn-ghost text-white hover:bg-white/10 font-medium"
                                >
                                    Already a Member? Sign In
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
