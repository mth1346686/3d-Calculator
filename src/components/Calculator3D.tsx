import { useState, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Text,
  OrbitControls,
  RoundedBox,
  useCursor,
  ContactShadows,
  Loader,
} from "@react-three/drei";
import { Suspense } from 'react';
import * as THREE from "three";

interface ButtonProps {
  position: [number, number, number];
  label: string;
  onClick: (val: string) => void;
  color?: string;
  width?: number;
  height?: number; // this is actually depth on Z axis in standard terms, but here we use it for Z dimension
  thickness?: number;
  textColor?: string;
}

const Button3D = ({
  position,
  label,
  onClick,
  color = "#333333",
  width = 1,
  height = 1,
  thickness = 0.2,
  textColor = "white",
}: ButtonProps) => {
  const [hovered, setHover] = useState(false);
  const [active, setActive] = useState(false);
  const mesh = useRef<THREE.Group>(null!);

  useCursor(hovered);

  // Animation logic
  useFrame((_, delta) => {
    const targetY = active ? position[1] - 0.1 : position[1];
    mesh.current.position.y = THREE.MathUtils.lerp(
      mesh.current.position.y,
      targetY,
      delta * 20,
    );
  });

  return (
    <group ref={mesh} position={[position[0], position[1], position[2]]}>
      <RoundedBox
        args={[width, thickness, height]}
        radius={0.1}
        smoothness={4}
        onClick={(e) => {
          e.stopPropagation();
          onClick(label);
          setActive(true);
          setTimeout(() => setActive(false), 100);
        }}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
        onPointerDown={(e) => {
            e.stopPropagation()
            setActive(true)
        }}
        onPointerUp={(e) => {
            e.stopPropagation()
            setActive(false)
        }}
      >
        <meshStandardMaterial
          color={color}
          emissive={hovered ? color : "black"}
          emissiveIntensity={hovered ? 0.2 : 0}
          roughness={0.4}
          metalness={0.1}
        />
      </RoundedBox>
      <Text
        position={[0, thickness / 2 + 0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.35 * Math.min(width, height)}
        color={textColor}
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
};

const CalculatorBase = () => {
  return (
    <RoundedBox
      args={[4.8, 0.5, 6.5]}
      radius={0.2}
      smoothness={4}
      position={[0, -0.3, 0.5]}
    >
      <meshStandardMaterial color="#1a1a1a" roughness={0.2} metalness={0.5} />
    </RoundedBox>
  );
};

const DisplayScreen = ({ value }: { value: string }) => {
  return (
    <group position={[0, 0.1, -2]}>
      {/* Screen Background */}
      <RoundedBox args={[4.2, 0.1, 1.2]} radius={0.05} position={[0, -0.05, 0]}>
        <meshStandardMaterial color="#000000" roughness={0.1} metalness={0.8} />
      </RoundedBox>
      {/* Text */}
      <Text
        position={[1.9, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.6}
        color="#00ff00" // Old school calculator green
        anchorX="right"
        anchorY="middle"
      >
        {value}
      </Text>
    </group>
  );
};

export default function Calculator3D() {
  const [display, setDisplay] = useState("0");
  const [prev, setPrev] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const handleInput = (val: string) => {
    // Number logic
    if (/\d/.test(val) || val === ".") {
      if (waitingForOperand) {
        setDisplay(val);
        setWaitingForOperand(false);
      } else {
        if (val === "." && display.includes(".")) return;
        setDisplay(display === "0" && val !== "." ? val : display + val);
      }
    }
    // Operator logic
    else if (["+", "-", "x", "/"].includes(val)) {
      setOperator(val);
      setPrev(parseFloat(display));
      setWaitingForOperand(true);
    }
    // Equals logic
    else if (val === "=") {
      if (!operator || prev === null) return;

      const current = parseFloat(display);
      let result = 0;
      switch (operator) {
        case "+":
          result = prev + current;
          break;
        case "-":
          result = prev - current;
          break;
        case "x":
          result = prev * current;
          break;
        case "/":
          result = prev / current;
          break;
      }
      // Formatting to avoid crazy decimals
      const resultStr = String(parseFloat(result.toFixed(8)));
      setDisplay(resultStr);
      setPrev(null);
      setOperator(null);
      setWaitingForOperand(true);
    }
    // Clear logic
    else if (val === "AC") {
      setDisplay("0");
      setPrev(null);
      setOperator(null);
      setWaitingForOperand(false);
    } else if (val === "+/-") {
      setDisplay(String(parseFloat(display) * -1));
    } else if (val === "%") {
      setDisplay(String(parseFloat(display) / 100));
    }
  };

  // Layout Configuration
  const gap = 1.1;
  const startX = -1.65;
  const startZ = -0.6;

  const buttons = [
    { label: "AC", x: 0, y: 0, color: "#a5a5a5", textColor: "black" },
    { label: "+/-", x: 1, y: 0, color: "#a5a5a5", textColor: "black" },
    { label: "%", x: 2, y: 0, color: "#a5a5a5", textColor: "black" },
    { label: "/", x: 3, y: 0, color: "#ff9f0a" },

    { label: "7", x: 0, y: 1 },
    { label: "8", x: 1, y: 1 },
    { label: "9", x: 2, y: 1 },
    { label: "x", x: 3, y: 1, color: "#ff9f0a" },

    { label: "4", x: 0, y: 2 },
    { label: "5", x: 1, y: 2 },
    { label: "6", x: 2, y: 2 },
    { label: "-", x: 3, y: 2, color: "#ff9f0a" },

    { label: "1", x: 0, y: 3 },
    { label: "2", x: 1, y: 3 },
    { label: "3", x: 2, y: 3 },
    { label: "+", x: 3, y: 3, color: "#ff9f0a" },
  ];

  ;

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#111" }}>
      <Canvas shadows camera={{ position: [0, 8, 5], fov: 50 }}>
        <fog attach="fog" args={["#111", 10, 20]} />
        <ambientLight intensity={0.5} />
        <spotLight
          position={[10, 10, 10]}
          angle={0.15}
          penumbra={1}
          shadow-mapSize={2048}
          castShadow
        />
        <Suspense fallback={null}>
            <color attach="background" args={['#202020']} />
            
            <group rotation={[Math.PI / 8, 0, 0]}>
                <CalculatorBase />
                <DisplayScreen value={display} />

                {/* Standard Grid Buttons */}
                {buttons.map((btn) => (
                <Button3D
                    key={btn.label}
                    label={btn.label}
                    position={[startX + btn.x * gap, 0, startZ + btn.y * gap]}
                    color={btn.color}
                    textColor={btn.textColor}
                    onClick={handleInput}
                />
                ))}

                {/* Bottom Row */}
                <Button3D label="0" position={[startX + 0.55, 0, startZ + 4 * gap]} width={2.1} onClick={handleInput} />
                <Button3D label="." position={[startX + 2 * gap, 0, startZ + 4 * gap]} onClick={handleInput} />
                <Button3D label="=" position={[startX + 3 * gap, 0, startZ + 4 * gap]} color="#ff9f0a" onClick={handleInput} />
            </group>

            <ContactShadows position={[0, -0.4, 0.5]} opacity={0.4} scale={20} blur={2.5} far={4} />
        </Suspense>
        <OrbitControls
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.5}
          enablePan={false}
        />
      </Canvas>
      <Loader />
    </div>
  );
}
