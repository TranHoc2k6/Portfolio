/* Living painting: The Starry Night drawn with WebGL. Sky flows and stars glow. */
(() => {
  const canvas = document.querySelector("#painting");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const gl = canvas.getContext("webgl");
  if (!gl) return; // CSS background painting stays visible

  const vertex = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";
  const fragment = `
    precision mediump float;
    uniform sampler2D art;
    uniform vec2 size;
    uniform float time, boost, gate, day, hover;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
    }
    // rotate the lookup around one vortex: c centre, r radius, k turn per cycle
    vec2 turn(vec2 p, vec2 c, float r, float k) {
      vec2 d = (p - c) * vec2(1.26, 1.);
      float a = k * exp(-dot(d, d) / (r * r));
      d = mat2(cos(a), sin(a), -sin(a), cos(a)) * d;
      return c + d / vec2(1.26, 1.) - p;
    }
    // ph: phase of each cycle (-.5 to .5); every vortex turns by its own amount
    vec2 vortices(vec2 p, float ph) {
      return turn(p, vec2(.47,.38), .2, 1.5 * ph) + turn(p, vec2(.63,.48), .1, -2. * ph)
           + turn(p, vec2(.93,.18), .11, .9 * ph) + turn(p, vec2(.75,.1), .08, 1.3 * ph)
           + turn(p, vec2(.52,.1), .07, -1.1 * ph) + turn(p, vec2(.27,.2), .14, 1.2 * ph)
           + vec2(.05, .016 * sin(p.x * 11.)) * ph; // drifting wind bands
    }
    // travelling translucent brush streaks along one vortex
    float streak(vec2 p, vec2 c, float r, float speed) {
      vec2 d = (p - c) * vec2(1.26, 1.);
      float q = length(d), a = atan(d.y, d.x);
      return pow(.5 + .5 * sin(a * 3. + q * 70. - time * speed + noise(p * 40.) * 2.), 4.) * exp(-q * q / (r * r));
    }
    float lum(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
    void main() {
      vec2 screen = gl_FragCoord.xy / size;
      screen.y = 1. - screen.y;
      float ratio = (size.x / size.y) / (1280. / 1014.);
      vec2 scale = ratio > 1. ? vec2(1., 1. / ratio) : vec2(ratio, 1.);
      vec2 uv = (screen - .5) * scale * .96 + vec2(.5, ratio > 1. ? .56 : .5);
      if (gate > .5) uv = vec2((screen.x - .5) * scale.x + .5, screen.y * scale.y);
      vec3 base = texture2D(art, uv).rgb;
      float still = (1. - smoothstep(.18, .32, lum(base))) * step(uv.x, .36);
      float sky = smoothstep(.72, .56, uv.y) * (1. - still);
      vec2 flow = vec2(noise(uv * 6. + vec2(time * .12, 0.)), noise(uv * 6. + vec2(7., time * .1))) - .5;
      vec2 p = uv + flow * (.014 + .05 * boost + .16 * day * (1. - day)) * sky;
      p.x += sin(uv.y * 14. + time * .7) * .0018 * still; // cypress sway
      vec3 col = texture2D(art, p).rgb;
      // two half-offset cycles cross-fade, so the flow never jumps
      float amp = sky * mix(1., .6, day);
      float a = fract(time * .11), b = fract(time * .11 + .5);
      col = mix(texture2D(art, p + vortices(uv, a - .5) * amp).rgb,
                texture2D(art, p + vortices(uv, b - .5) * amp).rgb, abs(1. - 2. * a));
      float paint = streak(uv, vec2(.47,.38), .2, 1.6) + streak(uv, vec2(.63,.48), .1, 2.2)
                  + streak(uv, vec2(.27,.2), .15, 1.1) + streak(uv, vec2(.75,.1), .09, 1.9);
      col = mix(col, vec3(.42,.66,.95), clamp(paint, 0., 1.) * amp * .24);
      // soft breathing halos around moon and stars
      vec2 stars[5];
      stars[0] = vec2(.93,.17); stars[1] = vec2(.75,.1); stars[2] = vec2(.52,.09); stars[3] = vec2(.32,.51); stars[4] = vec2(.13,.08);
      for (int i = 0; i < 5; i++) {
        vec2 h = (uv - stars[i]) * vec2(1.26, 1.);
        float pulse = .5 + .5 * sin(time * 1.4 + float(i) * 2.1);
        col += vec3(1.,.82,.38) * exp(-dot(h, h) * (i == 0 ? 250. : 1100.)) * (.1 + .14 * pulse + .08 * hover) * mix(1., .35, day);
      }
      // impasto: light the paint ridges from the upper left
      float ridge = lum(col) - lum(texture2D(art, p + vec2(.0016, .002)).rgb);
      col += ridge * .45;
      float gold = smoothstep(.12, .35, min(col.r, col.g) - col.b);
      col += col * gold * (.14 + .07 * hover + .14 * sin(time * 1.3 + noise(uv * 9.) * 12.));
      // golden day: repaint by brush luminance so every stroke survives
      float l = lum(col), ground = smoothstep(.54, .72, uv.y);
      vec3 sunny = mix(mix(vec3(.19,.40,.55), vec3(.75,.90,.94), smoothstep(.05,.65,l)),
                       mix(vec3(.24,.30,.10), vec3(.93,.77,.32), smoothstep(.04,.55,l)), ground);
      sunny = mix(sunny, vec3(1.,.82,.34) * (.75 + l * .5), gold);
      vec2 d = (uv - vec2(.93,.18)) * vec2(1.26, 1.);
      float r = length(d);
      float rays = .5 + .5 * sin(atan(d.y, d.x) * 14. + time * .18);
      sunny += vec3(1.,.78,.32) * (exp(-r * 5.) * .55 + rays * exp(-r * 2.2) * .14);
      float night = pow(1. - day, 3.);
      col += vec3(1.,.8,.35) * night * exp(-r * 9.) * (.3 + .06 * sin(time));
      col = mix(col, sunny, day);
      gl_FragColor = vec4(col, 1.);
    }`;

  function build(gl) {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return (name) => gl.getUniformLocation(program, name);
  }
  const U = build(gl);
  if (!U) return;
  const [uSize, uTime, uBoost] = ["size", "time", "boost"].map(U);

  const hero = document.querySelector("#home");
  let over = false, hover = 0, clock = 0, last = 0;
  hero.addEventListener("pointerenter", (e) => { over = e.pointerType === "mouse"; });
  hero.addEventListener("pointerleave", () => { over = false; });
  let visible = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(canvas);

  function draw(now) {
    if (visible) {
      const ratio = Math.min(devicePixelRatio, innerWidth > 700 ? 1.5 : 1.25);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform2f(uSize, width, height);
      const dt = Math.min((now - last) / 1000 || 0, 0.05);
      last = now;
      hover += ((over ? 1 : 0) - hover) * Math.min(1, dt * 2);
      if (!reduced) clock += dt * (1 + hover * 0.35);
      gl.uniform1f(uTime, clock);
      gl.uniform1f(U("hover"), hover);
      gl.uniform1f(U("gate"), document.documentElement.classList.contains("gated") ? 1 : 0);
      gl.uniform1f(U("day"), window.sky ? window.sky.day : 0);
      gl.uniform1f(uBoost, window.paintingSwirl || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (!reduced) requestAnimationFrame(draw);
  }
  function upload(gl) {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  }
  const image = new Image();
  image.onload = () => {
    upload(gl);
    canvas.classList.add("ready");
    requestAnimationFrame(draw);
    if (reduced) ["resize", "skychange", "scroll"].forEach((n) => addEventListener(n, () => requestAnimationFrame(draw)));
  };
  image.src = PAINTING_DATA; // data URI, so it also works from file://
})();
