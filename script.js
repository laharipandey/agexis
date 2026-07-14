window.addEventListener('DOMContentLoaded', () => {
    // NEW: Initialize the floating cyber particles!
    initGlobalBackground();

    setTimeout(() => {
        document.getElementById('bootscreen').style.opacity = '0';
        document.getElementById('bootscreen').style.pointerEvents = 'none';
        document.getElementById('home-page').classList.add('active-view');
    }, 2200);
});

// ==========================================
// NEW: GLOBAL BACKGROUND PARTICLE NETWORK
// ==========================================
function initGlobalBackground() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    const bgScene = new THREE.Scene();
    bgScene.background = new THREE.Color('#060913'); // Matches var(--bg-deep)
    bgScene.fog = new THREE.FogExp2('#060913', 0.025);

    const bgCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 1000);
    bgCamera.position.set(0, 15, 40);
    bgCamera.lookAt(0, 0, 0);

    const bgRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
    bgRenderer.setSize(window.innerWidth, window.innerHeight);
    bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const gridX = 70;
    const gridZ = 70;
    const spacing = 1.8;
    const particleCount = gridX * gridZ;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorBlue = new THREE.Color('#0ea5e9'); // Neon blue
    const colorPink = new THREE.Color('#a855f7'); // Neon purple / pinkish

    let i = 0;
    for (let x = 0; x < gridX; x++) {
        for (let z = 0; z < gridZ; z++) {
            const posX = (x - gridX / 2) * spacing;
            const posZ = (z - gridZ / 2) * spacing;

            positions[i * 3] = posX;
            positions[i * 3 + 1] = 0; 
            positions[i * 3 + 2] = posZ;

            const mixRatio = Math.random();
            const mixedColor = colorBlue.clone().lerp(colorPink, mixRatio);
            colors[i * 3] = mixedColor.r;
            colors[i * 3 + 1] = mixedColor.g;
            colors[i * 3 + 2] = mixedColor.b;

            i++;
        }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Create a glowing dot texture
    const canvasCircle = document.createElement('canvas');
    canvasCircle.width = 32;
    canvasCircle.height = 32;
    const ctx = canvasCircle.getContext('2d');
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.8)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    const texture = new THREE.CanvasTexture(canvasCircle);

    const material = new THREE.PointsMaterial({
        size: 1.2,
        vertexColors: true,
        map: texture,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(geometry, material);
    bgScene.add(particles);

    let time = 0;

    function animateBg() {
        requestAnimationFrame(animateBg);
        time += 0.015;

        const posAttribute = particles.geometry.attributes.position;
        const posArray = posAttribute.array;

        let index = 0;
        for (let x = 0; x < gridX; x++) {
            for (let z = 0; z < gridZ; z++) {
                const posX = (x - gridX / 2) * spacing;
                const posZ = (z - gridZ / 2) * spacing;
                
                // Combining Sine waves to create the exact flowing network grid look from the image
                const y = Math.sin(posX * 0.1 + time) * 2.5 + 
                          Math.cos(posZ * 0.1 + time * 0.8) * 2.5 + 
                          Math.sin((posX + posZ) * 0.05 - time) * 1.5;
                
                posArray[index * 3 + 1] = y;
                index++;
            }
        }
        
        posAttribute.needsUpdate = true;
        particles.rotation.y = Math.sin(time * 0.1) * 0.15; // Slow ambient pan

        bgRenderer.render(bgScene, bgCamera);
    }

    animateBg();

    window.addEventListener('resize', () => {
        bgCamera.aspect = window.innerWidth / window.innerHeight;
        bgCamera.updateProjectionMatrix();
        bgRenderer.setSize(window.innerWidth, window.innerHeight);
    });
}

function routeToView(targetViewId) {
    document.getElementById('home-page').classList.remove('active-view');
    document.getElementById('learning-page').classList.remove('active-view');
    const quizPage = document.getElementById('quiz-page');
    if(quizPage) quizPage.classList.remove('active-view');

    document.getElementById(targetViewId).classList.add('active-view');

    if(targetViewId === 'learning-page') {
        document.getElementById('aiSpeechLog').innerHTML = `[ROUTING STATUS // COMPLETED]<br><br><span style="color:var(--neon-blue);">"Let's learn!"</span> Node ready. Select target module operations framework.`;
        speakAIVoiceEngine("Let's learn!");
    } else if(targetViewId === 'quiz-page') {
        startQuiz();
    }
}

// ==========================================
// MODULE 01: DPI FIREWALL SIMULATION LOGIC
// ==========================================
let animationFrameId = null;
let scene, camera, renderer, leftHalf, rightHalf, core, glassMat, edgeMat, glowingActiveDisplayMesh;
let introPackets = [], introMode = true;
let packetId = 101, state = 0, progress = 0, packetType = "safe", processedCount = 0;
const MAX_PACKETS = 2; // Updated from 4 to 2
const start = new THREE.Vector3(-6.5, 0, 3.2);
const inspect = new THREE.Vector3(1.2, 0, -2.5);
const end = new THREE.Vector3(8.5, 0, -7.5);

const wideCam = new THREE.Vector3(-7.5, 6, 12);
const wideCamLookAt = new THREE.Vector3(0.5, 0.2, -1.5);
const inspectCam = new THREE.Vector3(-0.5, 1.5, 2.0);

let currentLiveCamPos = new THREE.Vector3().copy(wideCam);
let currentLiveCamLookTarget = new THREE.Vector3().copy(wideCamLookAt);

function launch3DModuleWorkspace() {
    document.getElementById('learning-page').classList.remove('active-view');
    const simLayer = document.getElementById('simulator-view-layer');
    simLayer.style.display = 'block';
    setTimeout(() => simLayer.classList.add('active-view'), 50);

    document.getElementById("voiceGate").style.display = "flex";
    document.getElementById("replayContainer").style.display = "none";
    document.getElementById("terminal").innerHTML = `<span style="color:#f59e0b;">[AWAITING TRIGGER]</span><br>Core visualization models compiled. Launch simulated flow stream when ready.`;

    initSimulation3DEngine();
}

function close3DWorkspaceReturnHome() {
    if('speechSynthesis' in window) window.speechSynthesis.cancel();
    
    if(animationFrameId) cancelAnimationFrame(animationFrameId);
    const simLayer = document.getElementById('simulator-view-layer');
    simLayer.classList.remove('active-view');
    setTimeout(() => simLayer.style.display = 'none', 500);
    document.getElementById('home-page').classList.add('active-view');
}

function initSimulation3DEngine() {
    const canvas = document.getElementById("three-canvas");
    const canvasContainer = document.getElementById("canvasContainer");
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);
    scene.fog = new THREE.FogExp2(0x090d16, 0.035);
    camera = new THREE.PerspectiveCamera(45, canvasContainer.clientWidth/canvasContainer.clientHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(-6, 12, 6);
    scene.add(dir);
    const grid = new THREE.GridHelper(40, 40, 0x1e293b, 0x0f172a);
    grid.position.y = -1.5; 
    scene.add(grid);
    camera.position.copy(wideCam);
    camera.lookAt(wideCamLookAt);
    
    const silverLaptopModelGroup = new THREE.Group();
    silverLaptopModelGroup.position.set(-7.5, -0.5, 4.5); 
    silverLaptopModelGroup.rotation.y = Math.PI / 4.2;
    scene.add(silverLaptopModelGroup);
    silverLaptopModelGroup.add(new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.1, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 })
    ));
    const laptopScreenBackShell = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.9, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.22, metalness: 0.9 })
    );
    laptopScreenBackShell.position.set(0, 0.95, -1.05);
    laptopScreenBackShell.rotation.x = -0.12;
    silverLaptopModelGroup.add(laptopScreenBackShell);
    glowingActiveDisplayMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(3.0, 1.7),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0ea5e9, emissiveIntensity: 1.8, roughness: 0.1 })
    );
    glowingActiveDisplayMesh.position.set(0, 0.95, -1.02);
    glowingActiveDisplayMesh.rotation.x = -0.12;
    silverLaptopModelGroup.add(glowingActiveDisplayMesh);
    
    const tunnelLength = start.distanceTo(end);
    const tunnel = new THREE.Mesh(
        new THREE.CylinderGeometry(1.3, 1.3, tunnelLength, 36, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.12, transmission: 0.6, side: THREE.DoubleSide })
    );
    tunnel.position.copy(start).add(end).multiplyScalar(0.5);
    tunnel.lookAt(end);
    tunnel.rotateX(Math.PI/2);
    scene.add(tunnel);
    for(let i=0; i<15; i++){
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.31, 0.015, 8, 40), new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.2 }));
        ring.position.lerpVectors(start, end, i/14);
        ring.lookAt(end);
        scene.add(ring);
    }
    const glassGroup = new THREE.Group();
    glassGroup.position.copy(inspect);
    glassGroup.lookAt(start);
    scene.add(glassGroup);
    const glassGeo = new THREE.BoxGeometry(3.2, 4.2, 0.25);
    glassMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4, transmission: 0.9, thickness: 1.5, roughness: 0.15, side: THREE.DoubleSide });
    glassGroup.add(new THREE.Mesh(glassGeo, glassMat));
    edgeMat = new THREE.LineBasicMaterial({ color: 0x0ea5e9 });
    glassGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(glassGeo), edgeMat));

    introMode = true;
    createIntroPackets();
    animateEngine();
}

