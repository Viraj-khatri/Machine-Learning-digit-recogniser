// 🧠 LOAD MODEL

let model;
let modelReady = false;

// Labels (EDIT this based on your metadata.json)
let labels = ["class0", "class1", "class2","class3","class4","class5"]; 

async function loadModel() {
    try {
        console.log("⏳ Loading model...");
        await tf.setBackend('cpu');  
        await tf.ready();            
        
        model = await tf.loadLayersModel("./model.json");
        
        console.log("✅ Model Loaded!");
        modelReady = true;

    } catch (err) {
        console.error("❌ Model loading FAILED:", err);
        alert("Model failed to load. Check console.");
        console.log(err)
    }
}

loadModel();



// 🎨 CANVAS DRAWING
let canvas = document.getElementById("canv");
let ctx = canvas.getContext("2d");

let drawing = false;

// Start drawing
canvas.addEventListener("mousedown", (e) => {
    drawing = true;
    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
});

// Stop drawing
window.addEventListener("mouseup", () => {
    drawing = false;
});

canvas.addEventListener("mouseleave", () => {
    drawing = false;
});

// Draw
canvas.addEventListener("mousemove", draw);

function draw(e) {
    if (!drawing) return;

    ctx.lineWidth = 5;
    ctx.strokeStyle = "white";
    ctx.lineCap = "round";

    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
}



// 🧹 CLEAR CANVAS
function canvasFunction() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}



// 🤖 PREDICTION FUNCTION

function predict() {
    if (!modelReady) {
        alert("Model still loading...");
        return;
    }

    document.getElementById("result").innerText = "Thinking...";

    // Convert canvas to tensor
    let img = tf.browser.fromPixels(canvas)
        .resizeNearestNeighbor([224, 224])  // IMPORTANT
        .toFloat()
        .div(255.0)
        .expandDims();

    let prediction = model.predict(img);
    let data = prediction.dataSync();

    console.log("Prediction:", data);
    // ===========================
    // Find highest probability
    // ===========================
    let maxIndex = data.indexOf(Math.max(...data));
    let confidence = (data[maxIndex] * 100).toFixed(2);

    // Show result
    str = labels[maxIndex]
    let digit = str.replace(/\D/g,"")
    document.getElementById("result").innerText = digit + "  ,I am " + confidence + "% sure";
}



// 🔘 BUTTON CLICK
document.getElementById("btn1").addEventListener("click", predict);

// ==============================
// 🔄 AUTO PREDICT (OPTIONAL)
// ==============================
setInterval(() => {
    if (!modelReady) return;
    predict();
}, 2000);
