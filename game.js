
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// Camera
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 7, 10);
camera.lookAt(0, 0, 0);

// Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Light
const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(5, 10, 5);
scene.add(light);

scene.add(new THREE.AmbientLight(0xffffff, 0.5));

// Ground
const ground = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.2, 200),
    new THREE.MeshStandardMaterial({ color: 0x228822 })
);

ground.position.y = -0.2;
scene.add(ground);

// Road
const road = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.1, 200),
    new THREE.MeshStandardMaterial({ color: 0x333333 })
);

road.position.y = -0.08;
scene.add(road);

// Road Lines
for (let i = 0; i < 30; i++) {

    const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.03, 2),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
    );

    line.position.set(0, 0, -i * 6);
    scene.add(line);
}

// Car
const car = new THREE.Group();

// Car Body
const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.6, 2.5),
    new THREE.MeshStandardMaterial({ color: 0xff0000 })
);

body.position.y = 0.6;
car.add(body);

// Car Top
const top = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.6, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x222222 })
);

top.position.set(0, 1.15, -0.2);
car.add(top);

// Wheels
for (let x of [-0.8, 0.8]) {
    for (let z of [-0.8, 0.8]) {

        const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.35, 0.35, 0.2, 16),
            new THREE.MeshStandardMaterial({ color: 0x111111 })
        );

        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.35, z);
        car.add(wheel);
    }
}

car.position.set(0, 0, 3);
scene.add(car);

// Obstacles
const obstacles = [];

function createObstacle() {

    const obstacle = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.5, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xffff00 })
    );

    obstacle.position.set(
        [-3, 0, 3][Math.floor(Math.random() * 3)],
        0.75,
        -80
    );

    scene.add(obstacle);
    obstacles.push(obstacle);
}

setInterval(createObstacle, 1800);

// Controls
let keys = {};

document.addEventListener("keydown", e => {
    keys[e.key] = true;
});

document.addEventListener("keyup", e => {
    keys[e.key] = false;
});

// Game
let score = 0;
let gameRunning = true;

function animate() {

    requestAnimationFrame(animate);

    if (!gameRunning) return;

    // Car Movement
    if (keys["ArrowLeft"] || keys["a"]) {
        car.position.x -= 0.12;
    }

    if (keys["ArrowRight"] || keys["d"]) {
        car.position.x += 0.12;
    }

    if (keys["ArrowUp"] || keys["w"]) {
        car.position.z -= 0.12;
    }

    if (keys["ArrowDown"] || keys["s"]) {
        car.position.z += 0.12;
    }

    car.position.x = THREE.MathUtils.clamp(
        car.position.x, -4, 4
    );

    // Obstacle Movement
    obstacles.forEach((obstacle, index) => {

        obstacle.position.z += 0.35;

        // Collision
        if (
            Math.abs(car.position.x - obstacle.position.x) < 1.3 &&
            Math.abs(car.position.z - obstacle.position.z) < 1.8
        ) {
            gameRunning = false;
            document.getElementById("gameOver").style.display = "block";
        }

        // Remove Obstacles
        if (obstacle.position.z > 15) {
            scene.remove(obstacle);
            obstacles.splice(index, 1);
            score++;

            document.getElementById("score").innerText =
                "Score: " + score;
        }
    });

    renderer.render(scene, camera);
}

animate();

// Screen Resize
window.addEventListener("resize", () => {

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});