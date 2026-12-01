const rateValue = document.querySelector("#rate-value");
const videoCount = document.querySelector("#video-count");
const status = document.querySelector("#status");
const presetButtons = [...document.querySelectorAll(".preset")];

let activeTabId;
let selectedRate = 1;

const formatRate = (rate) => Number(rate).toFixed(2);

const renderRate = (rate, count) => {
  selectedRate = rate;
  rateValue.textContent = formatRate(rate);
  videoCount.textContent = `${count} video${count === 1 ? "" : "s"} detected`;

  for (const button of presetButtons) {
    const isActive = Number(button.dataset.rate) === rate;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  }
};

const setStatus = (message, isError = false) => {
  status.textContent = message;
  status.classList.toggle("error", isError);
};

const sendToPage = (type, rate) => {
  if (activeTabId === undefined) {
    setStatus("This page can't be controlled", true);
    return;
  }

  chrome.tabs.sendMessage(activeTabId, { type, rate }, (response) => {
    if (chrome.runtime.lastError || !response) {
      setStatus("Open a webpage with video to use controls", true);
      videoCount.textContent = "No page connection";
      return;
    }

    renderRate(response.rate, response.videoCount);
    setStatus(response.videoCount ? "Applied to this tab" : "Ready for videos on this page");
  });
};

chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  activeTabId = tab?.id;
  sendToPage("get-speed");
});

for (const button of presetButtons) {
  button.addEventListener("click", () => {
    sendToPage("set-speed", Number(button.dataset.rate));
  });
}

document.querySelector("#slower").addEventListener("click", () => {
  sendToPage("set-speed", Math.max(0.1, Math.round((selectedRate - 0.1) * 100) / 100));
});

document.querySelector("#faster").addEventListener("click", () => {
  sendToPage("set-speed", Math.min(16, Math.round((selectedRate + 0.1) * 100) / 100));
});