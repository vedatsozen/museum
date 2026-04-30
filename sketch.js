// --- Global window fonksiyonlarını garanti altına al ---
window.deneyimleBilezik = window.deneyimleBilezik || function(){};
window.deneyimleKolye = window.deneyimleKolye || function(){};
window.deneyimleKupe = window.deneyimleKupe || function(){};
window.deneyimleTac = window.deneyimleTac || function(){};
// --- UI Fallback ---
function showCameraError(msg) {
  let el = document.getElementById('camera-error-msg');
  if (!el) {
    el = document.createElement('div');
    el.id = 'camera-error-msg';
    el.className = 'fixed top-10 left-1/2 -translate-x-1/2 bg-red-700 text-white px-6 py-3 rounded-xl z-50 shadow-lg';
    document.body.appendChild(el);
  }
  el.innerText = msg;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 4000);
}


function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  setupUIEvents();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// Her takı için deneyimle fonksiyonları
// --- Takı deneyimle fonksiyonları ---
let braceletModel, necklaceImage, earringModel, diademModel;
let video, poseNet, poses = [];
let takiMode = null;

window.deneyimleBilezik = function() {
  takiMode = 'bracelet';
  try {
    if (!braceletModel) braceletModel = loadModel('bracelet.obj', true);
    setupVideoPoseNet();
  } catch (e) {
    showCameraError('Camera access failed or not supported.');
  }
}

window.deneyimleKolye = function() {
  takiMode = 'necklace';
  try {
    if (!necklaceImage) necklaceImage = loadImage('necklace.png');
    setupVideoPoseNet();
  } catch (e) {
    showCameraError('Camera access failed or not supported.');
  }
}

window.deneyimleKupe = function() {
  takiMode = 'earrings';
  try {
    if (!earringModel) earringModel = loadModel('earrings.obj', true);
    setupVideoPoseNet();
  } catch (e) {
    showCameraError('Camera access failed or not supported.');
  }
}

window.deneyimleTac = function() {
  takiMode = 'diadem';
  try {
    if (!diademModel) diademModel = loadModel('diadem.obj', true);
    setupVideoPoseNet();
  } catch (e) {
    showCameraError('Camera access failed or not supported.');
  }
}

function setupVideoPoseNet() {
  if (!video) {
    try {
      video = createCapture(VIDEO, function(stream) {
        // Success callback
      }, function(err) {
        showCameraError('Camera permission denied or not available.');
      });
      video.size(width, height);
      video.hide();
      poseNet = ml5.poseNet(video, modelLoaded);
      poseNet.on('pose', function(results) { poses = results; });
    } catch (e) {
      showCameraError('Camera not available or not supported.');
    }
  }
}

function modelLoaded() {}

// Fotoğraf ve QR kod modalı
function setupUIEvents() {
  // Fotoğraf ve modal
  const btnFoto = select('#btn-foto');
  if (btnFoto) {
    btnFoto.mousePressed(() => {
      const qrModal = select('#qr-modal');
      if (qrModal) qrModal.removeClass('hidden');
    });
  }
  const btnKapat = select('#btn-kapat');
  if (btnKapat) {
    btnKapat.mousePressed(() => {
      const qrModal = select('#qr-modal');
      if (qrModal) qrModal.addClass('hidden');
    });
  }
  // Slider okları (varsa)
  const btnSag = select('#btn-sag');
  if (btnSag) btnSag.mousePressed(sonrakiTaki);
  const btnSol = select('#btn-sol');
  if (btnSol) btnSol.mousePressed(oncekiTaki);
}