function createIntroPackets(){
    for(let i=0; i<35; i++){
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 }));
        mesh.userData = { progress: Math.random(), speed: 0.002 + Math.random()*0.003, offsetY: (Math.random()-0.5)*1.2, offsetX: (Math.random()-0.5)*1.2 };
        scene.add(mesh);
        introPackets.push(mesh);
    }
}

function startSystemEngine() {
    document.getElementById("voiceGate").style.display = "none";
    document.getElementById("replayContainer").style.display = "none";
    processedCount = 0;   
    document.getElementById("hudStage").innerHTML = "LAUNCHING ANALYSIS PIPELINE";
    document.getElementById("hudStage").style.color = "#38bdf8";
    document.getElementById("hudTitle").innerHTML = "Activating Live Monitor...";
    document.getElementById("hudDesc").innerHTML = "Mapping secure network pipeline streams.";
    document.getElementById("terminal").innerHTML = `<span style="color:#10b981;">[SIMULATION RUNNING]</span> Tracking real-time operational flows.`;
    speakAIVoiceEngine("Deep Packet Inspection activated. Monitoring network conduits.", () => {
        introMode = false;
        introPackets.forEach(p => scene.remove(p));
        introPackets = [];
        createFocusedPacket();
    });
}

function createFocusedPacket(){
    if (processedCount >= MAX_PACKETS) { terminateSimulationSequence(); return; }
    state = 1; progress = 0;
    packetType = packetId % 2 === 0 ? "malicious" : "safe";
    const geo = new THREE.SphereGeometry(0.5, 32, 32, 0, Math.PI);
    const mat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.5 });
    leftHalf = new THREE.Mesh(geo, mat); rightHalf = new THREE.Mesh(geo, mat);
    leftHalf.rotation.y = -Math.PI/2; rightHalf.rotation.y = Math.PI/2;
    leftHalf.position.copy(start); rightHalf.position.copy(start);
    scene.add(leftHalf); scene.add(rightHalf);
    core = new THREE.Group();
    const innerGeo = packetType === "safe" ? new THREE.BoxGeometry(0.3, 0.3, 0.3) : new THREE.OctahedronGeometry(0.3);
    core.add(new THREE.Mesh(innerGeo, new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.8 })));
    core.position.copy(start); core.visible = false;
    scene.add(core);
    document.getElementById("packetTag").innerHTML = `Packet #${packetId}`;
    document.getElementById("packetTag").style.display = "block"; 
    document.getElementById("hudStage").innerHTML = `PHASE 01 // PIPELINE INJECTION [${processedCount + 1}/${MAX_PACKETS}]`;
    document.getElementById("hudStage").style.color = "#38bdf8";
    document.getElementById("hudTitle").innerHTML = `Packet #${packetId} Internet Tunnel Routing`;
    document.getElementById("hudDesc").innerHTML = `The network packet is traveling continuously forward inside the secure channel tunnel conduit structure.`;
    const term = document.getElementById("terminal");
    term.innerHTML += `<br><br><span style="color:#38bdf8;">[PIPELINE]</span> Packet #${packetId} injected from local desktop interface...`;
    term.scrollTop = term.scrollHeight;
    speakAIVoiceEngine(`Packet ${packetId} injected. Routing through the network tunnel.`, () => { inspectPacket(); });
}

function inspectPacket(){
    state = 2; progress = 0; 
    document.getElementById("hudStage").innerHTML = `PHASE 02 // DISSECTING PAYLOADS [${processedCount + 1}/${MAX_PACKETS}]`;
    document.getElementById("hudStage").style.color = "#a855f7";
    document.getElementById("hudTitle").innerHTML = "Deep Packet Inspection Active";
    document.getElementById("hudDesc").innerHTML = `Peeling open the outer encapsulation container shell to scan internal application metadata fields.`;
    if(core) core.visible = true;
    const term = document.getElementById("terminal");
    term.innerHTML += `<br><span style="color:#bc92ff;">[ANALYSIS]</span> Deep packet extraction layer evaluating crypt-signatures.`;
    term.scrollTop = term.scrollHeight;
    speakAIVoiceEngine(`Firewall halt. Dissecting container shell to inspect payloads.`, () => { executeDecisionPhase3(); });
}

function executeDecisionPhase3() {
    state = 3; progress = 0; 
    const term = document.getElementById("terminal");
    if(packetType === "safe"){
        leftHalf.material.color.setHex(0x10b981); rightHalf.material.color.setHex(0x10b981);
        glassMat.color.setHex(0x10b981); edgeMat.color.setHex(0x34d399);
        if(glowingActiveDisplayMesh) { glowingActiveDisplayMesh.material.color.setHex(0x10b981); glowingActiveDisplayMesh.material.emissive.setHex(0x10b981); }
        document.getElementById("hudStage").innerHTML = `PHASE 03 // STRUCTURAL VALIDATION [${processedCount + 1}/${MAX_PACKETS}]`;
        document.getElementById("hudStage").style.color = "#10b981";
        document.getElementById("hudTitle").innerHTML = "Traffic Authenticated & Forwarded";
        document.getElementById("hudDesc").innerHTML = `Decrypted payload block conforms perfectly to safety profiles. Access tokens signed.`;
        term.innerHTML += `<br><span style="color:#10b981;">[VERIFIED CLEAN]</span> Signature approved. Forwarding stream array.`;
        speakAIVoiceEngine("Verification complete. Traffic verified clean and approved.", () => { processedCount++; resetPipeline(); });
    } else {
        leftHalf.material.color.setHex(0xef4444); rightHalf.material.color.setHex(0xef4444);
        glassMat.color.setHex(0xef4444); edgeMat.color.setHex(0xfca5a5);
        if(glowingActiveDisplayMesh) { glowingActiveDisplayMesh.material.color.setHex(0xef4444); glowingActiveDisplayMesh.material.emissive.setHex(0xef4444); }
        document.getElementById("hudStage").innerHTML = `PHASE 03 // EXPLOIT DETECTED [${processedCount + 1}/${MAX_PACKETS}]`;
        document.getElementById("hudStage").style.color = "#ef4444";
        document.getElementById("hudTitle").innerHTML = "Malicious Payload Array Neutralized";
        document.getElementById("hudDesc").innerHTML = `Critical policy match. Connection terminated instantly to purge threat vector segments.`;
        term.innerHTML += `<br><span style="color:#ef4444;">[THREAT BLOCKED]</span> Anomalous vulnerability payload intercepted and destroyed!`;
        speakAIVoiceEngine("Threat detected. Connection dropped and exploit isolated.", () => { processedCount++; resetPipeline(); });
    }
    term.scrollTop = term.scrollHeight;
}

