(() => {
  let selectedRate = 1;

  const applyRate = (video) => {
    video.playbackRate = selectedRate;
    video.defaultPlaybackRate = selectedRate;
  };

  const applyToVideos = () => {
    const videos = document.querySelectorAll("video");
    videos.forEach(applyRate);
    return videos.length;
  };

  applyToVideos();

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches("video")) applyRate(node);
        node.querySelectorAll("video").forEach(applyRate);
      }
    }
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === "get-speed") {
      sendResponse({ rate: selectedRate, videoCount: document.querySelectorAll("video").length });
      return;
    }

    if (message.type === "set-speed" && Number.isFinite(message.rate)) {
      selectedRate = Math.min(16, Math.max(0.1, message.rate));
      const videoCount = applyToVideos();
      sendResponse({ rate: selectedRate, videoCount });
    }
  });
})();