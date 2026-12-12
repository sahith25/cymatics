/**
 * High-Performance WebGL Particle Physics Engine & Visualizer
 * Supports 30,000 to 100,000 particles at 60 FPS.
 */

import { getChladniForce } from '../math/chladni.js';

// Shader Sources
const vsSource = `
  attribute vec2 a_position;
  attribute float a_intensity;

  uniform vec2 u_resolution;
  uniform float u_pointSize;

  varying float v_intensity;

  void main() {
    vec2 pos = a_position;
    if (u_resolution.x > 0.0 && u_resolution.y > 0.0) {
      if (u_resolution.x > u_resolution.y) {
        pos.x *= u_resolution.y / u_resolution.x;
        // Shift slightly left to accommodate floating control panel on right
        pos.x -= 0.12;
      } else {
        pos.y *= u_resolution.x / u_resolution.y;
      }
    }
    gl_Position = vec4(pos * 0.88, 0.0, 1.0);
    gl_PointSize = u_pointSize;
    v_intensity = a_intensity;
  }
`;

const fsSource = `
  precision mediump float;

  uniform vec4 u_colorPrimary;
  uniform vec4 u_colorSecondary;
  uniform float u_glow;

  varying float v_intensity;

  void main() {
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);
    if (dist > 0.5) {
      discard;
    }
    
    float alpha = (0.5 - dist) * 2.0 * u_colorPrimary.a;
    vec3 baseColor = mix(u_colorSecondary.rgb, u_colorPrimary.rgb, clamp(v_intensity, 0.0, 1.0));
    float coreGlow = exp(-dist * 3.0) * u_glow;
    vec3 finalColor = baseColor + vec3(coreGlow);

    gl_FragColor = vec4(finalColor, clamp(alpha, 0.2, 1.0));
  }
`;

