import React from 'react';

interface LinkifyTextProps {
  text: string;
  className?: string;
}

/**
 * Component that automatically detects URLs in text and renders them as clickable green links.
 * Supports all URLs including YouTube, websites, etc.
 */
export default function LinkifyText({ text, className = '' }: LinkifyTextProps) {
  // URL regex pattern that matches most common URL formats
  const urlPattern = /(https?:\/\/[^\s<]+[^<.,:;"')\]\s])/g;

  const parts = text.split(urlPattern);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (urlPattern.test(part)) {
          // Reset the regex lastIndex after test
          urlPattern.lastIndex = 0;
          return (
            <a
              key={index}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-400 hover:text-green-300 underline break-all"
              onClick={(e) => e.stopPropagation()}
            >
              {part}
            </a>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </span>
  );
}
