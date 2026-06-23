document.addEventListener('DOMContentLoaded', function() {
    initParticleSystem();
    initThreeJS();
    initCountdown();
    initScrollAnimations();
    initFormValidation();
    initNavigation();
});

function initParticleSystem() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    const particleCount = 100;
    const connectionDistance = 100;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 2 + 1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
            this.x = Math.max(0, Math.min(canvas.width, this.x));
            this.y = Math.max(0, Math.min(canvas.height, this.y));
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 180, 216, 0.8)';
            ctx.shadowColor = '#00b4d8';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < connectionDistance) {
                    const opacity = 1 - (distance / connectionDistance);
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = 'rgba(0, 180, 216, ' + (opacity * 0.3) + ')';
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        drawConnections();
        requestAnimationFrame(animate);
    }

    resizeCanvas();
    initParticles();
    animate();

    window.addEventListener('resize', () => {
        resizeCanvas();
        initParticles();
    });
}

function initThreeJS() {
    const container = document.getElementById('threejs-container');
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    const pointLight = new THREE.PointLight(0x00b4d8, 1, 100);
    pointLight.position.set(0, 0, 10);
    scene.add(pointLight);

    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambientLight);

    const nucleusGeometry = new THREE.SphereGeometry(0.5, 32, 32);
    const nucleusMaterial = new THREE.MeshStandardMaterial({
        color: 0x00b4d8,
        emissive: 0x00b4d8,
        emissiveIntensity: 0.5
    });
    const nucleus = new THREE.Mesh(nucleusGeometry, nucleusMaterial);
    scene.add(nucleus);

    const glowGeometry = new THREE.SphereGeometry(0.55, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x00b4d8,
        transparent: true,
        opacity: 0.2
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glow);

    const electronColors = [0xff006e, 0x8338ec, 0x00b4d8];
    const electrons = [];
    const electronGlowMeshes = [];
    const orbitRadii = [2.5, 2.5, 2.5];
    const orbitSpeeds = [0.003, 0.004, 0.005];
    const orbitPlanes = [0, Math.PI / 3, 2 * Math.PI / 3];

    electronColors.forEach((color, index) => {
        const electronGeometry = new THREE.SphereGeometry(0.2, 32, 32);
        const electronMaterial = new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.5
        });
        const electron = new THREE.Mesh(electronGeometry, electronMaterial);
        scene.add(electron);
        electrons.push(electron);

        const electronGlowGeometry = new THREE.SphereGeometry(0.25, 32, 32);
        const electronGlowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.3
        });
        const electronGlow = new THREE.Mesh(electronGlowGeometry, electronGlowMaterial);
        scene.add(electronGlow);
        electronGlowMeshes.push(electronGlow);

        const orbitGeometry = new THREE.BufferGeometry();
        const orbitPoints = [];
        for (let i = 0; i <= 64; i++) {
            const angle = (i / 64) * Math.PI * 2;
            orbitPoints.push(Math.cos(angle) * orbitRadii[index], 0, Math.sin(angle) * orbitRadii[index]);
        }
        orbitGeometry.setAttribute('position', new THREE.Float32BufferAttribute(orbitPoints, 3));
        const orbitMaterial = new THREE.LineBasicMaterial({
            color: 0x00b4d8,
            transparent: true,
            opacity: 0.3
        });
        const orbitLine = new THREE.Line(orbitGeometry, orbitMaterial);
        scene.add(orbitLine);
    });

    let mouseX = 0;
    let mouseY = 0;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    let time = 0;
    function animate() {
        time += 0.01;
        nucleus.rotation.x += 0.01;
        nucleus.rotation.y += 0.01;
        glow.rotation.copy(nucleus.rotation);

        electrons.forEach((electron, index) => {
            const angle = time * orbitSpeeds[index] * 1000;
            const x = Math.cos(angle) * orbitRadii[index];
            const y = Math.sin(angle + orbitPlanes[index]) * 0.5;
            const z = Math.sin(angle) * orbitRadii[index];
            electron.position.set(x, y, z);
            electronGlowMeshes[index].position.copy(electron.position);
        });

        camera.position.x += (mouseX * 2 - camera.position.x) * 0.05;
        camera.position.y += (mouseY * 2 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }

    animate();

    window.addEventListener('resize', () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    });
}

