import {lazy, Suspense, useEffect} from "react";
import {BrowserRouter, Navigate, Route, Routes, useLocation} from "react-router-dom";
import {LoaderCircle} from "lucide-react";
import {Toaster} from "react-hot-toast";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import {warmUpServer} from "./util/warmUp.js";

// Pages are code-split so the heavy chart library only loads when needed
const Landing = lazy(() => import("./pages/Landing.jsx"));
const Home = lazy(() => import("./pages/Home.jsx"));
const Income = lazy(() => import("./pages/Income.jsx"));
const Expense = lazy(() => import("./pages/Expense.jsx"));
const Category = lazy(() => import("./pages/Category.jsx"));
const Budgets = lazy(() => import("./pages/Budgets.jsx"));
const Recurring = lazy(() => import("./pages/Recurring.jsx"));
const Filter = lazy(() => import("./pages/Filter.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));
const Welcome = lazy(() => import("./pages/Welcome.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Signup = lazy(() => import("./pages/Signup.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("./pages/ResetPassword.jsx"));
const Privacy = lazy(() => import("./pages/Privacy.jsx"));
const Terms = lazy(() => import("./pages/Terms.jsx"));

const PageLoader = () => (
    <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Loading">
        <LoaderCircle className="h-6 w-6 animate-spin text-gray-400"/>
    </div>
);

// Resets the scroll position on every route change, except for in-page anchors on the landing page
const ScrollToTop = () => {
    const {pathname, hash} = useLocation();

    useEffect(() => {
        if (!hash) window.scrollTo(0, 0);
    }, [pathname, hash]);

    return null;
};

// Wakes the free-tier server and database when a page opens, on route changes and when the tab comes back.
// The ping is throttled inside warmUpServer, so this stays cheap.
const WarmUp = () => {
    const {pathname} = useLocation();

    useEffect(() => {
        warmUpServer();
    }, [pathname]);

    useEffect(() => {
        const handleVisibility = () => {
            if (document.visibilityState === "visible") warmUpServer();
        };

        document.addEventListener("visibilitychange", handleVisibility);
        return () => document.removeEventListener("visibilitychange", handleVisibility);
    }, []);

    return null;
};

// "/" shows the landing page to visitors and sends signed-in users to the dashboard
const Root = () => {
    const isAuthenticated = Boolean(localStorage.getItem("token"));

    return isAuthenticated ? <Navigate to="/dashboard" replace/> : <Landing/>;
};

const App = () => {
    return (
        <>
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3500,
                    style: {
                        fontSize: "14px",
                        borderRadius: "10px",
                        border: "1px solid #e5e7eb",
                        color: "#1f2937",
                    },
                    success: {iconTheme: {primary: "#059669", secondary: "#ffffff"}},
                    error: {iconTheme: {primary: "#dc2626", secondary: "#ffffff"}},
                }}
            />
            <BrowserRouter>
                <ScrollToTop/>
                <WarmUp/>
                <ErrorBoundary>
                    <Suspense fallback={<PageLoader/>}>
                        <Routes>
                            <Route path="/" element={<Root/>}/>
                            <Route path="/dashboard" element={<Home/>}/>
                            <Route path="/income" element={<Income/>}/>
                            <Route path="/expense" element={<Expense/>}/>
                            <Route path="/category" element={<Category/>}/>
                            <Route path="/budgets" element={<Budgets/>}/>
                            <Route path="/recurring" element={<Recurring/>}/>
                            <Route path="/filter" element={<Filter/>}/>
                            <Route path="/settings" element={<Settings/>}/>
                            <Route path="/welcome" element={<Welcome/>}/>
                            <Route path="/profile" element={<Profile/>}/>
                            <Route path="/login" element={<Login/>}/>
                            <Route path="/signup" element={<Signup/>}/>
                            <Route path="/forgot-password" element={<ForgotPassword/>}/>
                            <Route path="/reset-password" element={<ResetPassword/>}/>
                            <Route path="/privacy" element={<Privacy/>}/>
                            <Route path="/terms" element={<Terms/>}/>
                            {/* Unknown URLs go back to the root redirect */}
                            <Route path="*" element={<Navigate to="/" replace/>}/>
                        </Routes>
                    </Suspense>
                </ErrorBoundary>
            </BrowserRouter>
        </>
    )
}

export default App;