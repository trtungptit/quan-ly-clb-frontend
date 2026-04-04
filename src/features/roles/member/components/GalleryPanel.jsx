import { galleryData } from "../../../../data/galleryData";

function GalleryPanel() {
  return (
    <section className="right-panel-card">
      <div className="panel-header">
        <h3>Hình ảnh CLB</h3>
        <span>Xem tất cả ›</span>
      </div>

      <div className="gallery-grid">
        {galleryData.map((image, index) => (
          <img key={index} src={image} alt={`gallery-${index}`} />
        ))}
      </div>
    </section>
  );
}

export default GalleryPanel;
