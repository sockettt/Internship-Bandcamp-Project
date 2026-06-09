import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useState,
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

  return (

    <nav className="navbar">

      <div className="logo">

        Bandcamp Clone

      </div>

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

      <div className="nav-links">

        <Link to="/">

          Home

        </Link>

        {user?.role ===
          "artist" && (

          <Link to="/dashboard">

            Dashboard

          </Link>

        )}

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

            <Link
              to="/account"
              style={{
                color: "white",
                textDecoration: "none",
              }}
            >

              {user.username}

            </Link>

            <button
              className="logout-btn"
              onClick={logout}
            >

              Logout

            </button>

          </>

        )}

      </div>

    </nav>

  );

}

export default Navbar;