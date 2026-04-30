let video;
let poseNet;
let poses = [];
let takiMode = null;

// 3D modeller / görseller
let braceletModel, necklaceImage, earringModel, diademModel;

// ==========================
// GLOBAL BUTTON FUNCTIONS
// ==========================
window.deneyimleBilezik = function () {
  takiMode = "bracelet";
  kameraBaslat();
};

window.deneyimleKolye = function () {
  takiMode = "necklace";
  kameraBaslat();
};

window.deneyimleKupe = function () {
  takiMode = "earrings";
  kameraBaslat();
};

window.deneyimleTac = function () {
  takiMode = "diadem";
  kameraBaslat();
};

// ==========================
// SETUP
// ==========================
function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  setupUIEvents();
}

// ==========================
// RESIZE
// ==========================
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// ==========================
// CAMERA START (CRITICAL)
// ==========================
function kameraBaslat() {
  if (video) return;

  console.log("📸 Kamera başlatılıyor...");


  video = createCapture(VIDEO);
  video.size(windowWidth, windowHeight);
  video.hide();

  video.elt.setAttribute("playsinline", "");
  video.elt.muted = true;

  // 🔥 kamera hazır olunca poseNet başlat
  video.elt.onloadedmetadata = () => {
    console.log("📷 video hazır");

    poseNet = ml5.poseNet(video, () => {
      console.log("🧠 PoseNet hazır");
    });

    poseNet.on("pose", (results) => {
      poses = results;
    });
  };

  video.elt.onerror = () => {
    console.log("❌ kamera hatası");
  };
}

function modelLoaded() {
  console.log("🧠 PoseNet hazır");
}

// ==========================
// DRAW LOOP
// ==========================
function draw() {
  background(0);

  if (video) {
    push();
    translate(width, 0);
    scale(-1, 1);
    image(video, 0, 0, width, height);
    pop();
  }

  if (poses.length > 0) {
    let pose = poses[0].pose;

    // ==========================
    // BILEZIK (WRIST)
    // ==========================
    if (takiMode === "bracelet") {
      let wrist = pose.rightWrist;
      let elbow = pose.rightElbow;

      if (wrist.confidence > 0.2 && elbow.confidence > 0.2) {
        fill(255, 204, 0);
        noStroke();

        let angle = atan2(
          wrist.y - elbow.y,
          wrist.x - elbow.x
        );

        push();
        translate(width - wrist.x, wrist.y);
        rotate(angle);
        ellipse(0, 0, 80, 30);
        pop();
      }
    }

    // ==========================
    // KOLYE
    // ==========================
    if (takiMode === "necklace") {
      let ls = pose.leftShoulder;
      let rs = pose.rightShoulder;

      if (ls.confidence > 0.2 && rs.confidence > 0.2) {
        let x = (width - ls.x + width - rs.x) / 2;
        let y = (ls.y + rs.y) / 2;

        fill(255, 200, 0);
        noStroke();
        ellipse(x, y, 120, 60);
      }
    }

    // ==========================
    // KÜPE
    // ==========================
    if (takiMode === "earrings") {
      let le = pose.leftEar;
      let re = pose.rightEar;

      fill(255, 200, 0);
      noStroke();

      if (le.confidence > 0.2) {
        ellipse(width - le.x, le.y, 20, 20);
      }
      if (re.confidence > 0.2) {
        ellipse(width - re.x, re.y, 20, 20);
      }
    }

    // ==========================
    // TAÇ
    // ==========================
    if (takiMode === "diadem") {
      let nose = pose.nose;

      if (nose.confidence > 0.2) {
        fill(255, 215, 0);
        noStroke();
        rect(width - nose.x - 60, nose.y - 120, 120, 20);
      }
    }
  }
}

// ==========================
// UI EVENTS
// ==========================
function setupUIEvents() {
  const btn = document.getElementById("btn-foto");
  if (btn) {
    btn.addEventListener("click", () => {
      const modal = document.getElementById("qr-modal");
      if (modal) modal.classList.remove("hidden");
    });
  }

  const closeBtn = document.getElementById("btn-kapat");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      const modal = document.getElementById("qr-modal");
      if (modal) modal.classList.add("hidden");
    });
  }
}