function resetPipeline() {
    if(leftHalf) scene.remove(leftHalf);
    if(rightHalf) scene.remove(rightHalf);
    if(core) scene.remove(core);   
    packetId++;
    glassMat.color.setHex(0x38bdf8); edgeMat.color.setHex(0x0ea5e9);
    if(glowingActiveDisplayMesh) { glowingActiveDisplayMesh.material.color.setHex(0x0284c7); glowingActiveDisplayMesh.material.emissive.setHex(0x0ea5e9); }
    createFocusedPacket();
}

function terminateSimulationSequence() {
    state = 0;
    document.getElementById("packetTag").style.display = "none";
    document.getElementById("hudStage").innerHTML = "PIPELINE COMPLETED // IDLE STANDBY";
    document.getElementById("hudStage").style.color = "#f59e0b";
    document.getElementById("hudTitle").innerHTML = "Inspection Batch Processing Concluded";
    document.getElementById("hudDesc").innerHTML = "Processed 2 validation array blocks successfully. Click down below to restart matrix stream routing channels.";
    document.getElementById("replayContainer").style.display = "flex";
    const term = document.getElementById("terminal");
    term.innerHTML += `<br><br><span style="color:#f59e0b;">[BATCH END]</span> 2 Packets processed. Automation loop paused. Awaiting replay trigger override setup.`;
    term.scrollTop = term.scrollHeight;
    speakAIVoiceEngine("Inspection batch completed. Core monitoring loop is now paused.");
}

function replayPipelineSimulation() {
    processedCount = 0; packetId = 101; 
    document.getElementById("replayContainer").style.display = "none";
    const term = document.getElementById("terminal");
    term.innerHTML += `<br><br><span style="color:#10b981;">[REPLAY ENGINE]</span> Resetting analytics loops...`;
    term.scrollTop = term.scrollHeight;
    createFocusedPacket();
}

function animateEngine(){
    animationFrameId = requestAnimationFrame(animateEngine);
    const canvasContainer = document.getElementById("canvasContainer");
    if(!canvasContainer) return;
    
    glassMat.opacity = 0.35 + Math.abs(Math.sin(Date.now()*0.004))*0.15;
    if (glowingActiveDisplayMesh) { glowingActiveDisplayMesh.material.emissiveIntensity = 1.2 + Math.sin(Date.now() * 0.005) * 0.5; }
    
    if(introMode){
        introPackets.forEach(packet=>{
            packet.userData.progress += packet.userData.speed;
            if(packet.userData.progress > 1) packet.userData.progress = 0;
            let pos = new THREE.Vector3().lerpVectors(start, inspect, packet.userData.progress);
            pos.x += packet.userData.offsetX; pos.y += packet.userData.offsetY;
            packet.position.copy(pos);
        });
        camera.position.copy(wideCam); camera.lookAt(wideCamLookAt);
    }
    if(!introMode && state === 1){
        if(progress < 1) progress += 0.0045; 
        const currentProgress = Math.min(progress, 1);
        const pos = new THREE.Vector3().lerpVectors(start, inspect, currentProgress);
        if(leftHalf) leftHalf.position.copy(pos);
        if(rightHalf) rightHalf.position.copy(pos);
        if(core) core.position.copy(pos);
        currentLiveCamPos.lerp(wideCam, 0.05); currentLiveCamLookTarget.lerp(wideCamLookAt, 0.05);
        camera.position.copy(currentLiveCamPos); camera.lookAt(currentLiveCamLookTarget);
        updateLabelPosition(pos, document.getElementById("packetTag"), canvasContainer, camera);
    } 
    else if(!introMode && state === 2){
        currentLiveCamPos.lerp(inspectCam, 0.05); currentLiveCamLookTarget.lerp(inspect, 0.05);
        camera.position.copy(currentLiveCamPos); camera.lookAt(currentLiveCamLookTarget);
        if(progress < 1) progress += 0.015;
        const spread = THREE.MathUtils.lerp(0, 0.95, Math.min(progress, 1));
        if(leftHalf) leftHalf.position.x = inspect.x - spread;
        if(rightHalf) rightHalf.position.x = inspect.x + spread;
        if(core) { core.rotation.y += 0.04; core.rotation.x += 0.02; }
        document.getElementById("packetTag").style.display = "none";
    } 
    else if(!introMode && state === 3){
        currentLiveCamPos.lerp(wideCam, 0.04); currentLiveCamLookTarget.lerp(wideCamLookAt, 0.04);
        camera.position.copy(currentLiveCamPos); camera.lookAt(currentLiveCamLookTarget);
        if(progress < 1) progress += 0.008;
        const currentProgress = Math.min(progress, 1);
        if(packetType === "safe"){
            const pos = new THREE.Vector3().lerpVectors(inspect, end, currentProgress);
            if(leftHalf) leftHalf.position.copy(pos).add(new THREE.Vector3(-0.95, 0, 0));
            if(rightHalf) rightHalf.position.copy(pos).add(new THREE.Vector3(0.95, 0, 0));
            if(core) core.position.copy(pos);
        } else {
            const scale = THREE.MathUtils.lerp(1, 0, currentProgress);
            if(leftHalf) leftHalf.scale.set(scale, scale, scale);
            if(rightHalf) rightHalf.scale.set(scale, scale, scale);
            if(core) core.scale.set(scale, scale, scale);
        }
    }
    const tunnelMid = new THREE.Vector3().lerpVectors(start, end, 0.28).add(new THREE.Vector3(0, 1.5, 0));
    updateLabelPosition(tunnelMid, document.getElementById("tunnelLabel"), canvasContainer, camera);
    const firewallTop = new THREE.Vector3().copy(inspect).add(new THREE.Vector3(0, 2.3, 0));
    updateLabelPosition(firewallTop, document.getElementById("firewallLabel"), canvasContainer, camera);

    renderer.render(scene, camera);
}

function updateLabelPosition(spatialVector, htmlElement, container, cam){
    if(!container) return;
    const vector = spatialVector.clone().project(cam);
    if(vector.z > 1) { htmlElement.style.display = "none"; return; }
    const x = (vector.x * 0.5 + 0.5) * container.clientWidth;
    const y = (-vector.y * 0.5 + 0.5) * container.clientHeight;
    htmlElement.style.display = "block"; htmlElement.style.left = `${x}px`; htmlElement.style.top = `${y}px`;
}

function speakAIVoiceEngine(text, callback) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const speech = new SpeechSynthesisUtterance(text);
        speech.rate = 1.10; speech.pitch = 0.95;
        speech.onend = () => { if(callback) callback(); };
        speech.onerror = () => { if(callback) callback(); };
        window.speechSynthesis.speak(speech);
    } else {
        if(callback) setTimeout(callback, 2000);
    }
}


