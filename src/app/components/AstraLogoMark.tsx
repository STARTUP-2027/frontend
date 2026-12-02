import { useId } from "react";

export default function AstraLogoMark({
  size = 32,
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
        <linearGradient id={capGradId} x1="16" y1="6" x2="48" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={bookGradId} x1="16" y1="30" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={leafLeftId} x1="8" y1="22" x2="22" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#84cc16" />
          <stop offset="100%" stopColor="#4d7c0f" />
        </linearGradient>
        <linearGradient id={leafRightId} x1="56" y1="22" x2="42" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>

      {/* Graduation Cap */}
      <path d="M32 6L12 13.5L32 20.5L52 13.5L32 6Z" fill={`url(#${capGradId})`} />
      <path
        d="M22 17.5V22.8C22 24.8 26.5 26.3 32 26.3C37.5 26.3 42 24.8 42 22.8V17.5L32 21.2L22 17.5Z"
        fill="#0284c7"
      />
      <path d="M32 13.5L19.5 16.2V23.2" stroke="#0284c7" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19.5 22.5L18 27.5H21L19.5 22.5Z" fill="#0ea5e9" />

      {/* Three Stars */}
      <path
        d="M23.5 25.5L24.5 27.6L26.8 27.9L25.1 29.5L25.5 31.8L23.5 30.7L21.5 31.8L21.9 29.5L20.2 27.9L22.5 27.6L23.5 25.5Z"
        fill="#fcd34d"
      />
      <path
        d="M32 23.2L33.3 25.9L36.2 26.3L34.1 28.4L34.6 31.3L32 29.9L29.4 31.3L29.9 28.4L27.8 26.3L30.7 25.9L32 23.2Z"
        fill="#fbbf24"
      />
      <path
        d="M40.5 25.5L41.5 27.6L43.8 27.9L42.1 29.5L42.5 31.8L40.5 30.7L38.5 31.8L38.9 29.5L37.2 27.9L39.5 27.6L40.5 25.5Z"
        fill="#f59e0b"
      />

      {/* Left Laurel Wreath */}
      <path
        d="M20 48.5C14.2 44.5 11.2 37.2 12.2 27"
        stroke={`url(#${leafLeftId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M12.3 26C10.2 24.4 9.8 21.8 11.2 19.8C13.2 21.4 13.7 24 12.3 26Z" fill={`url(#${leafLeftId})`} />
      <path d="M11.8 31.5C9.2 30.5 7.8 28.2 8.5 25.8C11 26.8 12.3 29.1 11.8 31.5Z" fill={`url(#${leafLeftId})`} />
      <path d="M12.5 37C9.6 36.7 7.8 34.7 8 32.1C10.8 32.4 12.6 34.4 12.5 37Z" fill={`url(#${leafLeftId})`} />
      <path d="M14.2 42.2C11.3 42.4 9.2 40.7 9 38.2C11.9 38 14 39.7 14.2 42.2Z" fill={`url(#${leafLeftId})`} />
      <path d="M17 46.8C14.1 47.6 11.7 46.5 11 44.1C13.9 43.3 16.3 44.4 17 46.8Z" fill={`url(#${leafLeftId})`} />
      <path d="M13.3 29.5C15.4 28.4 16.8 26.3 16.2 24C14 25 12.8 27.1 13.3 29.5Z" fill={`url(#${leafLeftId})`} />
      <path d="M13.8 35C16.1 34.2 17.6 32.2 17.3 29.8C15 30.6 13.5 32.6 13.8 35Z" fill={`url(#${leafLeftId})`} />
      <path d="M15.3 40.2C17.6 39.6 19.2 37.8 19.1 35.4C16.8 36 15.2 37.8 15.3 40.2Z" fill={`url(#${leafLeftId})`} />

      {/* Right Laurel Wreath */}
      <path
        d="M44 48.5C49.8 44.5 52.8 37.2 51.8 27"
        stroke={`url(#${leafRightId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M51.7 26C53.8 24.4 54.2 21.8 52.8 19.8C50.8 21.4 50.3 24 51.7 26Z" fill={`url(#${leafRightId})`} />
      <path d="M52.2 31.5C54.8 30.5 56.2 28.2 55.5 25.8C53 26.8 51.7 29.1 52.2 31.5Z" fill={`url(#${leafRightId})`} />
      <path d="M51.5 37C54.4 36.7 56.2 34.7 56 32.1C53.2 32.4 51.4 34.4 51.5 37Z" fill={`url(#${leafRightId})`} />
      <path d="M49.8 42.2C52.7 42.4 54.8 40.7 55 38.2C52.1 38 50 39.7 49.8 42.2Z" fill={`url(#${leafRightId})`} />
      <path d="M47 46.8C49.9 47.6 52.3 46.5 53 44.1C50.1 43.3 47.7 44.4 47 46.8Z" fill={`url(#${leafRightId})`} />
      <path d="M50.7 29.5C48.6 28.4 47.2 26.3 47.8 24C50 25 51.2 27.1 50.7 29.5Z" fill={`url(#${leafRightId})`} />
      <path d="M50.2 35C47.9 34.2 46.4 32.2 46.7 29.8C49 30.6 50.5 32.6 50.2 35Z" fill={`url(#${leafRightId})`} />
      <path d="M48.7 40.2C46.4 39.6 44.8 37.8 44.9 35.4C47.2 36 48.8 37.8 48.7 40.2Z" fill={`url(#${leafRightId})`} />

      {/* Open Book */}
      <path
        d="M18 34.5C23.5 34.5 28.5 36.2 32 39.2C35.5 36.2 40.5 34.5 46 34.5V50.2C40.5 50.2 35.5 51.9 32 55C28.5 51.9 23.5 50.2 18 50.2V34.5Z"
        fill={`url(#${bookGradId})`}
      />
      <path
        d="M20.2 36.8C24.8 36.8 28.8 38.1 31.3 40.5V51.4C28.5 49.2 24.5 48.1 20.2 48.1V36.8Z"
        fill="#ffffff"
      />
      <path
        d="M43.8 36.8C39.2 36.8 35.2 38.1 32.7 40.5V51.4C35.5 49.2 39.5 48.1 43.8 48.1V36.8Z"
        fill="#ffffff"
      />
      <path d="M22.4 34.2C26.2 34.6 29.5 36.2 31.6 38.6" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M41.6 34.2C37.8 34.6 34.5 36.2 32.4 38.6" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
