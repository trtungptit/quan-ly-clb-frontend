import { useNavigate } from "react-router-dom";

function FeatureCard({ icon: Icon, title, desc, path }) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (path) {
      navigate(path);
    }
  };

  return (
    <article
      className={`feature-card ${path ? "feature-card--clickable" : ""}`}
      onClick={handleClick}
    >
      <div className="feature-card__icon">
        <Icon size={28} />
      </div>

      <div className="feature-card__content">
        <h3>{title}</h3>
        <p>{desc}</p>
      </div>

      <div className="feature-card__arrow">›</div>
    </article>
  );
}

export default FeatureCard;
