/*
====================
ELEMENTS
====================
*/

const video =
    document.getElementById("camera");

const trailCanvas =
    document.getElementById("trail-canvas");

const trailCtx =
    trailCanvas.getContext("2d");

const grainCanvas =
    document.getElementById("grain-canvas");

const grainCtx =
    grainCanvas.getContext("2d");

const countdown =
    document.getElementById("countdown");

const captureBtn =
    document.getElementById("capture-btn");

const resetBtn =
    document.getElementById("reset-btn");

const saveBtn =
    document.getElementById("save-btn");

const controlsToggle =
    document.getElementById("controls-toggle");

const controlsContent =
    document.getElementById("controls-content");

/*
====================
SLIDERS
====================
*/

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

const vignetteSlider =
    document.getElementById("vignette-slider");

/*
====================
VALUES
====================
*/

let stream = null;

let previousFrame = null;

let trailDecay = 0.015;

const motionCanvas =
    document.createElement("canvas");

const motionCtx =
    motionCanvas.getContext("2d");

let countdownValue = 10;

let countdownInterval = null;

let isCapturing = false;

let soulMemory = 50;
let soulVisibility = 50;
let soulBlur = 8;

let contrastValue = 120;
let brightnessValue = 100;

let grainAmount = 25;
let vignetteAmount = 75;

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

        video.srcObject = stream;

    }

    catch (err) {

        console.error(err);

    }

}

/*
====================
RESIZE
====================
*/

function resizeCanvases() {

    trailCanvas.width =
        window.innerWidth;

    trailCanvas.height =
        window.innerHeight;

    grainCanvas.width =
        window.innerWidth;

    grainCanvas.height =
        window.innerHeight;

    motionCanvas.width =
        window.innerWidth;

    motionCanvas.height =
        window.innerHeight;


}

window.addEventListener(
    "resize",
    resizeCanvases
);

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

        }

        else {

            controlsContent.style.display =
                "block";

        }

    }
);

/*
====================
SLIDERS
====================
*/

memorySlider.addEventListener(
    "input",
    () => {

        soulMemory =
            parseInt(
                memorySlider.value
            );

    }
);

visibilitySlider.addEventListener(
    "input",
    () => {

        soulVisibility =
            parseInt(
                visibilitySlider.value
            );

    }
);

blurSlider.addEventListener(
    "input",
    () => {

        soulBlur =
            parseInt(
                blurSlider.value
            );

    }
);

contrastSlider.addEventListener(
    "input",
    () => {

        contrastValue =
            parseInt(
                contrastSlider.value
            );

        updateCameraFilter();

    }
);

brightnessSlider.addEventListener(
    "input",
    () => {

        brightnessValue =
            parseInt(
                brightnessSlider.value
            );

        updateCameraFilter();

    }
);

grainSlider.addEventListener(
    "input",
    () => {

        grainAmount =
            parseInt(
                grainSlider.value
            );

    }
);

vignetteSlider.addEventListener(
    "input",
    () => {

        vignetteAmount =
            parseInt(
                vignetteSlider.value
            );

        updateVignette();

    }
);

/*
====================
FILTERS
====================
*/

function updateCameraFilter() {

    video.style.filter =
        `
        grayscale(100%)
        contrast(${contrastValue}%)
        brightness(${brightnessValue}%)
        `;

}

function updateVignette() {

    const strength =
        vignetteAmount / 100;

    document
        .getElementById("vignette")
        .style.background =

        `
        radial-gradient(
            circle,
            rgba(0,0,0,0) 45%,
            rgba(0,0,0,${strength}) 100%
        )
        `;

}

/*
====================
GRAIN
====================
*/

function generateGrain() {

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

function flashButton(button) {

    button.classList.add(
        "button-flash"
    );

    setTimeout(() => {

        button.classList.remove(
            "button-flash"
        );

    }, 200);

}

/*
====================
CAPTURE
====================
*/

captureBtn.addEventListener(
    "click",
    () => {
        flashButton(
            captureBtn
        );


        if (isCapturing) return;

        isCapturing =
            true;
        captureBtn.textContent =
            "CAPTURING";

        countdownValue = 10;

        countdown.textContent =
            countdownValue;

        countdownInterval =
            setInterval(() => {

                countdownValue--;

                countdown.textContent =
                    countdownValue;

                if (
                    countdownValue <= 0
                ) {

                    clearInterval(
                        countdownInterval
                    );

                    isCapturing =
                        false;
                    captureBtn.textContent =
                        "CAPTURE";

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
        flashButton(
            resetBtn
        );

        clearInterval(
            countdownInterval
        );

        isCapturing =
            false;

        countdownValue = 10;

        countdown.textContent =
            "10";
        captureBtn.textContent =
            "CAPTURE";

        trailCtx.clearRect(
            0,
            0,
            trailCanvas.width,
            trailCanvas.height
        );

    }
);

/*
====================
SAVE
====================
*/

saveBtn.addEventListener(
    "click",
    () => {

        alert(
            "Save function coming next."
        );

    }
);

function animate() {

    requestAnimationFrame(
        animate
    );

    if (!isCapturing) {
        return;
    }

    trailCtx.fillStyle =
        "rgba(0,0,0,0.005)";

    trailCtx.fillRect(
        0,
        0,
        trailCanvas.width,
        trailCanvas.height
    );

    motionCtx.drawImage(
        video,
        0,
        0,
        motionCanvas.width,
        motionCanvas.height
    );

    const currentFrame =
        motionCtx.getImageData(
            0,
            0,
            motionCanvas.width,
            motionCanvas.height
        );

    if (!previousFrame) {

        previousFrame =
            currentFrame;

        return;

    }

    const curr =
        currentFrame.data;

    const prev =
        previousFrame.data;

    let changedPixels = 0;


    for (
        let i = 0;
        i < curr.length;
        i += 32
    )
    {

        const diff =
            Math.abs(curr[i] - prev[i]) +
            Math.abs(curr[i + 1] - prev[i + 1]) +
            Math.abs(curr[i + 2] - prev[i + 2]);

        if (diff > 45) {

            changedPixels++;

            const pixel =
                i / 4;

            const x =
                pixel %
                motionCanvas.width;

            const y =
                Math.floor(
                    pixel /
                    motionCanvas.width
                );

            trailCtx.fillStyle =
                "rgba(255,255,255,0.8)";

            trailCtx.fillRect(
                x,
                y,
                2,
                2
            );

        }

    }



    previousFrame =
        currentFrame;

}

/*
====================
START
====================
*/

resizeCanvases();

updateCameraFilter();

updateVignette();

setInterval(
    generateGrain,
    120
);

startCamera();

animate();