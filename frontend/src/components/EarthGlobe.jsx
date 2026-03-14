import React, { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

const EarthGlobe = () => {
    const globeRef = useRef();
    const cloudsRef = useRef();

    // Standard Texture Loader instead of hook for better control
    const textureLoader = new THREE.TextureLoader();

    // Use smaller textures or base colors if textures fail
    const earthTexture = useMemo(() => textureLoader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg'), []);
    const cloudTexture = useMemo(() => textureLoader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_clouds_1024.png'), []);

    useFrame((state, delta) => {
        if (globeRef.current) globeRef.current.rotation.y += delta * 0.1;
        if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.12;
    });

    return (
        <group>
            {/* Essential Lighting */}
            <ambientLight intensity={0.7} />
            <directionalLight position={[10, 10, 5]} intensity={1.5} />

            {/* Stars Background */}
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

            {/* Earth Mesh */}
            <mesh ref={globeRef}>
                <sphereGeometry args={[2.5, 64, 64]} />
                <meshStandardMaterial
                    map={earthTexture}
                    metalness={0.1}
                    roughness={0.8}
                />
            </mesh>

            {/* Clouds Mesh */}
            <mesh ref={cloudsRef}>
                <sphereGeometry args={[2.52, 64, 64]} />
                <meshStandardMaterial
                    map={cloudTexture}
                    transparent={true}
                    opacity={0.3}
                />
            </mesh>

            {/* Atmosphere Glow */}
            <mesh>
                <sphereGeometry args={[2.6, 64, 64]} />
                <meshBasicMaterial
                    color="#2dd4bf"
                    transparent={true}
                    opacity={0.1}
                    side={THREE.BackSide}
                />
            </mesh>
        </group>
    );
};

export default EarthGlobe;
