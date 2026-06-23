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
    camera.position.z = 4.5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // 1. Dual-wireframe Torus Knot (Cyan & Pink) for Moiré Effect
    const knotGeometry = new THREE.TorusKnotGeometry(1.1, 0.35, 120, 16);
    
    const materialCyan = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        wireframe: true,
        transparent: true,
        opacity: 0.85
    });
    const knotCyan = new THREE.Mesh(knotGeometry, materialCyan);
    scene.add(knotCyan);

    const materialPink = new THREE.MeshBasicMaterial({
        color: 0xff007f,
        wireframe: true,
        transparent: true,
        opacity: 0.5
    });
    const knotPink = new THREE.Mesh(knotGeometry, materialPink);
    knotPink.scale.set(0.96, 0.96, 0.96);
    scene.add(knotPink);

    // 2. Cyber Yellow Orbiting Particle Cloud
    const particleCount = 150;
    const particlesGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const particleData = [];

    for (let i = 0; i < particleCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 1.8 + Math.random() * 1.5;

        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);

        particleData.push({
            angleSpeed: 0.002 + Math.random() * 0.003,
            yPulseSpeed: 1 + Math.random() * 2,
            yPulseAmp: 0.05 + Math.random() * 0.05,
            phase: Math.random() * Math.PI
        });
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMaterial = new THREE.PointsMaterial({
        color: 0xffe600,
        size: 0.06,
        transparent: true,
        opacity: 0.9
    });
    const particleSystem = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particleSystem);

    let mouseX = 0;
    let mouseY = 0;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    let time = 0;
    function animate() {
        time += 0.01;

        // Rotate knots in opposite directions
        knotCyan.rotation.x += 0.006;
        knotCyan.rotation.y += 0.009;

        knotPink.rotation.x -= 0.004;
        knotPink.rotation.y -= 0.007;

        // Animate particles in orbital path and wave pulse
        const positionsArr = particlesGeometry.attributes.position.array;
        for (let i = 0; i < particleCount; i++) {
            const data = particleData[i];
            const x = positionsArr[i * 3];
            const z = positionsArr[i * 3 + 2];
            positionsArr[i * 3] = x * Math.cos(data.angleSpeed) - z * Math.sin(data.angleSpeed);
            positionsArr[i * 3 + 2] = x * Math.sin(data.angleSpeed) + z * Math.cos(data.angleSpeed);
            positionsArr[i * 3 + 1] += Math.sin(time * data.yPulseSpeed + data.phase) * 0.002;
        }
        particlesGeometry.attributes.position.needsUpdate = true;

        // Camera mouse tracking
        camera.position.x += (mouseX * 1.5 - camera.position.x) * 0.05;
        camera.position.y += (mouseY * 1.5 - camera.position.y) * 0.05;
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

    const fields = ['name', 'student-id', 'email', 'event-select'];

    function validateName(name) {
        return name.length >= 3;
    }

    function validateStudentId(id) {
        return /^[a-zA-Z]{2}[0-9]{2}[a-zA-Z]{1}[0-9]{4}$/.test(id);
    }

    function validateEmail(email) {
        const emailLower = email.toLowerCase().trim();
        return /^[^\s@]+@iiitdm\.ac\.in$/.test(emailLower);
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
                        if (!isValid) showError(field, 'Student ID must match format TTNNTNNNN (e.g. CS21B1000)');
                        break;
                    case 'email':
                        isValid = validateEmail(input.value);
                        if (!isValid) showError(field, 'Email must end strictly with @iiitdm.ac.in');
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
            event: document.getElementById('event-select').value,
            timestamp: new Date().toISOString()
        };

        let isValid = true;

        if (!validateName(formData.name)) {
            showError('name', 'Name must be at least 3 characters');
            isValid = false;
        }

        if (!validateStudentId(formData.studentId)) {
            showError('student-id', 'Student ID must match format TTNNTNNNN (e.g. CS21B1000)');
            isValid = false;
        }

        if (!validateEmail(formData.email)) {
            showError('email', 'Email must end strictly with @iiitdm.ac.in');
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

        console.log('=== REGISTRATION FORM SUBMISSION ===');
        console.log('Name:', formData.name);
        console.log('Student ID:', formData.studentId);
        console.log('Email:', formData.email);
        console.log('Event:', formData.event);
        console.log('Timestamp:', formData.timestamp);
        console.log('====================================');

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
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(10, 6, 20, 0.95)';
            navbar.style.borderBottom = 'var(--border-width) solid var(--cyber-cyan)';
        } else {
            navbar.style.background = 'var(--bg-primary)';
            navbar.style.borderBottom = 'var(--border-width) solid var(--border-color)';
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