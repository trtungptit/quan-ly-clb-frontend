import { memberFeatureData } from "../../../../data/memberFeatureData";
import FeatureCard from "./FeatureCard";

function FeatureGrid() {
  return (
    <section className="feature-grid">
      {memberFeatureData.map((item) => (
        <FeatureCard
          key={item.id}
          icon={item.icon}
          title={item.title}
          desc={item.desc}
          path={item.path}
        />
      ))}
    </section>
  );
}

export default FeatureGrid;