function initCountdown() {
    const targetDate = new Date('April 20, 2027 00:00:00').getTime();

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = targetDate - now;

        if (distance < 0) {
            document.getElementById('days').textContent = '00';
            document.getElementById('hours').textContent = '00';
            document.getElementById('minutes').textContent = '00';
            document.getElementById('seconds').textContent = '00';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById('days').textContent = String(days).padStart(2, '0');
        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');

        document.querySelectorAll('.countdown-pod').forEach(pod => {
            pod.classList.add('quantum-flicker');
            setTimeout(() => {
                pod.classList.remove('quantum-flicker');
            }, 300);
        });
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
}

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.event-card').forEach(card => {
        observer.observe(card);
    });
}

function initFormValidation() {
    const form = document.getElementById('registration-form');
    if (!form) return;

    const fields = ['name', 'student-id', 'email', 'college', 'event-select'];

    function validateName(name) {
        return name.length >= 3;
    }

    function validateStudentId(id) {
        return /^[0-9]{6,12}$/.test(id);
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function validateCollege(college) {
        return college.trim().length > 0;
    }

    function validateEvent(event) {
        return event !== '';
    }

    function showError(inputId, message) {
        const input = document.getElementById(inputId);
        const error = document.getElementById(inputId + '-error');
        if (input) {
            input.classList.add('error');
        }
        if (error) {
            error.textContent = message;
            error.style.display = 'block';
        }
    }

    function clearError(inputId) {
        const input = document.getElementById(inputId);
        const error = document.getElementById(inputId + '-error');
        if (input) {
            input.classList.remove('error');
        }
        if (error) {
            error.textContent = '';
            error.style.display = 'none';
        }
    }

    fields.forEach(field => {
        const input = document.getElementById(field);
        if (input) {
            input.addEventListener('blur', () => {
                let isValid = false;
                switch (field) {
                    case 'name':
                        isValid = validateName(input.value);
                        if (!isValid) showError(field, 'Name must be at least 3 characters');
                        break;
                    case 'student-id':
                        isValid = validateStudentId(input.value);
                        if (!isValid) showError(field, 'Student ID must be 6-12 digits');
                        break;
                    case 'email':
                        isValid = validateEmail(input.value);
                        if (!isValid) showError(field, 'Please enter a valid email');
                        break;
                    case 'college':
                        isValid = validateCollege(input.value);
                        if (!isValid) showError(field, 'College name is required');
                        break;
                    case 'event-select':
                        isValid = validateEvent(input.value);
                        if (!isValid) showError(field, 'Please select an event');
                        break;
                }
                if (isValid) clearError(field);
            });
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = {
            name: document.getElementById('name').value,
            studentId: document.getElementById('student-id').value,
            email: document.getElementById('email').value,
            college: document.getElementById('college').value,
            event: document.getElementById('event-select').value,
            timestamp: new Date().toISOString()
        };

        let isValid = true;

        if (!validateName(formData.name)) {
            showError('name', 'Name must be at least 3 characters');
            isValid = false;
        }

        if (!validateStudentId(formData.studentId)) {
            showError('student-id', 'Student ID must be 6-12 digits');
            isValid = false;
        }

        if (!validateEmail(formData.email)) {
            showError('email', 'Please enter a valid email');
            isValid = false;
        }

        if (!validateCollege(formData.college)) {
            showError('college', 'College name is required');
            isValid = false;
        }

        if (!validateEvent(formData.event)) {
            showError('event-select', 'Please select an event');
            isValid = false;
        }

        if (!isValid) {
            form.classList.add('shake');
            setTimeout(() => {
                form.classList.remove('shake');
            }, 500);
            return;
        }

        console.log('Registration Data:', JSON.stringify(formData, null, 2));

        form.style.display = 'none';
        const successMessage = document.getElementById('success-message');
        successMessage.style.display = 'block';

        setTimeout(() => {
            form.reset();
            form.style.display = 'block';
            successMessage.style.display = 'none';
            fields.forEach(field => clearError(field));
        }, 3000);
    });
}

function initNavigation() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const navbarHeight = document.getElementById('navbar').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(13, 2, 33, 0.9)';
            navbar.style.backdropFilter = 'blur(10px)';
        } else {
            navbar.style.background = 'transparent';
            navbar.style.backdropFilter = 'none';
        }
    });

    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }
}