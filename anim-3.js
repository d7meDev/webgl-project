let canvas = document.querySelector("canvas");

// Initialize the WebGL 2 rendering context.
let gl = canvas.getContext("webgl2");

let program = gl.createProgram();

// Vertex shader: apply model transformations and pass vertex colors.
let vertShader = gl.createShader(gl.VERTEX_SHADER);

let vertShaderSource = `#version 300 es

        uniform mat4 model;

        in vec2 aPosition;
        in vec3 aColor;
        out vec3 vColor;

        void main(){

                // Transform the vertex from local space to clip space.

                gl_Position = model * vec4(aPosition,0,1);

                vColor = aColor;


        }

`;

gl.shaderSource(vertShader, vertShaderSource);
gl.compileShader(vertShader);

// Fragment shader: output the interpolated vertex color with full opacity.
let fragShader = gl.createShader(gl.FRAGMENT_SHADER);

let fragShaderSource = `#version 300 es

        precision mediump float;

        in vec3 vColor;

        out vec4 fragColor;

        void main(){

                fragColor = vec4(vColor,1);

        }

`;

gl.shaderSource(fragShader, fragShaderSource);
gl.compileShader(fragShader);

// Link both shaders and activate the resulting rendering program.
gl.attachShader(program, vertShader);
gl.attachShader(program, fragShader);

gl.linkProgram(program);

gl.useProgram(program);

// Cache shader locations for subsequent rendering operations.
let modelLoc = gl.getUniformLocation(program, "model");
let aPositionLoc = gl.getAttribLocation(program, "aPosition");
let aColorLoc = gl.getAttribLocation(program, "aColor");

// Attribute arrays remain enabled throughout the rendering process.
gl.enableVertexAttribArray(aPositionLoc);
gl.enableVertexAttribArray(aColorLoc);

// Inner pattern geometry.
// Each vertex contains five floats: [x, y, r, g, b].
// All vertices initially have a black color.
// Repeat the first vertex position at the end to close the line strip.
let vertDataInner = new Float32Array([

    0.090, 0.040, 0, 0, 0,
    0.150, 0.000, 0, 0, 0,
    0.090, -0.040, 0, 0, 0,
    0.108, -0.108, 0, 0, 0,
    0.040, -0.090, 0, 0, 0,
    0.000, -0.150, 0, 0, 0,
    -0.040, -0.090, 0, 0, 0,
    -0.108, -0.108, 0, 0, 0,
    -0.090, -0.040, 0, 0, 0,
    -0.150, 0.000, 0, 0, 0,
    -0.090, 0.040, 0, 0, 0,
    -0.108, 0.108, 0, 0, 0,
    -0.040, 0.090, 0, 0, 0,
    0.000, 0.150, 0, 0, 0,
    0.040, 0.090, 0, 0, 0,
    0.108, 0.108, 0, 0, 0,
    0.090, 0.040, 0, 0, 0






]);

let bufferVertDataInner = gl.createBuffer();



// Outer pattern geometry using the same interleaved vertex layout.
// Vertices are ordered clockwise to form a continuous, symmetric outline.
let vertDataOuter = new Float32Array([

    0.000, 0.300, 0, 0, 0,
    0.070, 0.230, 0, 0, 0,
    0.070, 0.170, 0, 0, 0,
    0.115, 0.215, 0, 0, 0,
    0.215, 0.215, 0, 0, 0,
    0.215, 0.115, 0, 0, 0,
    0.170, 0.070, 0, 0, 0,
    0.230, 0.070, 0, 0, 0,
    0.300, 0.000, 0, 0, 0,
    0.230, -0.070, 0, 0, 0,
    0.170, -0.070, 0, 0, 0,
    0.215, -0.115, 0, 0, 0,
    0.215, -0.215, 0, 0, 0,
    0.115, -0.215, 0, 0, 0,
    0.070, -0.170, 0, 0, 0,
    0.070, -0.230, 0, 0, 0,
    0.000, -0.300, 0, 0, 0,
    -0.070, -0.230, 0, 0, 0,
    -0.070, -0.170, 0, 0, 0,
    -0.115, -0.215, 0, 0, 0,
    -0.215, -0.215, 0, 0, 0,
    -0.215, -0.115, 0, 0, 0,
    -0.170, -0.070, 0, 0, 0,
    -0.230, -0.070, 0, 0, 0,
    -0.300, 0.000, 0, 0, 0,
    -0.230, 0.070, 0, 0, 0,
    -0.170, 0.070, 0, 0, 0,
    -0.215, 0.115, 0, 0, 0,
    -0.215, 0.215, 0, 0, 0,
    -0.115, 0.215, 0, 0, 0,
    -0.070, 0.170, 0, 0, 0,
    -0.070, 0.230, 0, 0, 0,
    0.000, 0.300, 0, 0, 0

]);

let bufferVertDataOuter = gl.createBuffer();


const { mat4 } = glMatrix;

