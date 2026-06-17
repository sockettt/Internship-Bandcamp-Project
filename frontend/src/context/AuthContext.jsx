import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

const AuthContext =
  createContext();

export function AuthProvider({
  children,
}) {

  const [user, setUser] =
    useState(null);

  useEffect(() => {

    const username =
      localStorage.getItem(
        "username"
      );

    const role =
      localStorage.getItem(
        "role"
      );

    if (username) {

      setUser({
        username,
        role,
      });

    }

  }, []);

  const login = (data) => {

    localStorage.setItem(
      "accessToken",
      data.access
    );

    localStorage.setItem(
      "refreshToken",
      data.refresh
    );

    localStorage.setItem(
      "username",
      data.username
    );

    localStorage.setItem(
      "role",
      data.role
    );

    setUser({

      username:
        data.username,

      role:
        data.role,

    });

    window.dispatchEvent(
      new Event(
        "authChanged"
      )
    );

  };

  const logout = () => {

    localStorage.clear();

    setUser(null);

    window.dispatchEvent(
      new Event(
        "authChanged"
      )
    );

  };

  return (

    <AuthContext.Provider
      value={{

        user,

        setUser,

        login,

        logout,

      }}
    >

      {children}

    </AuthContext.Provider>

  );

}

export function useAuth() {

  return useContext(
    AuthContext
  );

}