// Three.js hero decoration — glowing wireframe + solid shapes for the dark theme.
// Skipped for reduced-motion or if Three.js fails to load.
(function () {
    const container = document.getElementById('hero3d');
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof THREE === 'undefined') return;

    let w = container.clientWidth, h = container.clientHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.z = 11;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const colors = [0x8B5CF6, 0xEC4899, 0x06B6D4];
    const geos = [
        new THREE.IcosahedronGeometry(1.3, 1),
        new THREE.TorusGeometry(1, 0.35, 12, 40),
        new THREE.OctahedronGeometry(1.1, 0),
        new THREE.TorusKnotGeometry(0.8, 0.25, 80, 12)
    ];

    const items = [];
    geos.forEach((g, i) => {
        const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length], wireframe: i % 2 === 0, transparent: true, opacity: 0.85 });
        const mesh = new THREE.Mesh(g, mat);
        mesh.position.set((i % 2 ? 1 : -1) * (1.5 + Math.random() * 1.5), (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 2);
        scene.add(mesh);
        items.push({ mesh, base: mesh.position.y, speed: 0.4 + Math.random() * 0.4, off: Math.random() * 6 });
    });

    let mx = 0, my = 0;
    window.addEventListener('mousemove', e => {
        mx = (e.clientX / window.innerWidth) * 2 - 1;
        my = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    const clock = new THREE.Clock();
    let raf;
    function animate() {
        raf = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        items.forEach(it => {
            it.mesh.rotation.x += 0.004;
            it.mesh.rotation.y += 0.006;
            it.mesh.position.y = it.base + Math.sin(t * it.speed + it.off) * 0.5;
        });
        scene.rotation.y += (mx * 0.3 - scene.rotation.y) * 0.04;
        scene.rotation.x += (my * 0.2 - scene.rotation.x) * 0.04;
        renderer.render(scene, camera);
    }
    animate();

    new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { if (!raf) animate(); }
        else if (raf) { cancelAnimationFrame(raf); raf = null; }
    }), { threshold: 0.05 }).observe(container);

    window.addEventListener('resize', () => {
        w = container.clientWidth; h = container.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    });
})();