function draw() {
  background(30);
  if (takiMode === 'bracelet') {
    // --- Bilezik ---
    if (video) {
      push();
      scale(-1, 1);
      texture(video);
      noStroke();
      plane(width, height);
      pop();
    }
    ambientLight(150);
    directionalLight(255, 250, 200, 1, 1, -1);
    if (poses.length > 0 && braceletModel) {
      let pose = poses[0].pose;
      let wrist = pose.rightWrist;
      let elbow = pose.rightElbow;
      if (wrist.confidence > 0.2 && elbow.confidence > 0.2) {
        let webglX = (width / 2)  - wrist.x;
        let webglY = wrist.y - (height / 2);
        let dx = wrist.x - elbow.x;
        let dy = wrist.y - elbow.y;
        let armAngle = atan2(dy, dx);
        push();
        translate(webglX, webglY, 0);
        rotateZ(armAngle);
        rotateX(HALF_PI);
        scale(1.0);
        specularMaterial(255, 204, 0);
        shininess(50);
        noStroke();
        model(braceletModel);
        pop();
      }
    }
  } else if (takiMode === 'necklace') {
    // --- Kolye ---
    if (video) {
      push();
      translate(width, 0);
      scale(-1, 1);
      image(video, 0, 0, width, height);
      pop();
    }
    if (poses.length > 0 && necklaceImage) {
      let pose = poses[0].pose;
      let leftShoulder = pose.leftShoulder;
      let rightShoulder = pose.rightShoulder;
      if (leftShoulder.confidence > 0.2 && rightShoulder.confidence > 0.2) {
        let neckX = (leftShoulder.x + rightShoulder.x) / 2;
        let neckY = ((leftShoulder.y + rightShoulder.y) / 2);
        imageMode(CENTER);
        image(necklaceImage, neckX, neckY, 300, 300);
      }
    }
  } else if (takiMode === 'earrings') {
    // --- Küpe ---
    if (video) {
      push();
      scale(-1, 1);
      texture(video);
      noStroke();
      plane(width, height);
      pop();
    }
    ambientLight(150);
    directionalLight(255, 250, 200, 1, 1, -1);
    if (poses.length > 0 && earringModel) {
      let pose = poses[0].pose;
      let leftEar  = pose.leftEar;
      let rightEar = pose.rightEar;
      let headAngle = 0;
      if (leftEar.confidence > 0.2 && rightEar.confidence > 0.2) {
        let dx = rightEar.x - leftEar.x;
        let dy = rightEar.y - leftEar.y;
        headAngle = atan2(dy, dx);
      }
      if (rightEar.confidence > 0.2) {
        let webglX = (width / 2) - rightEar.x;
        let webglY = rightEar.y - (height / 2);
        push();
        translate(webglX, webglY, 0);
        rotateZ(headAngle);
        rotateX(-PI / 6);
        scale(0.3);
        specularMaterial(255, 204, 0);
        shininess(80);
        noStroke();
        model(earringModel);
        pop();
      }
      if (leftEar.confidence > 0.2) {
        let webglX = (width / 2) - leftEar.x;
        let webglY = leftEar.y - (height / 2);
        push();
        translate(webglX, webglY, 0);
        rotateZ(headAngle);
        rotateX(HALF_PI);
        scale(0.3);
        specularMaterial(255, 204, 0);
        shininess(80);
        noStroke();
        model(earringModel);
        pop();
      }
    }
  } else if (takiMode === 'diadem') {
    // --- Taç ---
    if (video) {
      push();
      scale(-1, 1);
      texture(video);
      noStroke();
      plane(width, height);
      pop();
    }
    ambientLight(0);
    directionalLight(255, 250, 200, 1, 1, -1);
    pointLight(255, 240, 180, 0, -200, 200);
    if (poses.length > 0 && diademModel) {
      let pose = poses[0].pose;
      let leftEar  = pose.leftEar;
      let rightEar = pose.rightEar;
      let nose     = pose.nose;
      if (leftEar.confidence > 0.2 && rightEar.confidence > 0.2) {
        let dx = rightEar.x - leftEar.x;
        let dy = rightEar.y - leftEar.y;
        let headAngle = atan2(dy, dx);
        let earMidX = (leftEar.x + rightEar.x) / 2;
        let earMidY = (leftEar.y + rightEar.y) / 2;
        let earSpan = dist(leftEar.x, leftEar.y, rightEar.x, rightEar.y);
        let headTopOffset = earSpan * 1.1;
        let perpAngle = headAngle - HALF_PI;
        let crownX = earMidX + cos(perpAngle) * headTopOffset;
        let crownY = earMidY + sin(perpAngle) * headTopOffset;
        if (nose.confidence > 0.3) {
          crownX = lerp(crownX, nose.x, 0.4);
        }
        let webglX = (width / 2) - crownX;
        let webglY = crownY - (height / 2);
        let diademScale = (earSpan / 150) * 1.0;
        push();
        translate(webglX, webglY, 0);
        rotateZ(headAngle);
        rotateX(-PI / 6);
        scale(diademScale);
        specularMaterial(255, 215, 0);
        shininess(100);
        noStroke();
        model(diademModel);
        pop();
      }
    }
  }
}

function preload() {
  // Model dosyalarını burada yükleyebilirsin
}

// mousePressed fonksiyonu artık gereksiz, UI eventleri setup'ta bağlanıyor
