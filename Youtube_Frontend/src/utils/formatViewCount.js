// formatViewCount.js
// Robust view count formatter for Watch.jsx and other components

const formatViewCount = (count) => {
  if (typeof count !== 'number' || isNaN(count) || count == null) return '0';
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
};

export default formatViewCount;