// Update and render the inner pattern using the current model matrix.
function drawInner(lastCall = false) {

    // Update colors at fixed frame intervals or restore the initial
    // black color when rendering the final frame.
    if (lastCall || frame % colorChangeInterval === 0) {

        // Start at the RGB offset and advance by one vertex per iteration.
        // This modifies color components without affecting vertex positions.
        for (let i = 2; i < vertDataInner.length; i += 5) {

            vertDataInner[i]     = lastCall ? 0 : Math.random();
            vertDataInner[i + 1] = lastCall ? 0 : Math.random();
            vertDataInner[i + 2] = lastCall ? 0 : Math.random();
        }
    }

    // Upload the current vertex data.
    // DYNAMIC_DRAW indicates that the buffer contents are expected
    // to be modified repeatedly during the animation.
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferVertDataInner);
    gl.bufferData(gl.ARRAY_BUFFER, vertDataInner, gl.DYNAMIC_DRAW);

    // Interleaved vertex layout:
    // Stride: 20 bytes, position offset: 0 bytes, color offset: 8 bytes.
    gl.vertexAttribPointer(aPositionLoc, 2, gl.FLOAT, false, 5 * 4, 0);
    gl.vertexAttribPointer(aColorLoc, 3, gl.FLOAT, false, 5 * 4, 2 * 4);

    gl.drawArrays(gl.LINE_STRIP, 0, vertDataInner.length / 5);
}


// Update and render the outer pattern independently of the inner pattern.
function drawOuter(lastCall = false) {

    // Use the shared frame counter to synchronize color updates
    // while generating independent colors for the outer pattern.
    if (lastCall || frame % colorChangeInterval === 0) {

        // Modify only the RGB components of each vertex.
        for (let i = 2; i < vertDataOuter.length; i += 5) {

            vertDataOuter[i]     = lastCall ? 0 : Math.random();
            vertDataOuter[i + 1] = lastCall ? 0 : Math.random();
            vertDataOuter[i + 2] = lastCall ? 0 : Math.random();
        }
    }

    // Upload the outer geometry with its current vertex colors.
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferVertDataOuter);
    gl.bufferData(gl.ARRAY_BUFFER, vertDataOuter, gl.DYNAMIC_DRAW);

    // Redirect attribute pointers to the outer geometry buffer.
    gl.vertexAttribPointer(aPositionLoc, 2, gl.FLOAT, false, 5 * 4, 0);
    gl.vertexAttribPointer(aColorLoc, 3, gl.FLOAT, false, 5 * 4, 2 * 4);

    gl.drawArrays(gl.LINE_STRIP, 0, vertDataOuter.length / 5);
}



// Maintain separate model matrices for independent transformations.
let modelInner = mat4.create();
let modelOuter = mat4.create();

// Animation state:
// t represents normalized animation progress within [0, 1].
// speed controls the progress increment per frame.
// returning indicates whether the reverse phase has started.
let t = 0;
let speed = 0.00333;
let returning = false;

// Control the frequency of color updates independently of transformations.
// Colors change every 30 frames while transformations update every frame.
let frame = 0;
let colorChangeInterval = 30;

function draw() {

    // Advance animation progress by a fixed amount per frame.
    t += speed;

    // Reverse the animation once the transformations reach their peak.
    if (t >= 1) {
        t = 1;
        speed = -speed;
        returning = true;
    }

    // Clamp progress to restore the exact initial transformation state.
    if (t <= 0) {
        t = 0;
    }


    // Rebuild model matrices each frame to avoid accumulating
    // transformations and numerical errors.

    mat4.identity(modelInner);
    mat4.identity(modelOuter);


    // Inner transformations.
    // Compose the model matrix as T * R * S so scaling and rotation
    // occur around the local origin before translation.

    // Move the inner pattern upward along the Y-axis.
    mat4.translate(modelInner, modelInner, [0, t * 0.4, 0]);

    // Rotate counterclockwise around the Z-axis, up to 180 degrees.
    mat4.rotateZ(modelInner, modelInner, t * Math.PI);

    // Expand the inner pattern to three times its original size.
    // Uniform scaling preserves the pattern's proportions.
    mat4.scale(modelInner, modelInner, [
        1 + t * 2,
        1 + t * 2,
        1
    ]);


    // Outer transformations.
    // Share the same translation while applying opposing rotation
    // and scaling to create a contrasting visual effect.

    // Keep both patterns centered relative to each other.
    mat4.translate(modelOuter, modelOuter, [0, t * 0.4, 0]);

    // Rotate clockwise around the Z-axis, up to 180 degrees.
    mat4.rotateZ(modelOuter, modelOuter, -t * Math.PI);

    // Shrink the outer pattern to 40% of its original size.
    mat4.scale(modelOuter, modelOuter, [
        1 - t * 0.6,
        1 - t * 0.6,
        1
    ]);


    // Identify the final frame after the reverse phase is complete.
    // Pass this state to both rendering functions to restore their
    // original vertex colors.

    let lastCall = returning && t === 0;




    // Upload each model matrix immediately before its corresponding draw call.
    gl.uniformMatrix4fv(modelLoc, false, modelInner);
    drawInner(lastCall);

    gl.uniformMatrix4fv(modelLoc, false, modelOuter);
    drawOuter(lastCall);


    // Advance the shared frame counter after rendering both patterns.

    frame++;


    // Terminate the animation after restoring the original position,
    // orientation, scale, and vertex colors.

    if (lastCall) {
        return;
    }

    // Schedule the next frame according to the browser's rendering cycle.
    requestAnimationFrame(draw);
}

// Start the animation.
draw();