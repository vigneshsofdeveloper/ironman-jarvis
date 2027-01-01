import React, { Suspense, useMemo, useState, useRef, useEffect } from "react";

import { Canvas, useFrame } from "@react-three/fiber";

import { OrbitControls, Environment, useGLTF, Html } from "@react-three/drei";

import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";

import * as THREE from "three";

import { recognizeJarvisCommand, getJarvisResponse } from "./jarvisCommands";

import "./App.css";

// ========================================
// MODEL URL - GITHUB LFS
// ========================================

const MODEL_URL =
  "https://media.githubusercontent.com/media/vigneshsofdeveloper/ironman-jarvis/main/public/models/ironman.glb";

// ========================================
// REPULSOR ENERGY EFFECT
// ========================================

function Repulsor({ position, active }) {
  const groupRef = useRef();
  const outerRingRef = useRef();
  const innerRingRef = useRef();

  useFrame((state) => {
    if (!active || !groupRef.current) return;

    const time = state.clock.elapsedTime;

    groupRef.current.scale.setScalar(1 + Math.sin(time * 5) * 0.12);

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = time * 1.5;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -time * 2;
    }
  });

  const particles = [
    [0.3, 0, 0],
    [-0.3, 0, 0],
    [0, 0.3, 0],
    [0, -0.3, 0],
    [0.22, 0.22, 0],
    [-0.22, 0.22, 0],
    [0.22, -0.22, 0],
    [-0.22, -0.22, 0],
  ];

  return (
    <group position={position} visible={active}>
      <group ref={groupRef}>
        <mesh>
          <sphereGeometry args={[0.13, 32, 32]} />
          <meshBasicMaterial
            color="#00eaff"
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <mesh ref={innerRingRef}>
          <torusGeometry args={[0.2, 0.018, 12, 48]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.9}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <mesh ref={outerRingRef}>
          <torusGeometry args={[0.32, 0.025, 12, 64]} />
          <meshBasicMaterial
            color="#00aaff"
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <mesh>
          <sphereGeometry args={[0.38, 32, 32]} />
          <meshBasicMaterial
            color="#0088ff"
            transparent
            opacity={0.12}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {particles.map((particle, index) => (
          <mesh key={index} position={particle}>
            <sphereGeometry args={[0.025, 12, 12]} />
            <meshBasicMaterial
              color="#8df5ff"
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}

        <pointLight color="#00c8ff" intensity={4} distance={2} />
      </group>
    </group>
  );
}

// ========================================
// FLIGHT THRUSTERS
// ========================================

function FlightThrusters({ active }) {
  const leftRef = useRef();
  const rightRef = useRef();

  useFrame((state) => {
    if (!active) return;

    const pulse = 0.8 + Math.sin(state.clock.elapsedTime * 12) * 0.2;

    if (leftRef.current) {
      leftRef.current.scale.y = pulse;
    }

    if (rightRef.current) {
      rightRef.current.scale.y = pulse;
    }
  });

  return (
    <group visible={active}>
      <group position={[-0.38, -2.75, 0]}>
        <mesh ref={leftRef} position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.04, 0.16, 0.8, 24]} />
          <meshBasicMaterial
            color="#00cfff"
            transparent
            opacity={0.75}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <pointLight color="#00cfff" intensity={active ? 5 : 0} distance={2} />
      </group>

      <group position={[0.38, -2.75, 0]}>
        <mesh ref={rightRef} position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.04, 0.16, 0.8, 24]} />
          <meshBasicMaterial
            color="#00cfff"
            transparent
            opacity={0.75}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <pointLight color="#00cfff" intensity={active ? 5 : 0} distance={2} />
      </group>
    </group>
  );
}

// ========================================
// ARMOR MODE EFFECT
// ========================================

