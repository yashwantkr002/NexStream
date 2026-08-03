// src/utils/formatViews.js
export const formatViews = (views) => {
    if (typeof views !== 'number' || isNaN(views)) return "0";
    
    if (views >= 1e9) {
        return (views / 1e9).toFixed(1).replace(/\.0$/, '') + 'B'; // Billions
    }
    if (views >= 1e6) {
        return (views / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'; // Millions
    }
    if (views >= 1e3) {
        return (views / 1e3).toFixed(1).replace(/\.0$/, '') + 'K'; // Thousands
    }
    return views.toString();
};