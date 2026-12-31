import {
    Navigate,
    useLocation,
} from "react-router";

import AccountForm from "../components/AccountForm";

type Props = {
    signedIn: boolean;
    register?: boolean;
};

export default function AuthPage({
    signedIn,
    register = false,
}: Props) {
    const { state } = useLocation();

    const from = state?.from;

    const target =
        typeof from === "string" &&
        /^\/(browse|profile|seller|products\/[\w-]+)\/?(\?|$)/i.test(from)
            ? from
            : "/browse";

    if (signedIn) {
        return (
            <Navigate
                replace
                to={target}
            />
        );
    }

    return (
        <div className="auth-page">
            <AccountForm register={register} />
        </div>
    );
}