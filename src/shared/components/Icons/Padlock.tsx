function PadlockIcon({ fill, width, height }) {
  return (
    <svg viewBox="0 0 24 24" style={{ fill, width, height }}>
      <path
        d="M12,0A6,6,0,0,0,6,6V7H8V6a4,4,0,0,1,8,0V7h2V6A6,6,0,0,0,12,0Z"
        style={{ fill: "inherit" }}
      />
      <path
        d="M18,9H6a3,3,0,0,0-3,3v8a3,3,0,0,0,3,3H18a3,3,0,0,0,3-3V12A3,3,0,0,0,18,9Zm-5,7.73V19a1,1,0,0,1-2,0V16.73a2,2,0,1,1,2,0Z"
        style={{ fill: "inherit" }}
      />
    </svg>
  );
}

export default PadlockIcon;
