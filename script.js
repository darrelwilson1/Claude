/* ============================================
   NOIR Studio — Interactive JavaScript
   WebGL · Parallax · Scroll · Cursor · Loader
   ============================================ */

(function () {
  'use strict';

  // ─── Loader ──────────────────────────────────────────
  const loader = document.getElementById('loader');
  const loaderProgress = document.getElementById('loaderProgress');
  let loadPercent = 0;

  function animateLoader() {
    const interval = setInterval(() => {
      loadPercent += Math.random() * 15 + 5;
      if (loadPercent >= 100) {
        loadPercent = 100;
        loaderProgress.style.width = '100%';
        clearInterval(interval);
        setTimeout(() => {
          loader.classList.add('hidden');
          document.getElementById('nav').classList.add('visible');
          initAfterLoad();
        }, 600);
      } else {
        loaderProgress.style.width = loadPercent + '%';
      }
    }, 200);
  }

  animateLoader();

  // ─── Custom Cursor ───────────────────────────────────
  const cursor = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');
  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  let dotX = 0, dotY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function updateCursor() {
    // Smooth follow for outer cursor
    cursorX += (mouseX - cursorX) * 0.12;
    cursorY += (mouseY - cursorY) * 0.12;
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';

    // Faster follow for dot
    dotX += (mouseX - dotX) * 0.25;
    dotY += (mouseY - dotY) * 0.25;
    cursorDot.style.left = dotX + 'px';
    cursorDot.style.top = dotY + 'px';

    requestAnimationFrame(updateCursor);
  }
  updateCursor();

  // Hover targets
  document.querySelectorAll('.hover-target').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
  });

  // ─── Mobile Menu ─────────────────────────────────────
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
  });

  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // ─── Smooth Scroll (anchor links) ───────────────────
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ─── Initialization after loader ────────────────────
  function initAfterLoad() {
    initScrollReveal();
    initParallax();
    initCountUp();
  }

  // ─── Scroll Reveal ──────────────────────────────────
  function initScrollReveal() {
    const reveals = document.querySelectorAll('[data-scroll-reveal]');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  // ─── Parallax on Scroll ─────────────────────────────
  function initParallax() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');

    function updateParallax() {
      const scrollY = window.scrollY;

      parallaxElements.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax);
        const rect = el.getBoundingClientRect();
        const centerY = rect.top + rect.height / 2;
        const viewCenter = window.innerHeight / 2;
        const offset = (centerY - viewCenter) * speed;
        el.style.transform = `translateY(${offset}px)`;
      });

      requestAnimationFrame(updateParallax);
    }

    updateParallax();
  }

  // ─── Count-Up Animation ─────────────────────────────
  function initCountUp() {
    const counters = document.querySelectorAll('[data-count]');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const target = parseInt(el.dataset.count, 10);
            animateCount(el, target);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => observer.observe(el));
  }

  function animateCount(el, target) {
    const duration = 2000;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out quart
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = Math.floor(target * eased);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }

    requestAnimationFrame(step);
  }

  // ─── WebGL Background ───────────────────────────────
  function initWebGL() {
    const canvas = document.getElementById('webgl-canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

    if (!gl) return;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    resize();
    window.addEventListener('resize', resize);

    // Vertex shader
    const vertSrc = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    // Fragment shader — flowing gradient noise
    const fragSrc = `
      precision mediump float;
      uniform float u_time;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;

      // Simplex-like noise
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec2 mod289v2(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

      float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                           -0.577350269189626, 0.024390243902439);
        vec2 i = floor(v + dot(v, C.yy));
        vec2 x0 = v - i + dot(i, C.xx);
        vec2 i1;
        i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod289v2(i);
        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                + i.x + vec3(0.0, i1.x, 1.0));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
                dot(x12.zw,x12.zw)), 0.0);
        m = m * m;
        m = m * m;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
        vec3 g;
        g.x = a0.x * x0.x + h.x * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        vec2 mouse = u_mouse / u_resolution;

        float t = u_time * 0.15;

        // Layered noise
        float n1 = snoise(uv * 2.0 + vec2(t, t * 0.7));
        float n2 = snoise(uv * 4.0 - vec2(t * 0.5, t * 0.3)) * 0.5;
        float n3 = snoise(uv * 8.0 + vec2(t * 0.3, -t * 0.5)) * 0.25;
        float noise = n1 + n2 + n3;

        // Mouse influence
        float mouseDist = distance(uv, mouse);
        float mouseInfluence = smoothstep(0.5, 0.0, mouseDist) * 0.15;

        // Color palette — dark with golden/amber accent
        vec3 col1 = vec3(0.04, 0.04, 0.05);   // near black
        vec3 col2 = vec3(0.08, 0.06, 0.04);   // dark warm
        vec3 col3 = vec3(0.12, 0.09, 0.05);   // warm brown

        vec3 color = mix(col1, col2, smoothstep(-0.3, 0.3, noise));
        color = mix(color, col3, smoothstep(0.2, 0.8, noise) * 0.5);

        // Add accent glow near mouse
        vec3 accent = vec3(0.78, 0.64, 0.37);
        color += accent * mouseInfluence * (0.5 + noise * 0.3);

        // Subtle vignette
        float vignette = 1.0 - smoothstep(0.3, 1.2, length(uv - 0.5) * 1.2);
        color *= vignette;

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    function createShader(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertShader = createShader(gl.VERTEX_SHADER, vertSrc);
    const fragShader = createShader(gl.FRAGMENT_SHADER, fragSrc);

    if (!vertShader || !fragShader) return;

    const program = gl.createProgram();
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    // Fullscreen quad
    const positions = new Float32Array([
      -1, -1,  1, -1,  -1, 1,
      -1,  1,  1, -1,   1, 1,
    ]);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, 'u_time');
    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');

    let glMouseX = canvas.width * 0.5;
    let glMouseY = canvas.height * 0.5;

    document.addEventListener('mousemove', (e) => {
      glMouseX = e.clientX;
      glMouseY = canvas.height - e.clientY; // Flip Y for GL
    });

    function render(time) {
      time *= 0.001; // to seconds

      gl.uniform1f(uTime, time);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uMouse, glMouseX, glMouseY);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  initWebGL();

  // ─── Nav scroll styling ─────────────────────────────
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('nav');
    const scrollY = window.scrollY;

    if (scrollY > 100) {
      nav.style.padding = '1rem 3rem';
    } else {
      nav.style.padding = '1.5rem 3rem';
    }

    lastScroll = scrollY;
  });
})();
