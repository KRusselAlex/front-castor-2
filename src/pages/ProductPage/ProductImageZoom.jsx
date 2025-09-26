import React, { useState } from "react";

const ProductImageZoom = ({ src, alt }) => {
    const [position, setPosition] = useState({ x: "50%", y: "50%" });

    const handleMouseMove = (e) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.pageX - left) / width) * 100; // Calculate percentage X
        const y = ((e.pageY - top) / height) * 100; // Calculate percentage Y

        setPosition({ x: `${x}%`, y: `${y}%` });
    };

    return (
        <div
            className="product-image-container"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setPosition({ x: "50%", y: "50%" })} // Reset position when mouse leaves
        >
            <img
                src={src}
                alt={alt}
                className="product-image"
                onError={(e) => {
                    e.currentTarget.onerror = null;  
                    e.currentTarget.src =
                      "https://dummyimage.com/600x400/d9d9d9/555555";  
                  }}
                style={{
                    transformOrigin: `${position.x} ${position.y}`, // Zoom origin based on mouse position
                }}
            />
        </div>
    );
};

export default ProductImageZoom;
