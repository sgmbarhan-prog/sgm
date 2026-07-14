import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeSchoolCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    
    // Create Scene
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0f172a, 0.015); // Deep slate background fog matching slate-900

    // Create Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 18);
    camera.lookAt(0, 0, 0);

    // Create WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Group to hold everything for rotation / mouse parallax
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // --- 3D MODELS IN THREE.JS ---

    // 1. Modern School Building Centerpiece
    const schoolGroup = new THREE.Group();
    schoolGroup.position.set(-2, -1, 0);
    mainGroup.add(schoolGroup);

    // Main central building block
    const mainBuildingGeo = new THREE.BoxGeometry(4, 3, 3);
    const buildingMat = new THREE.MeshPhongMaterial({
      color: 0x6366f1, // Indigo-500
      shininess: 60,
      flatShading: true,
    });
    const mainBuilding = new THREE.Mesh(mainBuildingGeo, buildingMat);
    mainBuilding.position.y = 1.5;
    mainBuilding.castShadow = true;
    mainBuilding.receiveShadow = true;
    schoolGroup.add(mainBuilding);

    // Left Wing
    const wingGeo = new THREE.BoxGeometry(2, 2, 2.5);
    const wingMat = new THREE.MeshPhongMaterial({
      color: 0x3b82f6, // Blue-500
      shininess: 50,
      flatShading: true,
    });
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-3, 1, 0.2);
    leftWing.castShadow = true;
    leftWing.receiveShadow = true;
    schoolGroup.add(leftWing);

    // Right Wing
    const rightWing = leftWing.clone();
    rightWing.position.set(3, 1, 0.2);
    schoolGroup.add(rightWing);

    // Front Entrance Portico / Pillar Base
    const entranceGeo = new THREE.BoxGeometry(1.6, 1.8, 1);
    const entranceMat = new THREE.MeshPhongMaterial({
      color: 0xf1f5f9, // Slate-100
      shininess: 80,
    });
    const entrance = new THREE.Mesh(entranceGeo, entranceMat);
    entrance.position.set(0, 0.9, 1.8);
    entrance.castShadow = true;
    schoolGroup.add(entrance);

    // Clock Tower Top (Middle)
    const towerGeo = new THREE.BoxGeometry(1.2, 2.5, 1.2);
    const tower = new THREE.Mesh(towerGeo, buildingMat);
    tower.position.set(0, 4, 0);
    tower.castShadow = true;
    schoolGroup.add(tower);

    // Tower Roof (Pyramid)
    const roofGeo = new THREE.ConeGeometry(1.0, 1.2, 4);
    const roofMat = new THREE.MeshPhongMaterial({
      color: 0xec4899, // Pink-500 (gorgeous accent)
      flatShading: true,
    });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, 5.85, 0);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    schoolGroup.add(roof);

    // Miniature Clock Face on Tower
    const clockGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.1, 16);
    const clockMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const clockMesh = new THREE.Mesh(clockGeo, clockMat);
    clockMesh.position.set(0, 4.3, 0.65);
    clockMesh.rotation.x = Math.PI / 2;
    schoolGroup.add(clockMesh);

    // 2. Floating Book (Rotating to the side)
    const bookGroup = new THREE.Group();
    bookGroup.position.set(4, 2, 1);
    mainGroup.add(bookGroup);

    // Book Cover
    const coverGeo = new THREE.BoxGeometry(2.2, 0.15, 1.6);
    const coverMat = new THREE.MeshPhongMaterial({ color: 0x8b5cf6 }); // Violet-500
    const bookCover = new THREE.Mesh(coverGeo, coverMat);
    bookCover.castShadow = true;
    bookGroup.add(bookCover);

    // Book Pages
    const pagesGeo = new THREE.BoxGeometry(2.1, 0.1, 1.55);
    const pagesMat = new THREE.MeshPhongMaterial({ color: 0xf8fafc, shininess: 10 });
    const bookPages = new THREE.Mesh(pagesGeo, pagesMat);
    bookPages.position.y = 0.05;
    bookGroup.add(bookPages);

    // 3. Floating Graduation Cap (Mortarboard)
    const capGroup = new THREE.Group();
    capGroup.position.set(3.5, -1.8, 2);
    mainGroup.add(capGroup);

    // Flat Top Board
    const boardGeo = new THREE.BoxGeometry(2.0, 0.08, 2.0);
    const capMat = new THREE.MeshPhongMaterial({ color: 0x1e293b, shininess: 80 }); // Slate-800
    const capBoard = new THREE.Mesh(boardGeo, capMat);
    capBoard.rotation.y = Math.PI / 6;
    capBoard.castShadow = true;
    capGroup.add(capBoard);

    // Skull cap base
    const baseCapGeo = new THREE.CylinderGeometry(0.7, 0.8, 0.4, 24);
    const baseCap = new THREE.Mesh(baseCapGeo, capMat);
    baseCap.position.y = -0.24;
    capGroup.add(baseCap);

    // Floating Ring (SaaS Data / Connectivity Ring)
    const ringGeo = new THREE.TorusGeometry(7.2, 0.06, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8, // Sky-400
      transparent: true,
      opacity: 0.4,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.5;
    ring.rotation.y = Math.PI / 10;
    mainGroup.add(ring);

    // Inner orbiting data node (small glowing sphere)
    const nodeGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const orbitNode = new THREE.Mesh(nodeGeo, nodeMat);
    mainGroup.add(orbitNode);

    // 4. Background Starfield Particles
    const starCount = 350;
    const starGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount * 3; i += 3) {
      // Position spread
      positions[i] = (Math.random() - 0.5) * 45;
      positions[i + 1] = (Math.random() - 0.5) * 35;
      positions[i + 2] = (Math.random() - 0.5) * 20 - 5;

      // Sparkly colors (indigo, sky-blue, white, violet)
      const r = Math.random();
      if (r < 0.3) {
        colors[i] = 0.39; colors[i+1] = 0.40; colors[i+2] = 0.95; // Indigo
      } else if (r < 0.6) {
        colors[i] = 0.22; colors[i+1] = 0.74; colors[i+2] = 0.97; // Sky blue
      } else {
        colors[i] = 1.0; colors[i+1] = 1.0; colors[i+2] = 1.0; // White
      }
    }

    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // --- LIGHTS ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 25;
    scene.add(dirLight);

    // Secondary colored backlights for SaaS gradient feel
    const purpleLight = new THREE.PointLight(0xa855f7, 2, 15);
    purpleLight.position.set(-6, -2, 4);
    scene.add(purpleLight);

    const blueLight = new THREE.PointLight(0x06b6d4, 2.5, 15);
    blueLight.position.set(6, 4, -2);
    scene.add(blueLight);

    // --- PARALLAX EFFECT MOUSE MOUSE ---
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      // Normalize mouse positions to range -1 to 1
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      
      mouseX = (x / rect.width) * 2 - 1;
      mouseY = -(y / rect.height) * 2 + 1;
    };

    container.addEventListener('mousemove', handleMouseMove);

    // --- RENDER/ANIMATION LOOP ---
    const clock = new THREE.Clock();

    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Slow idle rotation of the elements
      schoolGroup.rotation.y = elapsedTime * 0.15;
      
      // Floating motions
      schoolGroup.position.y = -0.5 + Math.sin(elapsedTime * 0.8) * 0.25;
      
      bookGroup.rotation.y = elapsedTime * 0.4;
      bookGroup.rotation.x = Math.sin(elapsedTime * 0.5) * 0.2;
      bookGroup.position.y = 1.8 + Math.sin(elapsedTime * 1.2) * 0.3;

      capGroup.rotation.y = -elapsedTime * 0.3;
      capGroup.rotation.z = Math.sin(elapsedTime * 0.6) * 0.15;
      capGroup.position.y = -1.6 + Math.cos(elapsedTime * 1.0) * 0.2;

      // Orbiting ring and data node
      ring.rotation.z = elapsedTime * 0.05;
      
      const orbitAngle = elapsedTime * 0.5;
      orbitNode.position.x = Math.cos(orbitAngle) * 7.2;
      orbitNode.position.z = Math.sin(orbitAngle) * 7.2 * Math.cos(Math.PI / 2.5);
      orbitNode.position.y = Math.sin(orbitAngle) * 7.2 * Math.sin(Math.PI / 2.5);

      // Stars background slow drift
      stars.rotation.y = elapsedTime * 0.015;

      // Parallax smooth interpolation (lerp)
      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      // Tilt the entire centerpiece group based on mouse
      mainGroup.rotation.y = targetX * 0.25;
      mainGroup.rotation.x = -targetY * 0.15;

      renderer.render(scene, camera);
    };

    animate();

    // --- RESIZE OBSERVER (FLEXIBLE CONTAINER SIZING) ---
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      }
    });

    resizeObserver.observe(container);

    // --- CLEANUP ---
    return () => {
      cancelAnimationFrame(reqId);
      container.removeEventListener('mousemove', handleMouseMove);
      resizeObserver.disconnect();
      renderer.dispose();
      
      // Free memory geometries/materials
      mainBuildingGeo.dispose();
      buildingMat.dispose();
      wingGeo.dispose();
      wingMat.dispose();
      entranceGeo.dispose();
      entranceMat.dispose();
      towerGeo.dispose();
      roofGeo.dispose();
      roofMat.dispose();
      clockGeo.dispose();
      clockMat.dispose();
      coverGeo.dispose();
      coverMat.dispose();
      pagesGeo.dispose();
      pagesMat.dispose();
      boardGeo.dispose();
      capMat.dispose();
      baseCapGeo.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      starGeo.dispose();
      starMat.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full min-h-[350px] md:min-h-[500px] relative select-none"
      id="three-canvas-container"
    />
  );
}