// ==========================================
// MODULE 02: BOTNET NEXUS SIMULATION LOGIC
// ==========================================
let bnAnimFrameId = null;
let bnScene, bnCamera, bnRenderer, bnGlobeGroup, bnKeyboardGroup, bnHackerHub, bnTargetServer, bnTargetLockRing;
let bnHackerLabel, bnServerLabel; 
let bnTargetNodes = [];
let bnActiveAttackers = [];
let bnBlastParticles = []; 
let bnLineGeometry, bnConnectionLines;

let bnCameraStage = 'INTRO'; 
let bnCameraTarget = new THREE.Vector3(0, -9.5, 3.5); 
let bnStageTimer = 0;
let bnSyncTriggered = false;
let bnShakeIntensity = 0.0;
let bnLastSpokenStage = '';
const shakeDecay = 0.94; 

const BN_GLOBE_RADIUS = 4.5;
const BN_MAX_CONNECTIONS = 700;
const BN_GLOBE_CENTER = new THREE.Vector3(0, 2.0, -3);
const BN_SERVER_POSITION = new THREE.Vector3(11, 2.0, -3); 
const bnTempDstVec = new THREE.Vector3();

const bnSimplePhaseExplanations = {
    'INTRO': 'A hacker creates malware using a cyber system. Red virus particles represent the harmful software.',
    'ZOOMING': 'The malware spreads through the internet and infects devices like mobiles and laptops. Safe devices turn from blue to red.',
    'SIMULATION': 'All infected devices connect together and form a botnet.',
    'SYNCHRONIZE': 'The hacker remotely controls all infected bots and manages them through a central control system.',
    'REVEAL_HACKER': 'Activating centralized system master Command and Control node cluster. Aggregating bot arrays under unified root access.',
    'TARGET_LOCK': 'The hacker selects a target server for the attack using a target lock system.',
    'ATTACK_READY': 'The botnet prepares to send massive fake traffic to the server.',
    'BOOM_FLOOD': 'The botnet sends massive fake traffic causing heavy overload and service disruption.',
    'BOOM_BLAST': 'Severe hardware data buffer overflow achieved. Infrastructure tower completely self-destructs under immense network pressure.'
};

const bnDeepTechnicalLogs = [
    "<span style='color:#38bdf8;'>[PHASE 1] Malware Creation initialized.</span> Hacker creates malicious software to begin the cyber attack simulation.",
    "<span style='color:#38bdf8;'>[PHASE 2] Malware propagation active.</span> Malware spreads across internet-connected devices including mobiles, laptops, and IoT systems.",
    "<span style='color:#10b981;'>[PHASE 3] Device infection detected.</span> Compromised devices are converted into bots and connected to the botnet network.",
    "<span style='color:#fbbf24;'>[PHASE 4] Botnet synchronization enabled.</span> Hacker remotely controls infected bots through a centralized command system.",
    "<span style='color:#38bdf8;'>[PHASE 5] Target server selected.</span> Attack vectors aligned toward the target infrastructure using coordinated bot communication.",
    "<span style='color:#ef4444;'>[PHASE 6] DDoS attack initiated.</span> Massive fake traffic requests generated simultaneously from multiple infected devices.",
    "<span style='color:#ef4444;'>[PHASE 7] Server overload detected.</span> High traffic volume causes network congestion, increased latency, and service disruption.",
    "<span style='color:#38bdf8;'>[PHASE 8] AI monitoring system activated.</span> Real-time traffic analysis and behavioral monitoring processes started.",
    "<span style='color:#fbbf24;'>[PHASE 9] Anomaly detection triggered.</span> AI identifies unusual traffic spikes, repeated requests, and suspicious network patterns.",
    "<span style='color:#10b981;'>[PHASE 10] Threat mitigation successful.</span> Malicious bots blocked, harmful traffic filtered, and normal network operations restored."
];

function launchBotnetWorkspace() {
    document.getElementById('learning-page').classList.remove('active-view');
    const simLayer = document.getElementById('botnet-view-layer');
    simLayer.style.display = 'block';
    setTimeout(() => simLayer.classList.add('active-view'), 50);

    document.getElementById("botnetVoiceGate").style.display = "flex";
    document.getElementById("phase-panel").style.display = "none";
    document.getElementById("pipeline-panel").style.display = "none";
    
    resetBotnetGlobals();
}

function closeBotnetWorkspaceReturnHome() {
    if('speechSynthesis' in window) window.speechSynthesis.cancel();
    
    if(bnAnimFrameId) cancelAnimationFrame(bnAnimFrameId);
    const simLayer = document.getElementById('botnet-view-layer');
    simLayer.classList.remove('active-view');
    setTimeout(() => simLayer.style.display = 'none', 500);
    document.getElementById('home-page').classList.add('active-view');
}

function resetBotnetGlobals() {
    bnCameraStage = 'INTRO';
    bnCameraTarget = new THREE.Vector3(0, -9.5, 3.5);
    bnStageTimer = 0;
    bnSyncTriggered = false;
    bnShakeIntensity = 0.0;
    bnLastSpokenStage = '';
    bnTargetNodes = [];
    bnActiveAttackers = [];
    bnBlastParticles = [];
    document.getElementById("infectionPercentage").innerHTML = "0% COMPROMISED";
    document.getElementById("targetStatus").innerHTML = "GRID ENGINE // NETWORK STANDBY";
    document.getElementById("targetStatus").className = "cyber-green";
}

function startBotnetSimulation() {
    document.getElementById("botnetVoiceGate").style.display = "none";
    document.getElementById("phase-panel").style.display = "block";
    document.getElementById("pipeline-panel").style.display = "flex";
    
    window.speechSynthesis.getVoices(); 
    const unlockUtterance = new SpeechSynthesisUtterance("");
    window.speechSynthesis.speak(unlockUtterance);
    
    bnInitEngine();
}

function bnInitEngine() {
    const canvas = document.getElementById("botnet-canvas");
    const container = document.getElementById("botnetCanvasContainer");
    
    bnScene = new THREE.Scene();
    bnScene.background = new THREE.Color(0x030712);
    bnScene.fog = new THREE.FogExp2(0x030712, 0.015);

    bnCamera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    bnCamera.position.set(0, -2.5, 9.5); 

    bnRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    bnRenderer.setSize(container.clientWidth, container.clientHeight);
    bnRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    bnScene.add(ambientLight);

    const redLight = new THREE.PointLight(0xef4444, 3, 15);
    redLight.position.set(0, -8.5, 4.5); 
    bnScene.add(redLight);

    const blueLight = new THREE.DirectionalLight(0x0ea5e9, 1.2);
    blueLight.position.set(5, 15, 10);
    bnScene.add(blueLight);

    bnBuildCyberKeyboard();
    bnBuildAdvanced3DGlobe();
    bnBuildHackerControlHub();
    bnBuildTargetServer();
    bnBuildHolographicTags(); 

    bnLineGeometry = new THREE.BufferGeometry();
    const lineMaterial = new THREE.LineBasicMaterial({
        color: 0xff3333,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending
    });
    bnConnectionLines = new THREE.LineSegments(bnLineGeometry, lineMaterial);
    bnScene.add(bnConnectionLines);

    const grid = new THREE.GridHelper(60, 40, 0x1e293b, 0x090d16);
    grid.position.y = -10.0; 
    bnScene.add(grid);

    const feed = document.getElementById("termFeed");
    if (feed) {
        feed.innerHTML = bnDeepTechnicalLogs.join("<br><br>");
        feed.scrollTop = 0;
    }

    bnTriggerPhaseUpdate('INTRO');
    bnAnimateLoop();
}

