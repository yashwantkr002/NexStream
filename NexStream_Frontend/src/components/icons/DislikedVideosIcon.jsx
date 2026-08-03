import React from 'react';

const DislikedVideosIcon = ({ filled = false, className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill={filled ? '#dc2626' : 'none'}
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="#dc2626"
    className={className}
    width="24"
    height="24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 19.5V6.75A2.25 2.25 0 0 0 13.5 4.5h-6.75A2.25 2.25 0 0 0 4.5 6.75v6.75A2.25 2.25 0 0 0 6.75 15.75h5.25l1.5 3.75a.75.75 0 0 0 1.25.25l.75-.75a.75.75 0 0 0 .25-1.25z"
    />
  </svg>
);

export default DislikedVideosIcon;
