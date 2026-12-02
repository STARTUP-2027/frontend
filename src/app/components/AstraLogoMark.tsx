import { useId } from "react";

export default function AstraLogoMark({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const capGradId = `astra-cap-${uid}`;
  const bookGradId = `astra-book-${uid}`;
  const leafLeftId = `astra-leaf-left-${uid}`;
  const leafRightId = `astra-leaf-right-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`shrink-0 block ${className}`.trim()}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={capGradId} x1="12" y1="6" x2="52" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={bookGradId} x1="16" y1="30" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={leafLeftId} x1="6" y1="20" x2="22" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#84cc16" />
          <stop offset="100%" stopColor="#65a30d" />
        </linearGradient>
        <linearGradient id={leafRightId} x1="58" y1="20" x2="42" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>

      {/* Graduation Cap */}
      <path d="M32 5L9 13.5L32 21.5L55 13.5L32 5Z" fill={`url(#${capGradId})`} />
      <path
        d="M21 18V23.8C21 26 25.9 27.6 32 27.6C38.1 27.6 43 26 43 23.8V18L32 22L21 18Z"
        fill="#0284c7"
      />
      <path d="M32 13.5L17.5 16.4V24.5" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" />
      <path d="M17.5 23.5L15.6 29H19.4L17.5 23.5Z" fill="#0ea5e9" />

      {/* Three Stars */}
      <path
        d="M23 26.8L24.1 29L26.5 29.3L24.8 31L25.2 33.4L23 32.2L20.8 33.4L21.2 31L19.5 29.3L21.9 29L23 26.8Z"
        fill="#fcd34d"
      />
      <path
        d="M32 24.4L33.4 27.2L36.5 27.7L34.2 29.9L34.8 33L32 31.5L29.2 33L29.8 29.9L27.5 27.7L30.6 27.2L32 24.4Z"
        fill="#fbbf24"
      />
      <path
        d="M41 26.8L42.1 29L44.5 29.3L42.8 31L43.2 33.4L41 32.2L38.8 33.4L39.2 31L37.5 29.3L39.9 29L41 26.8Z"
        fill="#f59e0b"
      />

      {/* Left Laurel Wreath */}
      <path
        d="M19.5 51C12.8 46.8 9.6 38.5 10.8 27.5"
        stroke={`url(#${leafLeftId})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M11 26.5C8.5 24.7 8 21.8 9.7 19.5C12 21.2 12.6 24.1 11 26.5Z" fill={`url(#${leafLeftId})`} />
      <path d="M10.4 32.5C7.4 31.4 5.9 28.8 6.7 26C9.5 27.1 11 29.8 10.4 32.5Z" fill={`url(#${leafLeftId})`} />
      <path d="M11.2 38.6C8 38.3 6 36 6.2 33C9.4 33.4 11.4 35.6 11.2 38.6Z" fill={`url(#${leafLeftId})`} />
      <path d="M13.2 44.3C9.9 44.6 7.5 42.7 7.3 39.8C10.5 39.6 12.9 41.5 13.2 44.3Z" fill={`url(#${leafLeftId})`} />
      <path d="M16.4 49.4C13.2 50.3 10.5 49 9.7 46.3C12.9 45.4 15.6 46.7 16.4 49.4Z" fill={`url(#${leafLeftId})`} />
      <path d="M12.1 30.3C14.5 29.1 16 26.8 15.4 24.2C12.9 25.4 11.5 27.7 12.1 30.3Z" fill={`url(#${leafLeftId})`} />
      <path d="M12.7 36.4C15.3 35.5 17 33.3 16.6 30.6C14.1 31.5 12.4 33.7 12.7 36.4Z" fill={`url(#${leafLeftId})`} />
      <path d="M14.5 42.2C17.1 41.5 18.8 39.4 18.7 36.8C16.1 37.5 14.4 39.6 14.5 42.2Z" fill={`url(#${leafLeftId})`} />

      {/* Right Laurel Wreath */}
      <path
        d="M44.5 51C51.2 46.8 54.4 38.5 53.2 27.5"
        stroke={`url(#${leafRightId})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M53 26.5C55.5 24.7 56 21.8 54.3 19.5C52 21.2 51.4 24.1 53 26.5Z" fill={`url(#${leafRightId})`} />
      <path d="M53.6 32.5C56.6 31.4 58.1 28.8 57.3 26C54.5 27.1 53 29.8 53.6 32.5Z" fill={`url(#${leafRightId})`} />
      <path d="M52.8 38.6C56 38.3 58 36 57.8 33C54.6 33.4 52.6 35.6 52.8 38.6Z" fill={`url(#${leafRightId})`} />
      <path d="M50.8 44.3C54.1 44.6 56.5 42.7 56.7 39.8C53.5 39.6 51.1 41.5 50.8 44.3Z" fill={`url(#${leafRightId})`} />
      <path d="M47.6 49.4C50.8 50.3 53.5 49 54.3 46.3C51.1 45.4 48.4 46.7 47.6 49.4Z" fill={`url(#${leafRightId})`} />
      <path d="M51.9 30.3C49.5 29.1 48 26.8 48.6 24.2C51.1 25.4 52.5 27.7 51.9 30.3Z" fill={`url(#${leafRightId})`} />
      <path d="M51.3 36.4C48.7 35.5 47 33.3 47.4 30.6C49.9 31.5 51.6 33.7 51.3 36.4Z" fill={`url(#${leafRightId})`} />
      <path d="M49.5 42.2C46.9 41.5 45.2 39.4 45.3 36.8C47.9 37.5 49.6 39.6 49.5 42.2Z" fill={`url(#${leafRightId})`} />

      {/* Open Book */}
      <path
        d="M17.5 35.5C23.2 35.5 28.4 37.3 32 40.5C35.6 37.3 40.8 35.5 46.5 35.5V52C40.8 52 35.6 53.8 32 57C28.4 53.8 23.2 52 17.5 52V35.5Z"
        fill={`url(#${bookGradId})`}
      />
      <path
        d="M20 38C24.8 38 28.8 39.4 31.3 42V53.3C28.4 51 24.4 49.8 20 49.8V38Z"
        fill="#ffffff"
      />
      <path
        d="M44 38C39.2 38 35.2 39.4 32.7 42V53.3C35.6 51 39.6 49.8 44 49.8V38Z"
        fill="#ffffff"
      />
      <path d="M22.2 35C26.2 35.5 29.5 37.2 31.6 39.8" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M41.8 35C37.8 35.5 34.5 37.2 32.4 39.8" stroke="#0284c7" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
