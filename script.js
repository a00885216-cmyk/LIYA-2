const video = document.getElementById("camera");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const shutter = document.getElementById("shutter");

const resultTitle = document.getElementById("result-title");
const resultSubtitle = document.getElementById("result-subtitle");

const MODEL_URL =
  "https://detect.roboflow.com/liya-y6tnm/11?api_key=6JUDsfKEWcpncQBxqbfY"; // 🔴 replace API key

// 🎥 Start camera
navigator.mediaDevices.getUserMedia({
  video: { facingMode: "environment" },
  audio: false
}).then(stream => {
  video.srcObject = stream;
});

// 🖼️ Live canvas (NO FREEZE)
function drawLive() {
  if (video.readyState === 4) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(drawLive);
}
video.addEventListener("play", drawLive);

// 🔍 Scan frame every second
async function scan() {
  try {
    const image = canvas.toDataURL("image/jpeg");

    const res = await fetch(MODEL_URL, {
      method: "POST",
      body: JSON.stringify({ image }),
      headers: { "Content-Type": "application/json" }
    });

    const data = await res.json();

    if (data.predictions && data.predictions.length > 0) {
      const p = data.predictions[0];

      if (p.class.toLowerCase() === "liya" && p.confidence > 0.4) {
        resultTitle.textContent = "CONTAMINATED";
        resultTitle.style.color = "#ff3b3b";
        resultSubtitle.textContent = "Algal bloom detected";
      } else {
        resultTitle.textContent = "SAFE";
        resultTitle.style.color = "#2ecc71";
        resultSubtitle.textContent = "No algal bloom detected";
      }
    } else {
      resultTitle.textContent = "SAFE";
      resultTitle.style.color = "#2ecc71";
      resultSubtitle.textContent = "No algal bloom detected";
    }
  } catch (e) {
    console.error(e);
  }

  setTimeout(scan, 1000);
}

video.addEventListener("play", scan);

// 📸 Shutter (snapshot only — does NOT stop camera)
shutter.addEventListener("click", () => {
  const snap = canvas.toDataURL("image/png");
  console.log("Captured image:", snap);
});

