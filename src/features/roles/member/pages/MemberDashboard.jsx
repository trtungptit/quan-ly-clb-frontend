import Sidebar from "../../../../components/layout/Sidebar";
import Topbar from "../../../../components/layout/Topbar";
import Footer from "../../../../components/layout/Footer";
import WelcomeBanner from "../components/WelcomeBanner";
import FeatureGrid from "../components/FeatureGrid";
import ChatPanel from "../components/ChatPanel";
import GalleryPanel from "../components/GalleryPanel";
import "../styles/member-dashboard.css";

function MemberDashboard() {
  return (
    <div className="member-layout">
      <Sidebar />

      <div className="member-main">
        <Topbar />

        <main className="member-content">
          <div className="member-left">
            <WelcomeBanner />
            <FeatureGrid />
          </div>

          <div className="member-right">
            <ChatPanel />
            <GalleryPanel />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default MemberDashboard;
