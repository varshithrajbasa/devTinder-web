import { Link } from "react-router";
import { ArrowRight, Compass, Home, Terminal } from "lucide-react";

const NotFound = () => (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden bg-grid-pattern px-4 py-16">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/10 blur-3xl" />

        <div className="relative w-full max-w-xl rounded-3xl border border-slate-800 bg-[#111827]/90 p-8 text-center shadow-2xl shadow-black/30 sm:p-12">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300">
                <Terminal className="h-6 w-6" />
            </div>

            <p className="font-mono-code text-xs uppercase tracking-[0.25em] text-indigo-300">
                Error 404 · Route not found
            </p>
            <h1 className="mt-4 text-7xl font-extrabold tracking-tight text-white sm:text-8xl">
                404
            </h1>
            <h2 className="mt-3 text-xl font-bold text-slate-100 sm:text-2xl">
                Looks like this page went off the grid.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400 sm:text-base">
                The link may be broken, or the page may have moved. Let’s get
                you back to building connections.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                    to="/"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
                >
                    <Home className="h-4 w-4" />
                    Back to home
                </Link>
                <Link
                    to="/discover"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-indigo-500/50 hover:bg-slate-800"
                >
                    <Compass className="h-4 w-4 text-emerald-400" />
                    Explore developers
                    <ArrowRight className="h-4 w-4" />
                </Link>
            </div>
        </div>
    </section>
);

export default NotFound;
