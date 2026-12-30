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
    uniform vec2 size, mouse;
    uniform float time, boost, gate;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
    }
    float lum(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
    void main() {
      vec2 screen = gl_FragCoord.xy / size;
      screen.y = 1. - screen.y;
      float ratio = (size.x / size.y) / (1280. / 1014.);
      vec2 scale = ratio > 1. ? vec2(1., 1. / ratio) : vec2(ratio, 1.);
      vec2 uv = (screen - .5) * scale * .96 + vec2(.5, ratio > 1. ? .56 : .5) + mouse * .012;
      if (gate > .5) uv = vec2((screen.x - .5) * scale.x + .5, screen.y * scale.y) + mouse * .006;
      vec3 base = texture2D(art, uv).rgb;
      float still = (1. - smoothstep(.18, .32, lum(base))) * step(uv.x, .36);
      float sky = smoothstep(.72, .56, uv.y) * (1. - still);
      vec2 flow = vec2(noise(uv * 6. + vec2(time * .12, 0.)), noise(uv * 6. + vec2(7., time * .1))) - .5;
      vec2 p = uv + flow * (.014 + .05 * boost) * sky;
      p.x += sin(uv.y * 14. + time * .7) * .0018 * still; // cypress sway
      vec3 col = texture2D(art, p).rgb;
      // impasto: light the paint ridges from the upper left
      float ridge = lum(col) - lum(texture2D(art, p + vec2(.0016, .002)).rgb);
      col += ridge * .45;
      float gold = smoothstep(.12, .35, min(col.r, col.g) - col.b);
      col += col * gold * (.14 + .14 * sin(time * 1.3 + noise(uv * 9.) * 12.));
      gl_FragColor = vec4(col, 1.);
    }`;

  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const [uSize, uMouse, uTime, uBoost] = ["size", "mouse", "time", "boost"].map(uniform);

  const mouse = [0, 0];
  addEventListener("pointermove", (e) => {
    if (reduced || e.pointerType !== "mouse") return;
    mouse[0] = e.clientX / innerWidth - 0.5;
    mouse[1] = e.clientY / innerHeight - 0.5;
  });
  let visible = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(canvas);

  function draw(now) {
    if (visible) {
      const ratio = Math.min(devicePixelRatio, 1.5);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform2f(uSize, width, height);
      gl.uniform2fv(uMouse, mouse);
      gl.uniform1f(uTime, reduced ? 0 : now / 1000);
      gl.uniform1f(gl.getUniformLocation(program, "gate"), document.documentElement.classList.contains("gated") ? 1 : 0);
      gl.uniform1f(uBoost, window.paintingSwirl || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (!reduced) requestAnimationFrame(draw);
  }
  const image = new Image();
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    canvas.classList.add("ready");
    requestAnimationFrame(draw);
    if (reduced) addEventListener("resize", () => requestAnimationFrame(draw));
  };
  image.src = PAINTING_DATA; // data URI, so it also works from file://
})();
