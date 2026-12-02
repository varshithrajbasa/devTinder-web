import { Code2 } from "lucide-react";
import { Link } from "react-router";

const Footer = () => {
    return (
        <footer className="border-t border-slate-800/80 bg-[#090D16] py-8 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
                <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-indigo-400" />
                    <span>
                        <strong className="text-slate-200">DevConnect</strong> —
                        Built for builders, open-source contributors &amp; pair
                        programmers.
                    </span>
                </div>
                <div className="flex items-center gap-6 text-xs font-mono-code">
                    <Link
                        to="/"
                        className="hover:text-indigo-400 transition-colors"
                    >
                        Overview
                    </Link>
                    <Link
                        to="/discover"
                        className="hover:text-indigo-400 transition-colors"
                    >
                        Discover
                    </Link>
                    <Link
                        to="/connections"
                        className="hover:text-indigo-400 transition-colors"
                    >
                        Network
                    </Link>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