export class CymaticsRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = canvas.clientWidth || window.innerWidth || 800;
    this.height = canvas.clientHeight || window.innerHeight || 600;

    // Engine settings
    this.maxParticles = 100000;
    this.particleCount = 50000;
    this.particleSize = 2.0;
    this.damping = 0.94;
    this.brownianNoise = 0.0008;
    this.vibrationStrength = 0.015;
    this.motionBlur = 0.25;
    this.plateGeometry = 'square';
    
    // Wave Harmonic Parameters
    this.m = 3;
    this.n = 5;
    this.a = 1.0;
    this.b = 1.0;

    // Theme Colors
    this.theme = {
      bg: [0.035, 0.039, 0.058, 1.0],
      colorPrimary: [0.98, 0.75, 0.14, 0.95],   // Gold
      colorSecondary: [1.0, 0.4, 0.1, 0.8],    // Warm Amber
      glow: 0.8
    };

    // Particle State Buffers
    this.posX = new Float32Array(this.maxParticles);
    this.posY = new Float32Array(this.maxParticles);
    this.velX = new Float32Array(this.maxParticles);
    this.velY = new Float32Array(this.maxParticles);
    this.intensity = new Float32Array(this.maxParticles);

    // WebGL Rendering Buffers
    this.glPositions = new Float32Array(this.maxParticles * 2);

    this.initParticles();

    // Try WebGL initialization
    try {
      this.gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, alpha: false }) || 
                canvas.getContext('experimental-webgl', { preserveDrawingBuffer: true, alpha: false });
      if (this.gl) {
        this.initWebGL();
      }
    } catch (e) {
      console.warn("WebGL failed, using 2D context", e);
      this.gl = null;
    }

    if (!this.gl) {
      this.ctx2d = canvas.getContext('2d');
    }
  }

  initParticles() {
    for (let i = 0; i < this.maxParticles; i++) {
      this.resetParticle(i);
    }
  }

  resetParticle(i) {
    if (this.plateGeometry === 'circle') {
      const r = Math.sqrt(Math.random()) * 0.95;
      const theta = Math.random() * Math.PI * 2;
      this.posX[i] = r * Math.cos(theta);
      this.posY[i] = r * Math.sin(theta);
    } else {
      this.posX[i] = (Math.random() - 0.5) * 1.9;
      this.posY[i] = (Math.random() - 0.5) * 1.9;
    }
    this.velX[i] = (Math.random() - 0.5) * 0.002;
    this.velY[i] = (Math.random() - 0.5) * 0.002;
    this.intensity[i] = Math.random();
  }

  setParticleCount(count) {
    const oldCount = this.particleCount;
    this.particleCount = Math.min(Math.max(1000, count), this.maxParticles);
    if (this.particleCount > oldCount) {
      for (let i = oldCount; i < this.particleCount; i++) {
        this.resetParticle(i);
      }
    }
  }

  initWebGL() {
    const gl = this.gl;

    const createShader = (gl, type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);

    if (!vs || !fs) {
      console.warn("Could not compile shaders, falling back to 2D context");
      this.gl = null;
      this.ctx2d = this.canvas.getContext('2d');
      return;
    }

    this.program = gl.createProgram();
    gl.attachShader(this.program, vs);
    gl.attachShader(this.program, fs);
    gl.linkProgram(this.program);

    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(this.program));
      this.gl = null;
      this.ctx2d = this.canvas.getContext('2d');
      return;
    }

    gl.useProgram(this.program);

    // Attribute Locations
    this.aPositionLoc = gl.getAttribLocation(this.program, 'a_position');
    this.aIntensityLoc = gl.getAttribLocation(this.program, 'a_intensity');

    // Uniform Locations
    this.uResolutionLoc = gl.getUniformLocation(this.program, 'u_resolution');
    this.uPointSizeLoc = gl.getUniformLocation(this.program, 'u_pointSize');
    this.uColorPrimaryLoc = gl.getUniformLocation(this.program, 'u_colorPrimary');
    this.uColorSecondaryLoc = gl.getUniformLocation(this.program, 'u_colorSecondary');
    this.uGlowLoc = gl.getUniformLocation(this.program, 'u_glow');

    // Create VBOs
    this.positionBuffer = gl.createBuffer();
    this.intensityBuffer = gl.createBuffer();

    // Enable Blending for luminescent glow
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  }

  resize(width, height) {
    if (!width || !height) return;
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;

    if (this.gl) {
      this.gl.viewport(0, 0, width, height);
    }
  }

  updatePhysics() {
    const params = {
      geometry: this.plateGeometry,
      m: this.m,
      n: this.n,
      a: this.a,
      b: this.b,
      vibrationStrength: this.vibrationStrength
    };

    const noiseScale = this.brownianNoise;
    const damp = this.damping;
    const isCircle = this.plateGeometry === 'circle';

    for (let i = 0; i < this.particleCount; i++) {
      let px = this.posX[i];
      let py = this.posY[i];

      // Calculate Chladni force driving sand from antinodes to nodal lines
      const { amplitude, fx, fy } = getChladniForce(px, py, params);

      // Add Brownian random perturbations
      const rx = (Math.random() - 0.5) * noiseScale;
      const ry = (Math.random() - 0.5) * noiseScale;

      // Accelerate particle
      this.velX[i] = (this.velX[i] + fx + rx) * damp;
      this.velY[i] = (this.velY[i] + fy + ry) * damp;

      px += this.velX[i];
      py += this.velY[i];

      // Update particle intensity based on proximity to nodal line (amplitude near 0)
      this.intensity[i] = Math.max(0.0, 1.0 - Math.abs(amplitude) * 1.5);

      // Boundary Collisions & Constraints
      if (isCircle) {
        const distSq = px * px + py * py;
        if (distSq > 0.95 * 0.95) {
          const dist = Math.sqrt(distSq);
          const nx = px / dist;
          const ny = py / dist;
          // Bounce inward
          px = nx * 0.94;
          py = ny * 0.94;
          this.velX[i] = -this.velX[i] * 0.5;
          this.velY[i] = -this.velY[i] * 0.5;
        }
      } else {
        // Square boundary
        if (px < -0.96) { px = -0.96; this.velX[i] *= -0.5; }
        if (px > 0.96) { px = 0.96; this.velX[i] *= -0.5; }
        if (py < -0.96) { py = -0.96; this.velY[i] *= -0.5; }
        if (py > 0.96) { py = 0.96; this.velY[i] *= -0.5; }
      }

      this.posX[i] = px;
      this.posY[i] = py;

      // WebGL buffer format
      this.glPositions[i * 2] = px;
      this.glPositions[i * 2 + 1] = py;
    }
  }

  render() {
    this.updatePhysics();

    if (this.gl) {
      this.renderWebGL();
    } else if (this.ctx2d) {
      this.renderCanvas2D();
    }
  }

  renderWebGL() {
    const gl = this.gl;
    const bg = this.theme.bg;
    const isLightBg = (bg[0] + bg[1] + bg[2]) > 1.5;

    // Use standard alpha blending on light backgrounds so dark particles don't add to white
    if (isLightBg) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    } else {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    }

    // Solid opaque background clear
    gl.clearColor(bg[0], bg[1], bg[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.program);

    // Update Uniforms
    gl.uniform2f(this.uResolutionLoc, this.width, this.height);
    gl.uniform1f(this.uPointSizeLoc, this.particleSize * (window.devicePixelRatio || 1));
    gl.uniform4fv(this.uColorPrimaryLoc, this.theme.colorPrimary);
    gl.uniform4fv(this.uColorSecondaryLoc, this.theme.colorSecondary);
    gl.uniform1f(this.uGlowLoc, this.theme.glow);

    // Bind Positions VBO
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.glPositions.subarray(0, this.particleCount * 2), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this.aPositionLoc);
    gl.vertexAttribPointer(this.aPositionLoc, 2, gl.FLOAT, false, 0, 0);

    // Bind Intensities VBO
    gl.bindBuffer(gl.ARRAY_BUFFER, this.intensityBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.intensity.subarray(0, this.particleCount), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this.aIntensityLoc);
    gl.vertexAttribPointer(this.aIntensityLoc, 1, gl.FLOAT, false, 0, 0);

    // Draw Points
    gl.drawArrays(gl.POINTS, 0, this.particleCount);
  }

  renderCanvas2D() {
    const ctx = this.ctx2d;
    const w = this.width;
    const h = this.height;

    ctx.fillStyle = `rgb(${Math.round(this.theme.bg[0]*255)}, ${Math.round(this.theme.bg[1]*255)}, ${Math.round(this.theme.bg[2]*255)})`;
    ctx.fillRect(0, 0, w, h);

    const halfW = w / 2 - 80;
    const halfH = h / 2;
    const scale = Math.min(w, h) * 0.42;

    ctx.fillStyle = `rgb(${Math.round(this.theme.colorPrimary[0]*255)}, ${Math.round(this.theme.colorPrimary[1]*255)}, ${Math.round(this.theme.colorPrimary[2]*255)})`;

    for (let i = 0; i < this.particleCount; i++) {
      const scrX = halfW + this.posX[i] * scale;
      const scrY = halfH - this.posY[i] * scale;
      ctx.fillRect(scrX, scrY, this.particleSize, this.particleSize);
    }
  }

  setTheme(themeConfig) {
    this.theme = { ...this.theme, ...themeConfig };
  }
}
