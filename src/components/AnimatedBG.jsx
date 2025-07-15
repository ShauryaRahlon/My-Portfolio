import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function AnimatedBG() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0); // transparent
    mount.appendChild(renderer.domElement);

    // Animated grid parameters
    const gridSize = 30;
    const gridDivisions = 30;
    const gridColor = 0xffffff; // Soft white
    const gridMaterial = new THREE.LineBasicMaterial({ color: gridColor, opacity: 0.13, transparent: true });

    // Create grid geometry
    const gridHelper = new THREE.Group();
    const lines = [];
    for (let i = -gridDivisions / 2; i <= gridDivisions / 2; i++) {
      // Horizontal lines
      const geometryH = new THREE.BufferGeometry();
      const pointsH = [
        new THREE.Vector3(-gridSize / 2, 0, i * (gridSize / gridDivisions)),
        new THREE.Vector3(gridSize / 2, 0, i * (gridSize / gridDivisions)),
      ];
      geometryH.setFromPoints(pointsH);
      const lineH = new THREE.Line(geometryH, gridMaterial.clone());
      gridHelper.add(lineH);
      lines.push(lineH);
      // Vertical lines
      const geometryV = new THREE.BufferGeometry();
      const pointsV = [
        new THREE.Vector3(i * (gridSize / gridDivisions), 0, -gridSize / 2),
        new THREE.Vector3(i * (gridSize / gridDivisions), 0, gridSize / 2),
      ];
      geometryV.setFromPoints(pointsV);
      const lineV = new THREE.Line(geometryV, gridMaterial.clone());
      gridHelper.add(lineV);
      lines.push(lineV);
    }
    scene.add(gridHelper);

    // Lighting (subtle, for grid visibility)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.08);
    scene.add(ambientLight);

    camera.position.set(0, 7, 15);
    camera.lookAt(0, 0, 0);

    let frameId;
    const animate = () => {
      // Animate grid with a wave effect
      let time = Date.now() * 0.001;
      gridHelper.children.forEach((line, idx) => {
        const positions = line.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
          let x = positions.getX(i);
          let z = positions.getZ(i);
          // Wave effect
          let y = Math.sin(x * 0.7 + time + idx) * 0.3 + Math.cos(z * 0.7 + time + idx) * 0.3;
          positions.setY(i, y);
        }
        positions.needsUpdate = true;
      });
      gridHelper.rotation.y = Math.sin(Date.now() * 0.0002) * 0.2;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    />
  );
} 