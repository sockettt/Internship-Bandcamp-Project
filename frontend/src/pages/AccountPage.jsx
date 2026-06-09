import {
    useEffect,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    useAuth,
} from "../context/AuthContext";

import api from "../services/api";

function AccountPage() {

    const navigate =
        useNavigate();

    const {
        user,
        setUser,
    } = useAuth();

    const [username,
        setUsername] =
        useState("");

    const [email,
        setEmail] =
        useState("");

    const [originalUsername,
        setOriginalUsername] =
        useState("");

    const [originalEmail,
        setOriginalEmail] =
        useState("");

    const [loading,
        setLoading] =
        useState(true);

    async function fetchAccount() {

        try {

            const response =
                await api.get(
                    "/accounts/me/"
                );

            setUsername(
                response.data.username
            );

            setEmail(
                response.data.email
            );

            setOriginalUsername(
                response.data.username
            );

            setOriginalEmail(
                response.data.email
            );

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }

    }

    async function saveChanges() {

        try {

            const response =
                await api.put(
                    "/accounts/me/update/",
                    {
                        username,
                        email,
                    }
                );

            setOriginalUsername(
                username
            );

            setOriginalEmail(
                email
            );

            localStorage.setItem(
                "username",
                username
            );

            setUser({

                ...user,

                username,

            });

            alert(
                response.data.message ||
                "Saved!"
            );

        } catch (error) {

            alert(

                error.response?.data?.error ||

                "Failed to save changes."

            );

        }

    }

    useEffect(() => {

        fetchAccount();

    }, []);

    const hasUnsavedChanges =

        username !== originalUsername ||

        email !== originalEmail;

    useEffect(() => {

        const handleBeforeUnload =
            (event) => {

                if (
                    !hasUnsavedChanges
                ) {
                    return;
                }

                event.preventDefault();

                event.returnValue = "";

            };

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        );

        return () => {

            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            );

        };

    }, [hasUnsavedChanges]);

    if (loading) {

        return (
            <h2>
                Loading...
            </h2>
        );

    }

    return (

        <div
            className="account-page"
            style={{
                maxWidth: "700px",
                margin: "0 auto",
            }}
        >

            <h1>

                Account Settings

                {hasUnsavedChanges &&
                    " *"}

            </h1>

            <br />

            <label>
                Username
            </label>

            <br />
            <br />

            <input
                type="text"
                value={username}
                onChange={(e) =>
                    setUsername(
                        e.target.value
                    )
                }
                className="search-input"
                style={{
                    width: "100%",
                    marginBottom: "20px",
                }}
            />

            <br />
            <br />

            <label>
                Email
            </label>

            <br />
            <br />

            <input
                type="email"
                value={email}
                onChange={(e) =>
                    setEmail(
                        e.target.value
                    )
                }
                className="search-input"
                style={{
                    width: "100%",
                    marginBottom: "30px",
                }}
            />

            <button
                className="search-btn"
                style={{
                    width: "100%",
                    marginBottom: "20px",
                }}
                onClick={() =>
                    navigate(
                        "/account/password"
                    )
                }
            >

                Change Password

            </button>

            <button
                className="search-btn"
                style={{
                    width: "100%",
                }}
                onClick={saveChanges}
            >

                Save Changes

            </button>

        </div>

    );

}

export default AccountPage;