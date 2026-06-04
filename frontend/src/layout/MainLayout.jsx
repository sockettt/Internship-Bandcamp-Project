import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import MusicPlayer from "../components/MusicPlayer";

function MainLayout() {

  return (
    <div className="app-container">

      <Navbar />

      <main className="main-content">
        <Outlet />
      </main>

      <MusicPlayer />

    </div>
  );
}

export default MainLayout;