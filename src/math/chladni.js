/**
 * Chladni Wave Interference Mathematics Module
 */

// Fast approximation of Bessel Function of First Kind J_m(x)
export function besselJ(m, x) {
  if (x === 0) return m === 0 ? 1 : 0;
  x = Math.abs(x);
  
  // For small x, power series evaluation
  if (x < 3.0 + m) {
    let sum = 0;
    let term = Math.pow(x / 2, m);
    let gammaFactor = 1;
    for (let k = 1; k <= m; k++) gammaFactor *= k;
    term /= gammaFactor;
    
    for (let k = 0; k < 12; k++) {
      sum += term;
      term *= - (x * x) / (4 * (k + 1) * (k + 1 + m));
      if (Math.abs(term) < 1e-7) break;
    }
    return sum;
  }
  
  // Asymptotic expansion for larger x
  const chi = x - (m * Math.PI / 2) - (Math.PI / 4);
  return Math.sqrt(2 / (Math.PI * x)) * Math.cos(chi);
}

/**
 * Square Plate Chladni Nodal Value N(x, y)
 * x, y normalized in range [-1, 1]
 * N(x, y) = a * sin(n*pi*x) * sin(m*pi*y) + b * sin(m*pi*x) * sin(n*pi*y)
 */
export function evaluateSquarePlate(x, y, m, n, a = 1.0, b = 1.0) {
  const nPi = n * Math.PI * 0.5;
  const mPi = m * Math.PI * 0.5;

  const term1 = a * Math.sin(nPi * x) * Math.sin(mPi * y);
  const term2 = b * Math.sin(mPi * x) * Math.sin(nPi * y);

  return term1 + term2;
}

/**
 * Circular Plate Chladni Nodal Value N(x, y)
 * x, y normalized in range [-1, 1] (r = sqrt(x^2 + y^2) <= 1)
 * N(r, theta) = J_m(k * r) * cos(m * theta + phase)
 */
export function evaluateCircularPlate(x, y, m, n, ratio = 1.0) {
  const r = Math.sqrt(x * x + y * y);
  if (r > 1.0) return 0;
  
  const theta = Math.atan2(y, x);
  // Scale radial root k based on mode n
  const k = (n + m * 0.5 + 0.5) * Math.PI;

  const radialHarmonic = besselJ(m, k * r);
  const angularHarmonic = Math.cos(m * theta) + (ratio - 1.0) * Math.sin(m * theta);

  return radialHarmonic * angularHarmonic;
}

/**
 * Compute Chladni amplitude and force vector at (x, y)
 * Force = - grad(|N(x, y)|) = - sign(N) * grad(N)
 */
export function getChladniForce(x, y, params) {
  const { geometry, m, n, a, b, vibrationStrength } = params;
  const eps = 0.002; // Small step for finite difference derivative

  let val, valX, valY;

  if (geometry === 'circle') {
    val = evaluateCircularPlate(x, y, m, n, a / (b || 1));
    valX = evaluateCircularPlate(x + eps, y, m, n, a / (b || 1));
    valY = evaluateCircularPlate(x, y + eps, m, n, a / (b || 1));
  } else {
    val = evaluateSquarePlate(x, y, m, n, a, b);
    valX = evaluateSquarePlate(x + eps, y, m, n, a, b);
    valY = evaluateSquarePlate(x, y + eps, m, n, a, b);
  }

  // Gradient of N(x, y)
  const dNdx = (valX - val) / eps;
  const dNdy = (valY - val) / eps;

  // Force drives particles away from antinodes (|N| > 0) towards nodal lines (N = 0)
  // grad(|N|) = sign(N) * grad(N)
  const sign = val >= 0 ? 1 : -1;
  const gradAbsX = sign * dNdx;
  const gradAbsY = sign * dNdy;

  const forceX = -gradAbsX * vibrationStrength;
  const forceY = -gradAbsY * vibrationStrength;

  return {
    amplitude: val,
    fx: forceX,
    fy: forceY
  };
}
