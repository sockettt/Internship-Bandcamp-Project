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

  function handleSearch(e) {

    e.preventDefault();

    if (!searchQuery.trim()) {
      return;
    }

    navigate(
      `/search?q=${searchQuery}`
    );

    setSearchQuery("");
  }

  return (

    <nav className="navbar">

      <div className="logo">
        Bandcamp Clone
      </div>

      <form
        onSubmit={handleSearch}
        className="search-form"
      >

        <input
          type="text"
          placeholder="Search tracks..."
          value={searchQuery}
          onChange={(e) =>
            setSearchQuery(
              e.target.value
            )
          }
          className="search-input"
        />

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

        <Link to="/trending">
          Trending
        </Link>

        {user?.role === "artist" && (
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
            <span>
              {user.username}
            </span>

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