function bnTriggerPhaseUpdate(stageKey) {
    if (bnLastSpokenStage === stageKey) return;
    bnLastSpokenStage = stageKey;

    const titleElement = document.getElementById("phase-title");
    const descElement = document.getElementById("phase-desc");
    const textToSpeak = bnSimplePhaseExplanations[stageKey];

    if (titleElement && descElement && textToSpeak) {
        titleElement.innerText = stageKey.replace('_', ' ');
        descElement.innerText = textToSpeak;

        window.speechSynthesis.cancel(); 
        const speechUtterance = new SpeechSynthesisUtterance(textToSpeak);
        speechUtterance.rate = 1.05; 
        speechUtterance.pitch = 0.9; 
        
        const systemVoices = window.speechSynthesis.getVoices();
        if(systemVoices.length > 0) {
            speechUtterance.voice = systemVoices.find(v => v.lang.includes('en-US')) || systemVoices[0];
        }
        window.speechSynthesis.speak(speechUtterance);
    }
}

function bnBuildCyberKeyboard() {
    bnKeyboardGroup = new THREE.Group();
    bnKeyboardGroup.position.set(0, -9.5, 3.5); 
    bnKeyboardGroup.rotation.x = -Math.PI / 5.5; 
    bnScene.add(bnKeyboardGroup);

    const frameGeo = new THREE.BoxGeometry(7.5, 0.3, 3.2);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.5, metalness: 0.9 });
    bnKeyboardGroup.add(new THREE.Mesh(frameGeo, frameMat));

    const rows = 4, cols = 12;
    const keyGeo = new THREE.BoxGeometry(0.45, 0.18, 0.45);
    const keyMat = new THREE.MeshStandardMaterial({ color: 0x111827, emissive: 0xef4444, emissiveIntensity: 0.3, roughness: 0.2 });

    for(let r = 0; r < rows; r++) {
        for(let c = 0; c < cols; c++) {
            const key = new THREE.Mesh(keyGeo, keyMat.clone());
            key.position.set((c - (cols - 1) / 2) * 0.55, 0.2, (r - (rows - 1) / 2) * 0.65);
            bnKeyboardGroup.add(key);
        }
    }
}

function bnBuildAdvanced3DGlobe() {
    bnGlobeGroup = new THREE.Group();
    bnGlobeGroup.position.copy(BN_GLOBE_CENTER);
    bnScene.add(bnGlobeGroup);

    const coreGeo = new THREE.SphereGeometry(BN_GLOBE_RADIUS - 0.2, 32, 32);
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x0a192f, roughness: 0.7, metalness: 0.9, transparent: true, opacity: 0.8 });
    bnGlobeGroup.add(new THREE.Mesh(coreGeo, coreMat));

    const gridGeo = new THREE.SphereGeometry(BN_GLOBE_RADIUS, 18, 18);
    const gridMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, wireframe: true, transparent: true, opacity: 0.15 });
    bnGlobeGroup.add(new THREE.Mesh(gridGeo, gridMat));

    const totalNodes = 300;
    const nodeGeo = new THREE.SphereGeometry(0.14, 16, 16);

    for (let i = 0; i < totalNodes; i++) {
        const phi = Math.acos(-1 + (2 * i) / totalNodes);
        const theta = Math.sqrt(totalNodes * Math.PI) * phi;
        const nodeMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.8, roughness: 0.1, metalness: 0.5 });
        const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
        nodeMesh.position.setFromSphericalCoords(BN_GLOBE_RADIUS, phi, theta);
        nodeMesh.userData = { infected: false, globalPos: new THREE.Vector3() };
        bnGlobeGroup.add(nodeMesh);
        bnTargetNodes.push(nodeMesh);
    }
    bnGlobeGroup.visible = false;
    bnGlobeGroup.scale.set(0.01, 0.01, 0.01);
}

function bnBuildHackerControlHub() {
    bnHackerHub = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.2, 0),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff0000, emissiveIntensity: 0.0, roughness: 0.1, metalness: 0.9 })
    );
    bnHackerHub.position.copy(BN_GLOBE_CENTER); 
    bnScene.add(bnHackerHub);
    bnHackerHub.visible = false;
}

function bnBuildTargetServer() {
    bnTargetServer = new THREE.Group();
    bnTargetServer.position.copy(BN_SERVER_POSITION);
    bnScene.add(bnTargetServer);

    bnTargetServer.add(new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 4.0, 2.2),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0ea5e9, emissiveIntensity: 0.5, transparent: true, opacity: 0.8, wireframe: true })
    ));

    bnTargetServer.add(new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 3.6, 1.6),
        new THREE.MeshStandardMaterial({ color: 0x0c4a6e, emissive: 0x38bdf8, emissiveIntensity: 0.9 })
    ));

    bnTargetLockRing = new THREE.Mesh(
        new THREE.RingGeometry(2.4, 2.6, 32),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
    );
    bnTargetLockRing.rotation.y = Math.PI / 2; 
    bnTargetServer.add(bnTargetLockRing);
    bnTargetServer.visible = false; 
}

function bnCreateHolographicTag(text, colorStr) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0, 0, 0, 0)'; ctx.fillRect(0, 0, 512, 128);
    ctx.font = 'Bold 42px "Courier New", Courier, monospace';
    ctx.fillStyle = colorStr; ctx.textAlign = 'center'; ctx.strokeStyle = colorStr;
    ctx.lineWidth = 3; ctx.strokeRect(40, 20, 432, 75);
    ctx.fillText(text, 256, 68);
    const texture = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
    sprite.scale.set(6.5, 1.625, 1);
    return sprite;
}

function bnBuildHolographicTags() {
    bnHackerLabel = bnCreateHolographicTag("// HACKER", "#ef4444");
    bnHackerLabel.position.set(BN_GLOBE_CENTER.x, BN_GLOBE_CENTER.y + 3.2, BN_GLOBE_CENTER.z);
    bnScene.add(bnHackerLabel);
    bnHackerLabel.visible = false;

    bnServerLabel = bnCreateHolographicTag("// TARGET SERVER", "#38bdf8");
    bnServerLabel.position.set(BN_SERVER_POSITION.x, BN_SERVER_POSITION.y + 3.2, BN_SERVER_POSITION.z);
    bnScene.add(bnServerLabel);
    bnServerLabel.visible = false;
}

function bnDeployThreatVector() {
    if (['SYNCHRONIZE', 'REVEAL_HACKER', 'TARGET_LOCK', 'ATTACK_READY'].includes(bnCameraStage)) return;

    if (bnCameraStage === 'BOOM') {
        const infectedNodes = bnTargetNodes.filter(n => n.userData.infected);
        if (infectedNodes.length === 0) return;
        
        for(let k = 0; k < 4; k++) { 
            const randomNode = infectedNodes[Math.floor(Math.random() * infectedNodes.length)];
            const startPos = new THREE.Vector3();
            randomNode.getWorldPosition(startPos);

            const floodMesh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
            floodMesh.position.copy(startPos);
            bnScene.add(floodMesh);

            const midPoint = new THREE.Vector3().lerpVectors(startPos, BN_SERVER_POSITION, 0.5);
            midPoint.y += (Math.random() - 0.5) * 5; 

            bnActiveAttackers.push({
                mesh: floodMesh, start: startPos, mid: midPoint, target: null, progress: 0.0,
                speed: 0.025 + Math.random() * 0.02 
            });
        }
        return;
    }

    if (bnKeyboardGroup.children.length < 2) return;
    const originKey = bnKeyboardGroup.children[Math.floor(1 + Math.random() * (bnKeyboardGroup.children.length - 1))];
    const startPosition = new THREE.Vector3();
    originKey.getWorldPosition(startPosition);

    originKey.material.emissive.setHex(0xff0000);
    originKey.material.emissiveIntensity = 4.0;
    setTimeout(() => { originKey.material.emissive.setHex(0xef4444); originKey.material.emissiveIntensity = 0.3; }, 180);

    const cleanNodes = bnTargetNodes.filter(n => !n.userData.infected);
    if (cleanNodes.length === 0) return;
    const targetNode = cleanNodes[Math.floor(Math.random() * cleanNodes.length)];

    const threatMesh = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.95 }));
    threatMesh.position.copy(startPosition);

    const midPoint = new THREE.Vector3().lerpVectors(startPosition, targetNode.position, 0.5);
    midPoint.y += 7.5; midPoint.x += (Math.random() - 0.5) * 6;

    bnScene.add(threatMesh);
    bnActiveAttackers.push({
        mesh: threatMesh, start: startPosition, mid: midPoint, target: targetNode, progress: 0.0,
        speed: 0.005 + Math.random() * 0.004 
    });
}

