let canvas = document.querySelector("canvas");

// Initialize the WebGL 2 rendering context.
let gl = canvas.getContext("webgl2");

let program = gl.createProgram();

// Vertex shader: process vertex positions and pass colors to the fragment shader.
let vertShader = gl.createShader(gl.VERTEX_SHADER);

let vertShaderSource = `#version 300 es

        in vec2 aPosition;
        in vec3 aColor;
        out vec3 vColor;

        void main(){

                // Positions are already defined in normalized device coordinates.
                gl_Position = vec4(aPosition,0,1);
                vColor = aColor;
        }

`;

gl.shaderSource(vertShader,vertShaderSource);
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

gl.shaderSource(fragShader,fragShaderSource);
gl.compileShader(fragShader);

// Link both shaders into a single program and activate it for rendering.
gl.attachShader(program,vertShader);
gl.attachShader(program,fragShader);

gl.linkProgram(program);

gl.useProgram(program);

// Retrieve attribute locations to associate vertex buffer data with shader inputs.
let aPositionLoc = gl.getAttribLocation(program,"aPosition");
let aColorLoc = gl.getAttribLocation(program,"aColor");

// Inner pattern geometry.
// Each vertex contains five floats: [x, y, r, g, b].
// The first vertex is repeated at the end to close the line strip.
let vertDataInner = new Float32Array([

         0.090, 0.040,      0,0,0,
         0.150, 0.000,      0,0,0,
         0.090,-0.040,      0,0,0,
         0.108,-0.108,      0,0,0,
         0.040,-0.090,      0,0,0,
         0.000,-0.150,      0,0,0,
        -0.040,-0.090,      0,0,0,
        -0.108,-0.108,      0,0,0,
        -0.090,-0.040,      0,0,0,
        -0.150, 0.000,      0,0,0,
        -0.090, 0.040,      0,0,0,
        -0.108, 0.108,      0,0,0,
        -0.040, 0.090,      0,0,0,
         0.000, 0.150,      0,0,0,
         0.040, 0.090,      0,0,0,
         0.108, 0.108,      0,0,0,
         0.090, 0.040,      0,0,0






]);

// Allocate and upload the inner geometry to a vertex buffer.
// STATIC_DRAW indicates that the geometry is not expected to change frequently.
let bufferVertDataInner = gl.createBuffer();

gl.bindBuffer(gl.ARRAY_BUFFER,bufferVertDataInner);
gl.bufferData(gl.ARRAY_BUFFER,vertDataInner,gl.STATIC_DRAW);

// Configure the interleaved vertex layout.
// Stride: 20 bytes per vertex.
// Position offset: 0 bytes.
// Color offset: 8 bytes.
gl.vertexAttribPointer(aPositionLoc,2,gl.FLOAT,false,5 * 4,0);
gl.vertexAttribPointer(aColorLoc,2,gl.FLOAT,false,5 * 4,2 * 4);

// Enable attribute arrays so the shader reads values from the configured buffer.
gl.enableVertexAttribArray(aPositionLoc);
gl.enableVertexAttribArray(aColorLoc);

// Render the inner outline by connecting consecutive vertices.
gl.drawArrays(gl.LINE_STRIP,0,vertDataInner.length / 5);


// Outer pattern geometry, defined using the same vertex layout as the inner pattern.
// Vertices are ordered clockwise to form a continuous, symmetric outline.
let vertDataOuter = new Float32Array([

         0.000, 0.300,      0,0,0,
         0.070, 0.230,      0,0,0,
         0.070, 0.170,      0,0,0,
         0.115, 0.215,      0,0,0,
         0.215, 0.215,      0,0,0,
         0.215, 0.115,      0,0,0,
         0.170, 0.070,      0,0,0,
         0.230, 0.070,      0,0,0,
         0.300, 0.000,      0,0,0,
         0.230,-0.070,      0,0,0,
         0.170,-0.070,      0,0,0,
         0.215,-0.115,      0,0,0,
         0.215,-0.215,      0,0,0,
         0.115,-0.215,      0,0,0,
         0.070,-0.170,      0,0,0,
         0.070,-0.230,      0,0,0,
         0.000,-0.300,      0,0,0,
        -0.070,-0.230,      0,0,0,
        -0.070,-0.170,      0,0,0,
        -0.115,-0.215,      0,0,0,
        -0.215,-0.215,      0,0,0,
        -0.215,-0.115,      0,0,0,
        -0.170,-0.070,      0,0,0,
        -0.230,-0.070,      0,0,0,
        -0.300, 0.000,      0,0,0,
        -0.230, 0.070,      0,0,0,
        -0.170, 0.070,      0,0,0,
        -0.215, 0.115,      0,0,0,
        -0.215, 0.215,      0,0,0,
        -0.115, 0.215,      0,0,0,
        -0.070, 0.170,      0,0,0,
        -0.070, 0.230,      0,0,0,
         0.000, 0.300,      0,0,0

]);

// Store the outer geometry in a separate buffer to allow independent rendering.
let bufferVertDataOuter = gl.createBuffer();

gl.bindBuffer(gl.ARRAY_BUFFER,bufferVertDataOuter);
gl.bufferData(gl.ARRAY_BUFFER,vertDataOuter,gl.STATIC_DRAW);

// Redirect the attribute pointers to the currently bound outer buffer.
// The attribute arrays remain enabled from the previous draw call.
gl.vertexAttribPointer(aPositionLoc,2,gl.FLOAT,false,5 * 4,0);
gl.vertexAttribPointer(aColorLoc,3,gl.FLOAT,false,5 * 4,2 * 4);



// Render the outer outline using the same shader program.
gl.drawArrays(gl.LINE_STRIP,0,vertDataOuter.length / 5);