import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  useAuth,
} from "../context/AuthContext";

import api from "../services/api";

function Navbar() {

  const {
    user,
    logout,
  } = useAuth();

  const navigate =
    useNavigate();

  const [searchQuery,
    setSearchQuery] =
    useState("");

  const [suggestions,
    setSuggestions] =
    useState([]);

  const [showSuggestions,
    setShowSuggestions] =
    useState(false);

  const [showProfileMenu,
    setShowProfileMenu] =
    useState(false);

  const profileMenuRef =
    useRef(null);

  useEffect(() => {

    function handleClickOutside(
      event
    ) {

      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(
          event.target
        )
      ) {

        setShowProfileMenu(
          false
        );

      }

    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {

      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

    };

  }, []);

  function handleSearch(e) {

    e.preventDefault();

    if (!searchQuery.trim()) {
      return;
    }

    setShowSuggestions(false);

    navigate(
      `/search?q=${searchQuery}`
    );

  }

  async function fetchSuggestions(
    value
  ) {

    if (!value.trim()) {

      setSuggestions([]);

      setShowSuggestions(false);

      return;

    }

    try {

      const response =
        await api.get(
          `/music/search/suggestions/?q=${value}`
        );

      setSuggestions(
        response.data
      );

      setShowSuggestions(
        response.data.length > 0
      );

    } catch (error) {

      console.error(error);

      setSuggestions([]);

      setShowSuggestions(false);

    }

  }

  function handleSuggestionClick(
    suggestion
  ) {

    if (
      suggestion.type === "artist"
    ) {

      navigate(
        `/artists/${suggestion.id}`
      );

    }

    else if (
      suggestion.type === "track"
    ) {

      navigate(
        `/tracks/${suggestion.id}`
      );

    }

    else if (
      suggestion.type === "release"
    ) {

      navigate(
        `/releases/${suggestion.id}`
      );

    }

    else if (
      suggestion.type === "genre"
    ) {

      navigate(
        `/genres/${suggestion.id}`
      );

    }

    setSearchQuery("");

    setShowSuggestions(false);

  }

  function handleLogout() {

    const confirmed =
      window.confirm(
        "Are you sure you want to log out?"
      );

    if (!confirmed) {
      return;
    }

    logout();

    navigate("/");

  }

  return (

    <nav className="navbar">

      <Link
        to="/"
        className="logo"
        style={{
          color: "white",
          textDecoration: "none",
        }}
      >

        Saketh's Bandcamp

      </Link>

      <form
        onSubmit={handleSearch}
        className="search-form"
        style={{
          position: "relative",
        }}
      >

        <input
          type="text"
          placeholder="What are you looking for?"
          value={searchQuery}
          onChange={(e) => {

            setSearchQuery(
              e.target.value
            );

            fetchSuggestions(
              e.target.value
            );

          }}
          className="search-input"
        />

        {showSuggestions &&
          suggestions.length > 0 && (

            <div
              className="search-suggestions"
            >

              {suggestions.map(
                suggestion => (

                  <div
                    key={`${suggestion.type}-${suggestion.id}`}
                    className="suggestion-item"
                    onClick={() =>
                      handleSuggestionClick(
                        suggestion
                      )
                    }
                  >

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >

                      <div
                        style={{
                          fontSize: "18px",
                          minWidth: "24px",
                        }}
                      >

                        {suggestion.type === "artist"
                          ? "👤"
                          : suggestion.type === "release"
                            ? "💿"
                            : suggestion.type === "genre"
                              ? "🎤"
                              : "🎵"}

                      </div>

                      <div>

                        <div
                          style={{
                            fontWeight: "600",
                          }}
                        >

                          {suggestion.title}

                        </div>

                        <small
                          style={{
                            opacity: 0.7,
                          }}
                        >

                          {suggestion.subtitle}

                        </small>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        <button
          type="submit"
          className="search-btn"
        >

          Search

        </button>

      </form>

      <div
        ref={profileMenuRef}
        className="nav-links"
        style={{
          position: "relative",
        }}
      >

        {!user ? (

          <>

            <Link to="/login">

              Login

            </Link>

            <Link to="/register">

              Register

            </Link>

          </>

        ) : (

          <>

            <div
              onClick={() =>
                setShowProfileMenu(
                  !showProfileMenu
                )
              }
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "50%",
                background:
                  "linear-gradient(135deg, #9f6cff, #6a00ff)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "bold",
                fontSize: "18px",
                cursor: "pointer",
                userSelect: "none",
                marginRight: "20px",
              }}
            >

              {user.username
                ?.charAt(0)
                .toUpperCase()}

            </div>

            {showProfileMenu && (

              <div
                style={{
                  position: "absolute",
                  top: "55px",
                  right: "0",
                  width: "220px",
                  background: "#181818",
                  border: "1px solid #333",
                  borderRadius: "10px",
                  overflow: "hidden",
                  zIndex: 1000,
                  boxShadow:
                    "0 10px 25px rgba(0,0,0,0.4)",
                }}
              >

                <div
                  onClick={() => {

                    navigate(
                      "/account"
                    );

                    setShowProfileMenu(
                      false
                    );

                  }}
                  style={{
                    padding:
                      "14px 18px",
                    cursor:
                      "pointer",
                  }}
                >

                  Account Settings

                </div>

                {user.role ===
                  "artist" && (

                    <div
                      onClick={() => {

                        navigate(
                          "/dashboard"
                        );

                        setShowProfileMenu(
                          false
                        );

                      }}
                      style={{
                        padding:
                          "14px 18px",
                        cursor:
                          "pointer",
                      }}
                    >

                      Artist Dashboard

                    </div>

                  )}

                <div
                  onClick={() => {

                    setShowProfileMenu(
                      false
                    );

                    handleLogout();

                  }}
                  style={{
                    padding:
                      "14px 18px",
                    cursor:
                      "pointer",
                    color:
                      "#ff7070",
                  }}
                >

                  Logout

                </div>

              </div>

            )}

          </>

        )}

      </div>

    </nav>

  );

}

export default Navbar;