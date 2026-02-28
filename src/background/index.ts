// TidyMarks Service Worker (v1.0 stub)
// v1.1 will add chrome.bookmarks.onCreated listener for auto-categorization

chrome.runtime.onInstalled.addListener(() => {
  console.log('TidyMarks installed');
});