function ArmorModeEffect({ active }) {
  const reactorRef = useRef();
  const outerRingRef = useRef();
  const auraRef = useRef();

  useFrame((state) => {
    const time = state.clock.elapsedTime;

    if (reactorRef.current) {
      reactorRef.current.scale.setScalar(
        active ? 1 + Math.sin(time * 5) * 0.13 : 1,
      );
    }

    if (outerRingRef.current && active) {
      outerRingRef.current.rotation.z = time * 0.8;
    }

    if (auraRef.current) {
      auraRef.current.material.opacity =
        active ? 0.08 + (Math.sin(time * 3) + 1) * 0.035 : 0;
    }
  });

  return (
    <group visible={active}>
      <group position={[0, 0.72, 0.68]}>
        <mesh ref={reactorRef}>
          <sphereGeometry args={[0.16, 32, 32]} />
          <meshBasicMaterial
            color="#8ffaff"
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <mesh ref={outerRingRef}>
          <torusGeometry args={[0.25, 0.018, 12, 48]} />
          <meshBasicMaterial
            color="#00dfff"
            transparent
            opacity={0.9}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <pointLight color="#00dfff" intensity={active ? 5 : 0} distance={2.5} />
      </group>

      <mesh ref={auraRef} position={[0, 0.15, -0.08]}>
        <sphereGeometry args={[2.05, 32, 32]} />
        <meshBasicMaterial
          color="#00bfff"
          transparent
          opacity={0.1}
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

// ========================================
// IRON MAN MODEL
// ========================================

function IronMan({ isPoweredOn, isRepulsorOn, isFlying, isArmorModeOn }) {
  const { scene } = useGLTF(MODEL_URL);

  const flightGroup = useRef();

  const model = useMemo(() => {
    const clonedScene = clone(scene);

    clonedScene.updateMatrixWorld(true);

    const originalBox = new THREE.Box3().setFromObject(clonedScene, true);

    const originalSize = new THREE.Vector3();

    originalBox.getSize(originalSize);

    console.log("Original dimensions:", originalSize.toArray());

    const targetHeight = 5.5;

    if (originalSize.y <= 0) {
      console.error("Invalid model dimensions");
      return clonedScene;
    }

    const scale = targetHeight / originalSize.y;

    clonedScene.scale.setScalar(scale);

    clonedScene.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(clonedScene, true);

    const center = new THREE.Vector3();

    scaledBox.getCenter(center);

    clonedScene.position.sub(center);

    clonedScene.updateMatrixWorld(true);

    const meshData = [];

    clonedScene.traverse((child) => {
      if (!child.isMesh) return;

      child.frustumCulled = false;

      const materials =
        Array.isArray(child.material) ? child.material : [child.material];

      materials.forEach((material) => {
        if (material) {
          material.side = THREE.DoubleSide;
          material.needsUpdate = true;
        }
      });

      const meshBox = new THREE.Box3().setFromObject(child, true);

      const meshSize = new THREE.Vector3();

      meshBox.getSize(meshSize);

      meshData.push({
        name: child.name || "Unnamed",
        visible: child.visible,
        width: meshSize.x.toFixed(3),
        height: meshSize.y.toFixed(3),
        depth: meshSize.z.toFixed(3),
      });
    });

    const finalBox = new THREE.Box3().setFromObject(clonedScene, true);

    const finalSize = new THREE.Vector3();

    finalBox.getSize(finalSize);

    console.log("Applied scale:", scale);
    console.log("Final dimensions:", finalSize.toArray());
    console.table(meshData);

    return clonedScene;
  }, [scene]);

  useFrame((_, delta) => {
    if (!flightGroup.current) return;

    flightGroup.current.position.y = THREE.MathUtils.damp(
      flightGroup.current.position.y,
      isFlying ? 1.5 : 0,
      2.5,
      delta,
    );

    flightGroup.current.rotation.x = THREE.MathUtils.damp(
      flightGroup.current.rotation.x,
      isFlying ? -0.035 : 0,
      2,
      delta,
    );
  });

  return (
    <group ref={flightGroup}>
      <primitive object={model} visible={isPoweredOn} />

      <Repulsor
        position={[-1.28, -0.2, 0.65]}
        active={isPoweredOn && isRepulsorOn}
      />

      <Repulsor
        position={[1.28, -0.2, 0.65]}
        active={isPoweredOn && isRepulsorOn}
      />

      <FlightThrusters active={isPoweredOn && isFlying} />

      <ArmorModeEffect active={isPoweredOn && isArmorModeOn} />
    </group>
  );
}

// ========================================
// LOADING SCREEN
// ========================================

function LoadingScreen() {
  return (
    <Html center>
      <div className="loading-screen">INITIALIZING JARVIS...</div>
    </Html>
  );
}

// ========================================
// JARVIS HUD
// ========================================

function JarvisHUD({ isArmorModeOn }) {
  return (
    <div className="hud-overlay">
      <div className="scan-line"></div>

      <div className="hud-corner top-left"></div>
      <div className="hud-corner top-right"></div>
      <div className="hud-corner bottom-left"></div>
      <div className="hud-corner bottom-right"></div>

      <div className="hud-top-info">
        <span>
          J.A.R.V.I.S. / {isArmorModeOn ? "ARMOR MODE" : "VISUAL SCAN"}
        </span>

        <span>TRACKING ACTIVE</span>
      </div>

      <div className="hud-target">
        <div className="target-circle">
          <div className="target-cross horizontal"></div>
          <div className="target-cross vertical"></div>
        </div>

        <span>{isArmorModeOn ? "ARMOR BOOST ACTIVE" : "ARMOR DETECTED"}</span>
      </div>

      <div className="diagnostic-panel">
        <div className="diagnostic-header">
          <span>ARMOR DIAGNOSTICS</span>
          <span className="diagnostic-dot"></span>
        </div>

        <div className="diagnostic-row">
          <span>POWER CORE</span>
          <strong>ONLINE</strong>
        </div>

        <div className="diagnostic-row">
          <span>ARMOR SYSTEM</span>
          <strong>{isArmorModeOn ? "BOOSTED" : "ACTIVE"}</strong>
        </div>

        <div className="diagnostic-row">
          <span>REPULSORS</span>
          <strong>READY</strong>
        </div>

        <div className="diagnostic-row">
          <span>VISUAL TRACKING</span>
          <strong>LOCKED</strong>
        </div>

        <div className="diagnostic-progress">
          <div className="diagnostic-progress-header">
            <span>SCANNING ARMOR</span>
            <span>100%</span>
          </div>

          <div className="progress-track">
            <div className="progress-fill"></div>
          </div>
        </div>

        <div className="diagnostic-footer">JARVIS ANALYSIS COMPLETE</div>
      </div>
    </div>
  );
}

// ========================================
// MAIN APPLICATION
// ========================================

function App() {
  const [isPoweredOn, setIsPoweredOn] = useState(true);
  const [isRepulsorOn, setIsRepulsorOn] = useState(false);
  const [isScanModeOn, setIsScanModeOn] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const [isArmorModeOn, setIsArmorModeOn] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);

  // VOICE ASSISTANT STATE

  const [isListening, setIsListening] = useState(false);

  const [jarvisMessage, setJarvisMessage] = useState(
    "Hello! I am JARVIS. How can I assist you?",
  );

  const [voiceText, setVoiceText] = useState("");

  const controlsRef = useRef();
  const recognitionRef = useRef(null);

  // ========================================
  // JARVIS TEXT TO SPEECH
  // ========================================

  const speak = (message) => {
    setJarvisMessage(message);

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();

      const speech = new SpeechSynthesisUtterance(message);

      speech.rate = 1;
      speech.pitch = 0.85;
      speech.volume = 1;

      window.speechSynthesis.speak(speech);
    }
  };

  // ========================================
  // POWER CONTROL
  // ========================================

  const handlePowerToggle = () => {
    if (isPoweredOn) {
      setIsRepulsorOn(false);
      setIsScanModeOn(false);
      setIsFlying(false);
      setIsArmorModeOn(false);
      setAutoRotate(false);

      setIsPoweredOn(false);
    } else {
      setIsPoweredOn(true);
    }
  };

  // ========================================
  // REPULSOR CONTROL
  // ========================================

  const handleRepulsorToggle = () => {
    if (isPoweredOn) {
      setIsRepulsorOn((previous) => !previous);
    }
  };

  // ========================================
  // SCAN CONTROL
  // ========================================

  const handleScanToggle = () => {
    if (isPoweredOn) {
      setIsScanModeOn((previous) => !previous);
    }
  };

  // ========================================
  // FLIGHT CONTROL
  // ========================================

  const handleFlightToggle = () => {
    if (isPoweredOn) {
      setIsFlying((previous) => !previous);
    }
  };

  // ========================================
  // ARMOR CONTROL
  // ========================================

  const handleArmorToggle = () => {
    if (isPoweredOn) {
      setIsArmorModeOn((previous) => !previous);
    }
  };

  // ========================================
  // CAMERA ZOOM
  // ========================================

  const handleZoom = (direction) => {
    const controls = controlsRef.current;

    if (!controls) return;

    const camera = controls.object;
    const target = controls.target;

    const factor = direction === "in" ? 0.8 : 1.25;

    camera.position.sub(target).multiplyScalar(factor).add(target);

    controls.update();
  };

  // ========================================
  // RESET CAMERA
  // ========================================

  const handleResetView = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }

    setAutoRotate(false);
  };

  // ========================================
  // JARVIS VOICE COMMAND PROCESSOR
  // ========================================

  const processCommand = (command) => {
    const text = command.toLowerCase().trim();

    console.log("JARVIS received:", text);

    // GREETING

    if (
      text.includes("hello") ||
      text.includes("hi jarvis") ||
      text.includes("hey jarvis")
    ) {
      speak("Hello sir. JARVIS is online. How may I assist you?");
      return;
    }

    // RECOGNIZE COMMAND

    const action = recognizeJarvisCommand(text);

    console.log("Recognized action:", action);

    // POWER ON

    if (action === "POWER_ON") {
      setIsPoweredOn(true);
      speak(getJarvisResponse(action));
      return;
    }

    // POWER OFF

    if (action === "POWER_OFF") {
      setIsPoweredOn(false);
      setIsRepulsorOn(false);
      setIsScanModeOn(false);
      setIsFlying(false);
      setIsArmorModeOn(false);
      setAutoRotate(false);

      speak(getJarvisResponse(action));
      return;
    }

    // SYSTEM STATUS

    if (action === "SYSTEM_STATUS") {
      speak(
        `System status report. ` +
          `Power is ${isPoweredOn ? "online" : "offline"}. ` +
          `Repulsors are ${isRepulsorOn ? "active" : "inactive"}. ` +
          `Scan mode is ${isScanModeOn ? "active" : "inactive"}. ` +
          `Flight mode is ${isFlying ? "active" : "inactive"}. ` +
          `Armor mode is ${isArmorModeOn ? "active" : "inactive"}. ` +
          `Auto rotation is ${autoRotate ? "active" : "inactive"}.`,
      );
      return;
    }

    // CHECK POWER BEFORE OTHER COMMANDS

    if (!isPoweredOn) {
      speak("Power systems are offline. Please activate the system first.");
      return;
    }

    // EXECUTE COMMAND

    switch (action) {
      case "REPULSOR_ON":
        setIsRepulsorOn(true);
        break;

      case "REPULSOR_OFF":
        setIsRepulsorOn(false);
        break;

      case "SCAN_ON":
        setIsScanModeOn(true);
        break;

      case "SCAN_OFF":
        setIsScanModeOn(false);
        break;

      case "FLIGHT_ON":
        setIsFlying(true);
        break;

      case "FLIGHT_OFF":
        setIsFlying(false);
        break;

      case "ARMOR_ON":
        setIsArmorModeOn(true);
        break;

      case "ARMOR_OFF":
        setIsArmorModeOn(false);
        break;

      case "ROTATE_ON":
        setAutoRotate(true);
        break;

      case "ROTATE_OFF":
        setAutoRotate(false);
        break;

      case "ZOOM_IN":
        handleZoom("in");
        break;

      case "ZOOM_OUT":
        handleZoom("out");
        break;

      case "RESET_CAMERA":
        handleResetView();
        break;

      default:
        speak(getJarvisResponse("UNKNOWN"));
        return;
    }

    speak(getJarvisResponse(action));
  };

  // ========================================
  // START VOICE RECOGNITION
  // ========================================

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      speak(
        "Voice recognition is not supported in this browser. Please use Google Chrome.",
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setJarvisMessage("Listening... Speak your command.");
    };

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript;

      setVoiceText(command);

      processCommand(command);
    };

    recognition.onerror = (event) => {
      console.error("Voice recognition error:", event.error);

      setIsListening(false);

      if (event.error === "not-allowed") {
        speak("Microphone permission was denied.");
      } else {
        setJarvisMessage("Voice recognition error. Please try again.");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (error) {
      console.error("Could not start recognition:", error);

      setIsListening(false);

      setJarvisMessage("Unable to start microphone. Please try again.");
    }
  };

  // ========================================
  // CLEANUP
  // ========================================

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div className="app">
      {/* HEADER */}

      <header className="heading">
        <h1>IRON MAN</h1>
        <p>JARVIS INTERACTIVE SYSTEM</p>
      </header>

      {/* POWER BUTTON */}

      <button
        className={`power-button ${isPoweredOn ? "power-on" : "power-off"}`}
        onClick={handlePowerToggle}
      >
        <span className="power-indicator"></span>
        {isPoweredOn ? "POWER OFF" : "POWER ON"}
      </button>

      {/* REPULSOR BUTTON */}

      <button
        className={`repulsor-button ${isRepulsorOn ? "repulsor-active" : ""}`}
        onClick={handleRepulsorToggle}
        disabled={!isPoweredOn}
      >
        <span className="repulsor-indicator"></span>
        {isRepulsorOn ? "REPULSOR OFF" : "REPULSOR ON"}
      </button>

      {/* SCAN BUTTON */}

      <button
        className={`scan-button ${isScanModeOn ? "scan-active" : ""}`}
        onClick={handleScanToggle}
        disabled={!isPoweredOn}
      >
        <span className="scan-indicator"></span>
        {isScanModeOn ? "STOP SCAN" : "SCAN MODE"}
      </button>

      {/* FLIGHT BUTTON */}

      <button
        className={`flight-button ${isFlying ? "flight-active" : ""}`}
        onClick={handleFlightToggle}
        disabled={!isPoweredOn}
      >
        <span className="flight-indicator"></span>
        {isFlying ? "LAND" : "TAKE OFF"}
      </button>

      {/* ARMOR BUTTON */}

      <button
        className={`armor-button ${isArmorModeOn ? "armor-active" : ""}`}
        onClick={handleArmorToggle}
        disabled={!isPoweredOn}
      >
        <span className="armor-indicator"></span>
        {isArmorModeOn ? "ARMOR BOOST OFF" : "ARMOR MODE"}
      </button>

      {/* CAMERA CONTROLS */}

      <div className="camera-controls">
        <button
          className="camera-control-button"
          onClick={() => handleZoom("in")}
          aria-label="Zoom in"
          title="Zoom in"
        >
          +
        </button>

        <button
          className="camera-control-button"
          onClick={() => handleZoom("out")}
          aria-label="Zoom out"
          title="Zoom out"
        >
          −
        </button>

        <button
          className={`camera-control-button auto-rotate-button ${
            autoRotate ? "camera-control-active" : ""
          }`}
          onClick={() => setAutoRotate((value) => !value)}
          title="Toggle auto rotation"
        >
          360°
        </button>

        <button
          className="camera-control-button reset-camera-button"
          onClick={handleResetView}
          title="Reset camera"
        >
          RESET
        </button>
      </div>

      {/* JARVIS VOICE ASSISTANT */}

      <div className="jarvis-panel">
        <div className="jarvis-panel-header">
          <span className="jarvis-status-dot"></span>
          J.A.R.V.I.S.
        </div>

        <div className="jarvis-message">{jarvisMessage}</div>

        {voiceText && (
          <div className="jarvis-transcript">
            <span>LAST COMMAND</span>
            <p>{voiceText}</p>
          </div>
        )}

        <button
          className={`jarvis-mic-button ${isListening ? "listening" : ""}`}
          onClick={startListening}
          aria-label={isListening ? "Stop listening" : "Talk to Jarvis"}
        >
          <span className="mic-icon">{isListening ? "■" : "🎙"}</span>

          {isListening ? "STOP LISTENING" : "TALK TO JARVIS"}
        </button>

        <div className="jarvis-hint">CLICK AND SPEAK YOUR COMMAND</div>
      </div>

      {/* 3D CANVAS */}

      <Canvas
        camera={{
          position: [0, 0, 10],
          fov: 35,
          near: 0.01,
          far: 1000,
        }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: false,
        }}
      >
        <color attach="background" args={["#080b16"]} />

        <ambientLight intensity={1.8} />

        <directionalLight position={[5, 8, 5]} intensity={3} />

        <directionalLight position={[-5, 3, -5]} intensity={2} />

        <pointLight position={[-4, 3, -3]} color="#00aaff" intensity={30} />

        <pointLight position={[4, 3, 3]} color="#ff3300" intensity={25} />

        <pointLight position={[0, 5, 2]} color="#ffffff" intensity={10} />

        <Suspense fallback={<LoadingScreen />}>
          <IronMan
            isPoweredOn={isPoweredOn}
            isRepulsorOn={isRepulsorOn}
            isFlying={isFlying}
            isArmorModeOn={isArmorModeOn}
          />

          <Environment preset="city" />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          target={[0, 0, 0]}
          enableZoom
          enableRotate
          enablePan={false}
          minDistance={0.5}
          maxDistance={30}
          zoomSpeed={1}
          autoRotate={autoRotate}
          autoRotateSpeed={1.5}
        />
      </Canvas>

      {/* JARVIS HUD */}

      {isPoweredOn && isScanModeOn && (
        <JarvisHUD isArmorModeOn={isArmorModeOn} />
      )}

      {/* FOOTER */}

      <footer className="footer">
        <span className={isPoweredOn ? "system-online" : "system-offline"}>
          ● SYSTEM {isPoweredOn ? "ONLINE" : "OFFLINE"}
        </span>

        <span>{isArmorModeOn ? "ARMOR BOOST ACTIVE" : "3D MODEL VIEWER"}</span>
      </footer>
    </div>
  );
}

// ========================================
// PRELOAD MODEL - GITHUB LFS
// ========================================

useGLTF.preload(MODEL_URL);

export default App;
