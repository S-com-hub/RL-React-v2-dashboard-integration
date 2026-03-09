
import React, { useState, useEffect } from "react";

interface SvgIconProps {
  src: string;
  alt?: string;
  className?: string;
  width?: string | number;
  height?: string | number;
  fill?: string; // Add fill prop to change the SVG's color
}

const SvgIcon: React.FC<SvgIconProps> = ({ src, alt = "Icon", className, width = "24", height = "24", fill }) => {
  const [svgContent, setSvgContent] = useState<string | null>(null);

  useEffect(() => {
    const fetchSvg = async () => {
      try {
        const response = await fetch(src);
        const svgText = await response.text();
        setSvgContent(svgText);
      } catch (error) {
        console.error("Error fetching SVG:", error);
      }
    };

    fetchSvg();
  }, [src]); // Re-fetch if the src changes

  const svgWithFill = svgContent?.replace(/fill=".*?"/g, `fill="${fill || 'currentColor'}"`); // Replace fill if provided

  return (
    <div
      className={className}
      style={{ width, height }}
      dangerouslySetInnerHTML={{ __html: svgWithFill || "" }}
    />
  );
};

export default SvgIcon;
