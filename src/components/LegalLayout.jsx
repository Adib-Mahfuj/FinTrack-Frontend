import {useEffect} from "react";
import {Link} from "react-router-dom";
import {ArrowLeft} from "lucide-react";
import {assets} from "../assets/assests.js";
import {LAST_UPDATED, SERVICE_NAME} from "../util/legalInfo.js";

export const LegalSection = ({title, children}) => (
    <section className="mt-10">
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-gray-600">{children}</div>
    </section>
);

export const LegalList = ({items}) => (
    <ul className="list-disc space-y-1.5 pl-5">
        {items.map((item, index) => (
            <li key={index}>{item}</li>
        ))}
    </ul>
);

const LEGAL_LINK = "font-medium text-blue-600 transition-colors duration-200 hover:text-blue-700";

// Shared frame of the public legal pages
const LegalLayout = ({pageTitle, title, intro, children}) => {
    useEffect(() => {
        document.title = `${pageTitle} · ${SERVICE_NAME}`;
    }, [pageTitle]);

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-5 sm:px-8">
                    <Link
                        to="/"
                        aria-label="FinTrack home"
                        className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                        <img src={assets.logo} alt="FinTrack" className="h-9 w-auto sm:h-10"/>
                    </Link>

                    <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
                        <ArrowLeft size={16}/>
                        Back to FinTrack
                    </Link>
                </div>
            </header>

            <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
                <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">{title}</h1>
                <p className="mt-2 text-sm text-gray-500">Last updated: {LAST_UPDATED}</p>
                {intro && <p className="mt-6 text-[15px] leading-relaxed text-gray-600">{intro}</p>}

                {children}
            </main>

            <footer className="border-t border-gray-200 bg-white">
                <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-gray-500 sm:px-8">
                    <p>© {new Date().getFullYear()} {SERVICE_NAME}</p>
                    <div className="flex items-center gap-4">
                        <Link to="/privacy" className={LEGAL_LINK}>
                            Privacy Policy
                        </Link>
                        <Link to="/terms" className={LEGAL_LINK}>
                            Terms of Service
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LegalLayout;