import './PinterestGallery.css';
import Image from 'next/image';

export default function PinterestGallery({ images, altText = "gallery image" }) {
  return (
    <div className="pinterest-gallery">
      {images.map((item, index) => (
        <div key={item.id || index} className="gallery-card">
          <Image
            className="gallery-image" 
            src={item.imageurl} 
            alt={`${altText} ${index + 1}`}
            fill
            sizes="(max-width: 480px) 50vw, (max-width: 768px) 50vw, (max-width: 1400px) 33vw, 25vw"
            quality={75}
          />
        </div>
      ))}
    </div>
  );
}