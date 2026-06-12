import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import LibrarySidebar from "../components/LibrarySidebar";
import MusicPlayer from "../components/MusicPlayer";

function MainLayout() {

  return (

    <div className="app-container">

      <Navbar />

      <div
        className="content-layout"
      >

        <LibrarySidebar />

        <main
          className="main-content"
        >

          <Outlet />

        </main>

      </div>

      <MusicPlayer />

    </div>

  );
}

export default MainLayout;