function bnUpdateThreatTracking() {
    for (let i = bnActiveAttackers.length - 1; i >= 0; i--) {
        const attacker = bnActiveAttackers[i];
        attacker.progress += attacker.speed;

        const p0 = attacker.start;
        const p1 = attacker.mid;
        
        if (bnCameraStage === 'REVEAL_HACKER' || bnCameraStage === 'TARGET_LOCK') {
            bnTempDstVec.copy(BN_GLOBE_CENTER);
        } else if (bnCameraStage === 'BOOM') {
            bnTempDstVec.copy(BN_SERVER_POSITION);
        } else {
            if(attacker.target) attacker.target.getWorldPosition(bnTempDstVec);
        }

        const t = attacker.progress;
        attacker.mesh.position.set(
            (1-t)*(1-t)*p0.x + 2*(1-t)*t*p1.x + t*t*bnTempDstVec.x,
            (1-t)*(1-t)*p0.y + 2*(1-t)*t*p1.y + t*t*bnTempDstVec.y,
            (1-t)*(1-t)*p0.z + 2*(1-t)*t*p1.z + t*t*bnTempDstVec.z
        );

        if (t >= 1.0) {
            if (bnGlobeGroup.visible && !['REVEAL_HACKER', 'TARGET_LOCK', 'ATTACK_READY', 'BOOM'].includes(bnCameraStage)) {
                if(attacker.target) bnExecuteNodeInfection(attacker.target);
            }
            if(bnCameraStage === 'BOOM' && bnTargetServer.children[0]) {
                bnTargetServer.children[0].material.emissiveIntensity = 4.0;
                setTimeout(() => { if(bnTargetServer.children[0]) bnTargetServer.children[0].material.emissiveIntensity = 0.3; }, 50);
            }
            bnScene.remove(attacker.mesh);
            attacker.mesh.geometry.dispose();
            attacker.mesh.material.dispose();
            bnActiveAttackers.splice(i, 1);
        }
    }
}

function bnExecuteNodeInfection(node) {
    if(node.userData.infected) return;

    node.userData.infected = true;
    node.material.color.setHex(0xff3333);
    node.material.emissive.setHex(0xff0000);
    node.material.emissiveIntensity = 2.5;

    const infectedCount = bnTargetNodes.filter(n => n.userData.infected).length;
    const percentage = Math.round((infectedCount / bnTargetNodes.length) * 100);
    document.getElementById("infectionPercentage").innerHTML = `${percentage}% COMPROMISED`;

    if (percentage >= 35 && !bnSyncTriggered) {
        bnSyncTriggered = true;
        bnCameraStage = 'SYNCHRONIZE';
        bnStageTimer = 0; 
    }
}

function bnBuildBotnetConnections() {
    const linePositions = [];
    const infectedNodes = bnTargetNodes.filter(n => n.userData.infected);

    infectedNodes.forEach(node => node.getWorldPosition(node.userData.globalPos));

    if (bnCameraStage === 'ATTACK_READY' || bnCameraStage === 'BOOM') {
        infectedNodes.forEach(node => {
            linePositions.push(node.userData.globalPos.x, node.userData.globalPos.y, node.userData.globalPos.z);
            linePositions.push(BN_SERVER_POSITION.x, BN_SERVER_POSITION.y, BN_SERVER_POSITION.z); 
        });
    } else if (bnCameraStage === 'REVEAL_HACKER' || bnCameraStage === 'TARGET_LOCK') {
        infectedNodes.forEach(node => {
            linePositions.push(node.userData.globalPos.x, node.userData.globalPos.y, node.userData.globalPos.z);
            linePositions.push(BN_GLOBE_CENTER.x, BN_GLOBE_CENTER.y, BN_GLOBE_CENTER.z); 
        });
    } else {
        let connectionsCount = 0;
        for (let i = 0; i < infectedNodes.length; i++) {
            if (connectionsCount >= BN_MAX_CONNECTIONS) break;
            const nodeA = infectedNodes[i];
            for (let j = i + 1; j < infectedNodes.length; j++) {
                const nodeB = infectedNodes[j];
                if (nodeA.userData.globalPos.distanceTo(nodeB.userData.globalPos) < 2.5) {
                    linePositions.push(nodeA.userData.globalPos.x, nodeA.userData.globalPos.y, nodeA.userData.globalPos.z);
                    linePositions.push(nodeB.userData.globalPos.x, nodeB.userData.globalPos.y, nodeB.userData.globalPos.z);
                    connectionsCount++;
                }
            }
        }
    }

    bnLineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    bnLineGeometry.computeBoundingSphere();
    bnLineGeometry.attributes.position.needsUpdate = true;
}

