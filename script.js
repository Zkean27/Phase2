const video =
    document.getElementById("camera-view");

const displayCanvas =
    document.getElementById("display-canvas");

const displayCtx =
    displayCanvas.getContext("2d");

const grainCanvas =
    document.getElementById("grain-canvas");

const grainCtx =
    grainCanvas.getContext("2d");

const captureBtn =
    document.getElementById("capture-btn");

const resetBtn =
    document.getElementById("reset-btn");

const countdownDisplay =
    document.getElementById("countdown");

const controlsToggle =
    document.getElementById("controls-toggle");

const controlsContent =
    document.getElementById("controls-content");

const memorySlider =
    document.getElementById("memory-slider");

const visibilitySlider =
    document.getElementById("visibility-slider");

const blurSlider =
    document.getElementById("blur-slider");

const contrastSlider =
    document.getElementById("contrast-slider");

const brightnessSlider =
    document.getElementById("brightness-slider");

const grainSlider =
    document.getElementById("grain-slider");

let stream = null;

let countdownValue = 10;

let countdownInterval = null;

let captureInterval = null;

let grainAmount = 20;

/*
LONG EXPOSURE SETTINGS
*/

let exposureStrength = 0.05;
let exposureBlur = 8;
let persistence = 0.97;

/*
====================
SLIDERS
====================
*/

memorySlider.addEventListener(
    "input",
    () => {

        const value =
            parseInt(memorySlider.value);

        persistence =
            0.90 + (value / 100) * 0.09;

    }
);

visibilitySlider.addEventListener(
    "input",
    () => {

        exposureStrength =
            (visibilitySlider.value / 100) * 0.15;

    }
);

blurSlider.addEventListener(
    "input",
    () => {

        exposureBlur =
            parseInt(blurSlider.value);

    }
);

grainSlider.addEventListener(
    "input",
    () => {

        grainAmount =
            parseInt(grainSlider.value);

    }
);

/*
====================
LIVE FILTERS
====================
*/

function updateLiveCameraFilters() {

    video.style.filter =
        `
        grayscale(100%)
        contrast(${contrastSlider.value}%)
        brightness(${brightnessSlider.value}%)
        `;
}

contrastSlider.addEventListener(
    "input",
    updateLiveCameraFilters
);

brightnessSlider.addEventListener(
    "input",
    updateLiveCameraFilters
);

/*
====================
GRAIN
====================
*/

function generateGrain() {

    grainCanvas.width =
        window.innerWidth;

    grainCanvas.height =
        window.innerHeight;

    const imageData =
        grainCtx.createImageData(
            grainCanvas.width,
            grainCanvas.height
        );

    const data =
        imageData.data;

    for (
        let i = 0;
        i < data.length;
        i += 4
    ) {

        const noise =
            Math.random() * 255;

        data[i] = noise;
        data[i + 1] = noise;
        data[i + 2] = noise;

        data[i + 3] =
            grainAmount;
    }

    grainCtx.putImageData(
        imageData,
        0,
        0
    );
}

/*
====================
CONTROLS
====================
*/

controlsToggle.addEventListener(
    "click",
    () => {

        if (
            controlsContent.style.display ===
            "block"
        ) {

            controlsContent.style.display =
                "none";

        } else {

            controlsContent.style.display =
                "block";

        }

    }
);

/*
====================
CAMERA
====================
*/

async function startCamera() {

    try {

        stream =
            await navigator.mediaDevices.getUserMedia({

                video: {
                    facingMode: {
                        ideal: "environment"
                    }
                },

                audio: false

            });

    } catch {

        stream =
            await navigator.mediaDevices.getUserMedia({

                video: true,
                audio: false

            });

    }

    video.srcObject = stream;
}

/*
====================
LONG EXPOSURE
====================
*/

function accumulateExposure() {

    if (
        video.videoWidth === 0 ||
        video.videoHeight === 0
    ) {
        return;
    }

    if (
        displayCanvas.width !==
        video.videoWidth
    ) {

        displayCanvas.width =
            video.videoWidth;

        displayCanvas.height =
            video.videoHeight;
    }

    /*
    VERY SLOW FADE

    preserves history
    */

    displayCtx.save();

    displayCtx.globalCompositeOperation =
        "source-over";

    displayCtx.fillStyle =
        `rgba(0,0,0,${1 - persistence})`;

    displayCtx.fillRect(
        0,
        0,
        displayCanvas.width,
        displayCanvas.height
    );

    displayCtx.restore();

    /*
    Add new frame
    */

    displayCtx.save();

    displayCtx.filter =
        `
        grayscale(100%)
        blur(${exposureBlur}px)
        `;

    displayCtx.globalCompositeOperation =
        "screen";

    displayCtx.globalAlpha =
        exposureStrength;

    displayCtx.drawImage(
        video,
        0,
        0,
        displayCanvas.width,
        displayCanvas.height
    );

    displayCtx.restore();
}

/*
====================
FINAL IMAGE
====================
*/

function freezeResult() {

    /*
    Draw final body
    */

    displayCtx.save();

    displayCtx.globalAlpha = 0.9;

    displayCtx.filter =
        `
        grayscale(100%)
        contrast(${contrastSlider.value}%)
        brightness(${brightnessSlider.value}%)
        `;

    displayCtx.drawImage(
        video,
        0,
        0,
        displayCanvas.width,
        displayCanvas.height
    );

    displayCtx.restore();

    /*
    Vignette
    */

    const vignette =
        displayCtx.createRadialGradient(

            displayCanvas.width / 2,
            displayCanvas.height / 2,
            displayCanvas.width * 0.12,

            displayCanvas.width / 2,
            displayCanvas.height / 2,
            displayCanvas.width * 0.80

        );

    vignette.addColorStop(
        0,
        "rgba(0,0,0,0)"
    );

    vignette.addColorStop(
        1,
        "rgba(0,0,0,.85)"
    );

    displayCtx.fillStyle =
        vignette;

    displayCtx.fillRect(
        0,
        0,
        displayCanvas.width,
        displayCanvas.height
    );

    video.style.display =
        "none";

    displayCanvas.style.display =
        "block";
}

/*
====================
CAPTURE
====================
*/

captureBtn.addEventListener(
    "click",
    () => {

        displayCanvas.width =
            video.videoWidth;

        displayCanvas.height =
            video.videoHeight;

        displayCtx.clearRect(
            0,
            0,
            displayCanvas.width,
            displayCanvas.height
        );

        countdownValue = 10;

        countdownDisplay.textContent =
            countdownValue;

        captureBtn.disabled = true;

        captureInterval =
            setInterval(
                accumulateExposure,
                33
            );

        countdownInterval =
            setInterval(() => {

                countdownValue--;

                countdownDisplay.textContent =
                    countdownValue;

                if (
                    countdownValue <= 0
                ) {

                    clearInterval(
                        captureInterval
                    );

                    clearInterval(
                        countdownInterval
                    );

                    freezeResult();

                    captureBtn.disabled =
                        false;
                }

            }, 1000);

    }
);

/*
====================
RESET
====================
*/

resetBtn.addEventListener(
    "click",
    () => {

        clearInterval(
            countdownInterval
        );

        clearInterval(
            captureInterval
        );

        displayCtx.clearRect(
            0,
            0,
            displayCanvas.width,
            displayCanvas.height
        );

        countdownValue = 10;

        countdownDisplay.textContent =
            "10";

        video.style.display =
            "block";

        displayCanvas.style.display =
            "none";

        captureBtn.disabled =
            false;
    }
);

/*
====================
START
====================
*/

updateLiveCameraFilters();

setInterval(
    generateGrain,
    120
);

startCamera();