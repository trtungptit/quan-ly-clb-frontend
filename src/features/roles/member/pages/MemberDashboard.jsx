import { useState, useEffect } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getMemberByIdAsync } from "../../../../services/memberService";
import WelcomeBanner from "../components/WelcomeBanner";
import FeatureGrid from "../components/FeatureGrid";
import GalleryPanel from "../components/GalleryPanel";
import "../styles/member-dashboard.css";

function MemberDashboard() {
  const { currentUser } = useAuth();
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    const fetchMember = async () => {
      if (currentUser) {
        if (currentUser.memberId) {
          try {
            const found = await getMemberByIdAsync(currentUser.memberId);
            if (found && found.fullName) {
              setDisplayName(found.fullName);
              return;
            }
          } catch (err) {
            console.error("Không thể tải thông tin thành viên cho dashboard", err);
          }
        }
        setDisplayName(currentUser.fullName || currentUser.username);
      }
    };
    
    fetchMember();
  }, [currentUser]);

  return (
    <main className="member-content" style={{ padding: "24px" }}>
      <div className="member-left">
        <WelcomeBanner name={displayName} />
        <FeatureGrid />
      </div>

      <div className="member-right">
        <GalleryPanel />
      </div>
    </main>
  );
}

export default MemberDashboard;