function bnHandleCinematicCamera() {
    bnStageTimer += 1;
    const voiceIsSpeaking = window.speechSynthesis.speaking;
    const shiftedGlobeCenter = new THREE.Vector3(BN_GLOBE_CENTER.x - 1.5, BN_GLOBE_CENTER.y, BN_GLOBE_CENTER.z);

    if (bnCameraStage === 'INTRO') {
        bnTriggerPhaseUpdate('INTRO');
        bnCamera.position.lerp(new THREE.Vector3(0, -1.2, 8.5), 0.02);
        bnCameraTarget.lerp(new THREE.Vector3(0, -9.5, 3.5), 0.05);
        if (bnStageTimer > 180 && !voiceIsSpeaking) { bnCameraStage = 'ZOOMING'; bnStageTimer = 0; }
    }
    else if (bnCameraStage === 'ZOOMING') {
        bnTriggerPhaseUpdate('ZOOMING');
        const targetCamPos = new THREE.Vector3(-1, 5, 20); 
        bnCamera.position.lerp(targetCamPos, 0.015);
        bnCameraTarget.lerp(new THREE.Vector3(-1, 1.5, -2), 0.015);

        if(bnCamera.position.y > 1.2) {
            bnGlobeGroup.visible = true;
            bnGlobeGroup.scale.lerp(new THREE.Vector3(1, 1, 1), 0.04);
        }

        if (bnCamera.position.distanceTo(targetCamPos) < 0.5 && !voiceIsSpeaking) {
            bnCameraStage = 'SIMULATION'; bnStageTimer = 0;
            document.getElementById("targetStatus").innerHTML = "GLOBE ACTIVE // MONITORING ENGINE";
            document.getElementById("targetStatus").className = "cyber-green";
        }
    }
    else if (bnCameraStage === 'SIMULATION') {
        bnTriggerPhaseUpdate('SIMULATION');
        bnCamera.position.x = Math.sin(bnStageTimer * 0.001) * 2 - 1;
        bnCameraTarget.copy(shiftedGlobeCenter);
    }
    else if (bnCameraStage === 'SYNCHRONIZE') {
        bnTriggerPhaseUpdate('SYNCHRONIZE');
        bnCameraTarget.copy(shiftedGlobeCenter);
        const blinkCycle = Math.sin(Date.now() * 0.008) > 0;
        const infectedNodes = bnTargetNodes.filter(n => n.userData.infected);
        
        infectedNodes.forEach((node) => {
            if(blinkCycle) { node.material.emissiveIntensity = 4.0; node.material.color.setHex(0xff0000); } 
            else { node.material.emissiveIntensity = 0.05; node.material.color.setHex(0x330000); }
        });

        if (bnStageTimer > 160 && !voiceIsSpeaking) { 
            bnCameraStage = 'REVEAL_HACKER'; bnStageTimer = 0;
            infectedNodes.forEach(node => { node.material.emissiveIntensity = 2.5; node.material.color.setHex(0xff3333); });
        }
    }
    else if (bnCameraStage === 'REVEAL_HACKER') {
        bnTriggerPhaseUpdate('REVEAL_HACKER');
        bnCamera.position.lerp(new THREE.Vector3(-1.5, 6, 25), 0.02);
        bnCameraTarget.copy(shiftedGlobeCenter);

        bnHackerHub.visible = true; bnHackerLabel.visible = true; 
        bnHackerHub.rotation.y += 0.02; bnHackerHub.rotation.x += 0.01;
        bnHackerHub.material.emissiveIntensity = Math.min(bnHackerHub.material.emissiveIntensity + 0.03, 3.5);

        if (bnStageTimer > 180 && !voiceIsSpeaking) { bnCameraStage = 'TARGET_LOCK'; bnStageTimer = 0; }
    }
    else if (bnCameraStage === 'TARGET_LOCK') {
        bnTriggerPhaseUpdate('TARGET_LOCK');
        bnTargetServer.visible = true; bnServerLabel.visible = true; 

        const splitMidpointView = new THREE.Vector3().lerpVectors(BN_GLOBE_CENTER, BN_SERVER_POSITION, 0.45);
        splitMidpointView.x -= 1.0; 
        bnCameraTarget.lerp(splitMidpointView, 0.02);
        bnCamera.position.lerp(new THREE.Vector3(3, 7, 28), 0.02);

        bnHackerHub.rotation.y += 0.03;

        if (bnStageTimer > 50) {
            bnTargetLockRing.material.opacity = Math.min(bnTargetLockRing.material.opacity + 0.04, 0.85);
            bnTargetLockRing.rotation.z -= 0.04;
            if(bnTargetLockRing.scale.x > 1.0) bnTargetLockRing.scale.subScalar(0.04);
            if(bnStageTimer === 55) bnTargetLockRing.scale.set(3.5, 3.5, 3.5); 
            if(bnStageTimer > 130 && !voiceIsSpeaking) {
                bnTargetLockRing.material.color.setHex(0xff0000); 
                bnCameraStage = 'ATTACK_READY'; bnStageTimer = 0;
            }
        }
    }
    else if (bnCameraStage === 'ATTACK_READY') {
        bnTriggerPhaseUpdate('ATTACK_READY');
        bnHackerHub.rotation.y += 0.04;
        
        const suspensePulse = Math.sin(Date.now() * 0.005) > 0;
        bnTargetNodes.filter(n => n.userData.infected).forEach(node => { node.material.emissiveIntensity = suspensePulse ? 3.0 : 1.0; });

        if (bnStageTimer === 10) {
            document.getElementById("targetStatus").innerHTML = "VECTORS SYNCHRONIZED // STANDING BY";
            document.getElementById("targetStatus").className = "cyber-red";
        }
        if (bnStageTimer > 140 && !voiceIsSpeaking) { bnCameraStage = 'BOOM'; bnStageTimer = 0; }
    }
    else if (bnCameraStage === 'BOOM') {
        bnHackerHub.rotation.y += 0.08; 

        if (bnStageTimer === 1) {
            bnTriggerPhaseUpdate('BOOM_FLOOD'); 
            document.getElementById("targetStatus").innerHTML = "OVERFLOW STATUS // PACKET INJECTION ACTIVE";
            bnTargetLockRing.material.color.setHex(0xff3333); bnTargetLockRing.scale.set(1.1, 1.1, 1.1);
        }

        if (bnStageTimer === 450) {
            bnTriggerPhaseUpdate('BOOM_BLAST'); 
            document.getElementById("targetStatus").innerHTML = "CORE DESTROYED // PIPELINE TERMINATED";

            for(let i = 0; i < 180; i++) {
                const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.06 + Math.random() * 0.12, 8, 8), new THREE.MeshBasicMaterial({ color: Math.random() > 0.35 ? 0xff3333 : 0xffa500, transparent: true, opacity: 1.0 }));
                mesh.position.copy(BN_SERVER_POSITION);
                const theta = Math.random() * Math.PI * 2, phi = Math.acos((Math.random() * 2) - 1), force = 0.04 + Math.random() * 0.08; 
                bnScene.add(mesh);
                bnBlastParticles.push({ mesh: mesh, velocity: new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * force, Math.sin(phi) * Math.sin(theta) * force, Math.cos(phi) * force), decay: 0.005 + Math.random() * 0.004, life: 1.0 });
            }

            bnShakeIntensity = 1.8; 

            if(bnTargetServer.children[0]) {
                bnTargetServer.children[0].material.color.setHex(0xff0000);
                bnTargetServer.children[0].material.emissive.setHex(0xff0000);
                bnTargetServer.children[0].material.emissiveIntensity = 5.0;
            }
            bnTargetLockRing.material.color.setHex(0xffffff);
        }

        if (bnStageTimer >= 450 && bnTargetLockRing) {
            bnTargetLockRing.scale.addScalar(0.12); bnTargetLockRing.material.opacity -= 0.007;
        }
        
        if (bnStageTimer < 450) {
            if (bnStageTimer % 10 === 0) bnServerLabel.material.color.setHex(Math.random() > 0.5 ? 0xff5555 : 0x0ea5e9);
        } else {
            if (bnStageTimer % 6 === 0) bnServerLabel.material.color.setHex(0xff0000);
        }
    }
    bnCamera.lookAt(bnCameraTarget);
}

function bnAnimateLoop() {
    bnAnimFrameId = requestAnimationFrame(bnAnimateLoop);

    bnHandleCinematicCamera();

    if (bnShakeIntensity > 0.005) {
        bnCamera.position.x += (Math.random() - 0.5) * bnShakeIntensity;
        bnCamera.position.y += (Math.random() - 0.5) * bnShakeIntensity;
        bnCamera.position.z += (Math.random() - 0.5) * bnShakeIntensity;
        bnShakeIntensity *= shakeDecay;
    }

    if (bnGlobeGroup && bnGlobeGroup.visible) {
        const spinSpeed = (bnCameraStage === 'BOOM') ? 0.008 : 0.0015;
        bnGlobeGroup.rotation.y += spinSpeed;
        bnGlobeGroup.children[0].rotation.y -= (spinSpeed * 1.3); 
    }

    if (bnCameraStage === 'BOOM') {
        if (bnStageTimer < 450) bnDeployThreatVector(); 
    } else if (Math.random() < 0.09) { 
        bnDeployThreatVector();
    }

    bnUpdateThreatTracking();
    bnBuildBotnetConnections();

    for (let i = bnBlastParticles.length - 1; i >= 0; i--) {
        const p = bnBlastParticles[i];
        p.mesh.position.add(p.velocity); p.velocity.multiplyScalar(0.97); 
        p.life -= p.decay; p.mesh.material.opacity = p.life; p.mesh.scale.subScalar(0.0015); 
        if (p.life <= 0 || p.mesh.scale.x <= 0) {
            bnScene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); bnBlastParticles.splice(i, 1);
        }
    }

    bnRenderer.render(bnScene, bnCamera);
}

