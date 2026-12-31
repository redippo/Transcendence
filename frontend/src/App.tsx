import {
    useEffect,
    useSyncExternalStore,
} from "react";

import {
    Link,
    NavLink,
    Navigate,
    Outlet,
    Route,
    Routes,
    useLocation,
    useMatch,
} from "react-router";

import {
    isSignedIn,
    session,
    signOut,
} from "./services/api";

import ThemeButton from "./components/ThemeButton";
import ProfilePage from "./pages/ProfilePage";
import PublicCompanyPage from "./pages/PublicCompanyPage";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import BrowsePage from "./pages/BrowsePage";
import ProductPage from "./pages/ProductPage";
import SellerPage from "./pages/SellerPage";


function subscribe(notify: () => void) {
    session.addEventListener("change", notify);

    return () => {
        session.removeEventListener("change", notify);
    };
}


export default function App() {
    const signedIn = useSyncExternalStore(
        subscribe,
        isSignedIn
    );

    const { pathname, search, state } = useLocation();

    const settings = useMatch("/profile");
    const publicProfile = useMatch("/companies/:slug");
    const detail = pathname.startsWith("/products/");

    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "instant",
        });

        const titles: Record<string, string> = {
            "/": "Surplus marketplace",
            "/login": "Sign in",
            "/register": "Create account",
            "/browse": "Marketplace",
            "/seller": "Seller dashboard",
        };

        let title = titles[pathname] ?? "Page unavailable";
        if (detail) title = "Listing";
        if (settings) title = "Company settings";
        if (publicProfile) title = "Company profile";
        document.title = title + " · LEEFTS";

    }, [pathname, detail, settings, publicProfile]);

    return (
        <>
            {!settings && <header>

                <Link to="/" className="logo-link" aria-label="LEEFTS home">
                    <img className="logo-light" src="/assets/leefts-header-light.svg" alt="" />
                    <img className="logo-dark" src="/assets/leefts-header-dark.svg" alt="" />
                </Link>

                {pathname === "/" ? (

                    <Link to="/browse">
                        Explore listings ↗
                    </Link>

                    ) : pathname === "/browse" || pathname === "/seller" ? (

                    <nav
                        className="market-nav"
                        aria-label="Marketplace"
                    >
                        <NavLink to={"/browse" + search}>
                            Browse
                        </NavLink>

                        <NavLink to={"/seller" + search}>
                            Seller dashboard
                        </NavLink>

                        <Link to={"/profile" + search}>
                            My profile
                        </Link>
                    </nav>

                    ) : detail && state?.sellerFilter ? (

                    <Link
                        to={"/seller" + search}
                        state={state}
                    >
                        ← Seller dashboard
                    </Link>
                ) : detail ? (

                    <Link
                        to={"/browse" + search}
                        aria-label="Back to marketplace"
                    >
                        ← Back

                        <span className="back-label">
                            to marketplace
                        </span>
                    </Link>

                ) : (

                    <Link to="/">
                        ← Home
                    </Link>

                )}

                <ThemeButton />

                {signedIn && (
                    <button
                        className="sign-out"
                        type="button"
                        onClick={signOut}
                    >
                        Sign out
                    </button>
                )}

            </header>}

            <main>

                <Routes>

                    {/* Public homepage */}

                    <Route
                        path="/"
                        element={<HomePage />}
                    />

                    {/* Login */}

                    <Route
                        path="/login"
                        element={
                            <AuthPage
                                key="login"
                                signedIn={signedIn}
                            />
                        }
                    />

                    {/* Registration */}

                    <Route
                        path="/register"
                        element={
                            <AuthPage
                                key="register"
                                signedIn={signedIn}
                                register
                            />
                        }
                    />

                    <Route path="/companies/:slug" element={<PublicCompanyPage />} />

                    {/* Protected pages */}

                    <Route
                        element={
                            signedIn ? (
                                <Outlet />
                            ) : (
                                <Navigate
                                    to="/login"
                                    replace
                                    state={{
                                        from: pathname + search,
                                    }}
                                />
                            )
                        }
                    >
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route
                            path="/seller"
                            element={<SellerPage />}
                        />

                        <Route
                            path="/browse"
                            element={<BrowsePage />}
                        />

                        <Route
                            path="/products/:id"
                            element={<ProductPage />}
                        />

                    </Route>

                    {/* Page not found */}

                    <Route
                        path="*"
                        element={
                            <div className="empty-state">

                                <h1>Page unavailable</h1>

                                <Link
                                    className="cta"
                                    to="/"
                                >
                                    Go home
                                </Link>

                            </div>
                        }
                    />

                </Routes>

            </main>

            <footer>
                LEEFTS · Giving surplus stock a second life.
            </footer>
        </>
    );
}