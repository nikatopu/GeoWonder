"use client";

import { useState, useEffect } from "react";
import type { GalleryImage } from "@prisma/client";
import Image from "next/image";
import Masonry from "react-masonry-css";
import { useInView } from "react-intersection-observer";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css"; // Don't forget to import the styles
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { AnimatePresence, motion } from "framer-motion";

type GalleryClientLayoutProps = {
  initialImages: GalleryImage[];
  /** Status lines in the page's language. */
  labels: { loading: string; end: string };
};

const IMAGES_PER_PAGE = 12;

export function GalleryClientLayout({
  initialImages,
  labels,
}: GalleryClientLayoutProps) {
  const [images, setImages] = useState(initialImages);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(
    initialImages.length === IMAGES_PER_PAGE
  );
  const { ref, inView } = useInView();
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const loadMoreImages = async () => {
    const nextPage = page + 1;
    const response = await fetch(`/api/gallery?page=${nextPage}`);
    const newImages: GalleryImage[] = await response.json();

    if (newImages.length > 0) {
      setPage(nextPage);
      setImages((prevImages) => [...prevImages, ...newImages]);
    }
    if (newImages.length < IMAGES_PER_PAGE) {
      setHasMore(false);
    }

    // Filter duplicates
    setImages((images) => [
      ...new Map(images.map((item) => [item.id, item])).values(),
    ]);
  };

  useEffect(() => {
    if (inView && hasMore) {
      loadMoreImages();
    }
  }, [inView, hasMore]);

  const breakpointColumnsObj = {
    default: 3,
    1100: 2,
    700: 1,
  };

  // The lightbox needs a specific array format ({ src: '...' })
  const slides = images.map((image) => ({
    src: image.url,
    alt: image.altText,
    width: 2000, // Provide a high-res width for the lightbox view
    height: 2000,
  }));

  return (
    <div>
      <AnimatePresence>
        <Masonry
          breakpointCols={breakpointColumnsObj}
          className="my-masonry-grid"
          columnClassName="my-masonry-grid_column"
        >
          {images.map((image, index) => (
            // --- Step 3: Add onClick to open the lightbox ---
            <motion.div
              key={image.id}
              style={{ marginBottom: "1rem", cursor: "pointer" }}
              onClick={() => setLightboxIndex(index)} // Open lightbox at the clicked image's index
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              exit={{ opacity: 0 }}
              viewport={{ once: true }}
            >
              <Image
                src={image.url}
                alt={image.altText}
                width={500}
                height={500}
                style={{
                  width: "100%",
                  height: "auto",
                  borderRadius: "8px",
                  backgroundColor: "lightgray",
                }}
                priority={index < 4}
              />
            </motion.div>
          ))}
        </Masonry>
      </AnimatePresence>

      {/* This is the trigger element for infinite scroll */}
      {hasMore ? (
        <div ref={ref} style={{ textAlign: "center", padding: "2rem" }}>
          <p>{labels.loading}</p>
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <p>{labels.end}</p>
        </div>
      )}

      {/* --- Step 4: Add the Lightbox component --- */}
      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={slides}
        // This is where we customize the icons!
        render={{
          iconPrev: () => <FontAwesomeIcon icon={faArrowLeft} size="2x" />,
          iconNext: () => <FontAwesomeIcon icon={faArrowRight} size="2x" />,
          iconClose: () => <FontAwesomeIcon icon={faXmark} size="2x" />,
        }}
      />
    </div>
  );
}