window.addEventListener("resize",()=>{
    if(camera && renderer) {
        const canvasContainer = document.getElementById("canvasContainer");
        if(canvasContainer) {
            camera.aspect = canvasContainer.clientWidth / canvasContainer.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
        }
    }
    if(bnCamera && bnRenderer) {
        const bnContainer = document.getElementById("botnetCanvasContainer");
        if(bnContainer) {
            bnCamera.aspect = bnContainer.clientWidth / bnContainer.clientHeight;
            bnCamera.updateProjectionMatrix();
            bnRenderer.setSize(bnContainer.clientWidth, bnContainer.clientHeight);
        }
    }
});

// ==========================================
// AI CHATBOT & QUIZ LOGIC
// ==========================================
function toggleChat() {
    const chat = document.getElementById('ai-chat-window');
    chat.style.display = (chat.style.display === 'flex') ? 'none' : 'flex';
}

document.getElementById('chat-input').addEventListener('keypress', (e) => {
    if(e.key === 'Enter') {
        const input = e.target.value.toLowerCase();
        const chatBox = document.getElementById('chat-box');
        
        chatBox.innerHTML += `<p style="margin-bottom:8px;"><b>You:</b> ${e.target.value}</p>`;
        
        let reply = "I am AegisX AI. I specialize in Cyber-Security, DPI, and network matrix simulations. How can I assist your defense protocols today?";
        
        if(input.includes("usage") || input.includes("how to")) {
            reply = "You can navigate between Learning Nodes and the 3D Simulator via the dashboard cards. Click 'Execute Packet Monitor' to see DPI in action.";
        } 
        else if(input.includes("dpi") || input.includes("deep packet")) {
            reply = "DPI (Deep Packet Inspection) helps analyze network payloads in real-time, scanning for malicious signatures inside the data packets rather than just looking at the headers.";
        }
        else if(input.includes("botnet") || input.includes("ddos")) {
            reply = "A botnet is a network of hijacked devices. They are often used to launch DDoS attacks by flooding a target server with overwhelming traffic to crash it.";
        }
        else if(input.includes("firewall")) {
            reply = "A firewall acts as a shield between trusted and untrusted networks. In our 3D sim, the DPI firewall dissects packets to block threats instantly.";
        }
        else if(input.includes("hello") || input.includes("hi") || input.includes("hey")) {
            reply = "System online. Greetings, Operator. Ready for network analysis. What would you like to know?";
        }
        else if(input.includes("malware") || input.includes("virus")) {
            reply = "Malware is malicious software designed to harm or exploit systems. AegisX scans payloads to neutralize these threats before they execute in the system.";
        }

        chatBox.innerHTML += `<p style="color:var(--neon-blue); margin-bottom:12px; line-height:1.4;"><b>AI:</b> ${reply}</p>`;
        e.target.value = '';
        chatBox.scrollTop = chatBox.scrollHeight;
    }
});

const quizData = [
    { q: "What is the primary function of DPI (Deep Packet Inspection)?", options: ["To boost internet download speeds", "To scan the payload of a packet for threats and signatures", "To format computer hard drives", "To encrypt user passwords locally"], ans: 1 },
    { q: "What exactly is a Botnet in cyber security?", options: ["A network of infected devices controlled remotely by an attacker", "A friendly AI chatbot used in servers", "A physical hardware firewall device", "A secure routing protocol for emails"], ans: 0 },
    { q: "How do Botnets typically execute a DDoS attack?", options: ["By encrypting the target's files and asking for ransom", "By phishing via fake emails", "By overwhelming the target server with massive amounts of traffic", "By stealing database passwords"], ans: 2 },
    { q: "In the AegisX 3D Firewall simulation, what happens when a malicious payload is detected inside a packet?", options: ["The payload is allowed to pass with a warning message", "The connection is terminated and the threat is purged instantly", "The packet is simply sent back to the sender", "The entire firewall shuts down to reboot"], ans: 1 },
    { q: "Why is Deep Packet Inspection (DPI) considered more secure than traditional packet filtering?", options: ["Because it works without an internet connection", "Because it is cheaper to install", "Because it looks inside the data payload, not just the IP headers", "Because it automatically deletes all incoming files"], ans: 2 }
];

let currentQ = 0; let score = 0; let answered = false;

function startQuiz() {
    currentQ = 0; score = 0;
    document.getElementById("quiz-body").style.display = "block";
    document.getElementById("quiz-header").style.display = "block";
    document.getElementById("quiz-results").style.display = "none";
    document.getElementById("next-btn").style.display = "none";
    loadQuestion();
}

function loadQuestion() {
    answered = false;
    document.getElementById("next-btn").style.display = "none";
    document.getElementById("quiz-progress").innerText = `Phase ${currentQ + 1} / ${quizData.length}`;
    document.getElementById("question-text").innerText = quizData[currentQ].q;
    
    const optsContainer = document.getElementById("options-container");
    optsContainer.innerHTML = "";
    
    quizData[currentQ].options.forEach((opt, index) => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.innerText = opt;
        btn.onclick = () => selectOption(index, btn);
        optsContainer.appendChild(btn);
    });
}

function selectOption(index, btn) {
    if(answered) return; 
    answered = true;
    
    const btns = document.querySelectorAll(".option-btn");
    const correctIndex = quizData[currentQ].ans;
    
    if(index === correctIndex) { btn.classList.add("correct"); score++; } 
    else { btn.classList.add("wrong"); btns[correctIndex].classList.add("correct"); }
    
    btns.forEach(b => b.disabled = true);
    document.getElementById("next-btn").style.display = "block";
}

function nextQuestion() {
    currentQ++;
    if(currentQ < quizData.length) loadQuestion();
    else showQuizResults();
}

function showQuizResults() {
    document.getElementById("quiz-body").style.display = "none";
    document.getElementById("quiz-header").style.display = "none";
    document.getElementById("next-btn").style.display = "none";
    
    const resDiv = document.getElementById("quiz-results");
    resDiv.style.display = "block";
    document.getElementById("score-text").innerHTML = `Final Score: <span style="color:var(--neon-blue); font-weight:bold;">${score} / ${quizData.length}</span>`;
    
    let feedback = ""; let ratingStars = "";
    if(score === 5) { ratingStars = "⭐⭐⭐⭐⭐"; feedback = "[S-RANK // ELITE STATUS]<br>Flawless execution! Your cyber-security matrix is impeccable. You have a profound understanding of DPI architecture and Botnet threat mitigation."; } 
    else if(score === 4) { ratingStars = "⭐⭐⭐⭐"; feedback = "[A-RANK // ADVANCED]<br>Excellent work! You have a solid grasp of network defense mechanisms. Just a minor vulnerability detected in your knowledge base."; } 
    else if(score === 2 || score === 3) { ratingStars = "⭐⭐⭐"; feedback = "[B-RANK // INTERMEDIATE]<br>Good baseline knowledge. You understand the core concepts, but we recommend reviewing the payload dissection modules again to sharpen your defense skills."; } 
    else { ratingStars = "⭐"; feedback = "[SYSTEM ALERT // CRITICAL FAIL]<br>Multiple vulnerabilities detected in your cognitive matrix. Please return to the Learning Node immediately to study DPI protocols and network structures."; }
    
    document.getElementById("rating-text").innerHTML = ratingStars;
    document.getElementById("feedback-text").innerHTML = feedback;
}