import './PinterestGallery.css';

export default function PinterestGallery({ images, altText = "gallery image" }) {
  return (
    <div className="pinterest-gallery">
      {images.map((item, index) => (
        <div key={item.id || index} className="gallery-card">
          <img 
            className="gallery-image" 
            src={item.imageurl} 
            alt={`${altText} ${index + 1}`}
            loading="lazy"
          />
        </div>
      ))}
    </div>
  );
}