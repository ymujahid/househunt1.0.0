// APP STATE
let currentUser = null;

// DOM Elements
const appContent = document.getElementById('app-content');
const navActions = document.getElementById('nav-actions');

// ROUTER & VIEWS
function render() {
    // Determine route based on hash or state
    const hash = window.location.hash || '#home';
    
    updateNav();
    
    switch(hash) {
        case '#home':
            renderHome();
            break;
        case '#signup':
            renderSignup();
            break;
        case '#hunt':
            if(!currentUser) { window.location.hash = '#signup'; break; }
            renderHunt();
            break;
        case '#payment':
            if(!currentUser) { window.location.hash = '#signup'; break; }
            renderPayment();
            break;
        case '#contract':
            if(!currentUser) { window.location.hash = '#signup'; break; }
            renderContract();
            break;
        default:
            renderHome();
    }
}

// NAVIGATION
function updateNav() {
    if (currentUser) {
        navActions.innerHTML = `
            <span style="font-weight: 600; color: var(--primary-blue); margin-right: 15px;">Hi, ${currentUser}</span>
            <a href="#home" class="btn btn-outline" style="padding: 0.4rem 1rem;">Logout</a>
        `;
        // Setup simple logout handler logic here by catching home click when logged in
        navActions.querySelector('a').addEventListener('click', () => { currentUser = null; });
    } else {
        navActions.innerHTML = `
            <a href="#signup" class="btn btn-primary">Sign up for free</a>
        `;
    }
}

// ====================== VIEWS ======================

// 1. Landing View (Problem Story & Value Proposition)
function renderHome() {
    appContent.innerHTML = `
        <div class="view-section hero">
            <h1 class="brand-text" style="font-size: 4rem;">househunt</h1>
            
            <div class="card" style="max-width: 800px; background: rgba(255,255,255,0.7); backdrop-filter: blur(10px);">
                <h3 style="color: var(--accent-orange); margin-bottom: 1rem;">The Frustration...</h3>
                <p><strong>A tech-savvy house seeker</strong> enters their favorite house renting app to secure a home that is perfect for their budget, needs, and lifestyle. After hours of scrolling and searching, they finally drop their phone out of frustration.</p>
            </div>

            <div class="card" style="max-width: 800px; border-left: 4px solid var(--light-blue);">
                <h3 style="margin-bottom: 1rem;">Our Value Proposition</h3>
                <p><strong><span class="brand-name">househunt</span> is your AI-powered partner for finding the perfect home.</strong></p>
                <p><span class="brand-name">househunt</span> streamlines your search, matches you with ideal properties, and guides you to closing the deal, making your home securement journey seamless and stress-free.</p>
            </div>

            <div class="d-flex gap-1 mt-2">
                <a href="#signup" class="btn btn-accent px-4" style="font-size: 1.2rem;">Start a hunt <span style="font-size: 1.5rem;">→</span></a>
            </div>
            
            <div class="d-flex gap-2 justify-center" style="margin-top: 3rem; color: var(--primary-blue); font-weight: 600;">
                <span>✓ Timely Feedback</span>
                <span>✓ Transparent Pricing</span>
                <span>✓ Reliable Contract Process</span>
            </div>
        </div>
    `;
}

// 2. Sign Up View (Sign up for free)
function renderSignup() {
    appContent.innerHTML = `
        <div class="view-section" style="max-width: 500px; margin: 2rem auto;">
            <div class="card text-center">
                <h2 class="mb-2">Create Your Account</h2>
                <form id="signupForm">
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" id="emailInput" class="form-control" placeholder="you@example.com" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" class="form-control" placeholder="Create a secure password" required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Sign Up</button>
                </form>
            </div>
        </div>
    `;

    document.getElementById('signupForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('emailInput').value;
        const btn = e.target.querySelector('button');
        btn.innerHTML = 'Signing up...';
        
        try {
            const res = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            if (data.status === 'success') {
                currentUser = data.user;
                showToast('Account created successfully!');
                window.location.hash = '#hunt';
            }
        } catch (err) {
            showToast('Signup failed via API, logging in offline mode');
            // Offline fallback
            currentUser = email;
            window.location.hash = '#hunt';
        }
    });
}

// 3. Start a Hunt (Timely Feedback)
function renderHunt() {
    appContent.innerHTML = `
        <div class="view-section">
            <div class="text-center mb-2">
                <h2>Start Your <span class="brand-name">househunt</span></h2>
                <p>Tell our AI what you're looking for, and experience our promise of <strong>Timely Feedback</strong>.</p>
            </div>
            
            <div class="card" id="huntFormContainer" style="max-width: 600px; margin: 0 auto;">
                <form id="huntForm">
                    <div class="form-group">
                        <label>Preferred Locations (e.g. Downtown, Suburbs)</label>
                        <input type="text" class="form-control" required>
                    </div>
                    <div class="d-flex gap-1">
                        <div class="form-group" style="flex:1;">
                            <label>Budget (Monthly)</label>
                            <input type="number" class="form-control" placeholder="$" required>
                        </div>
                        <div class="form-group" style="flex:1;">
                            <label>Bedrooms</label>
                            <input type="number" class="form-control" min="1" required>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-accent" style="width: 100%;">Find Matches Now</button>
                </form>
            </div>
            
            <div id="aiProgressContainer" class="card text-center" style="display:none; max-width: 600px; margin: 0 auto;">
                <h3 style="color: var(--primary-blue); display:flex; justify-center; align-items:center; gap: 10px; justify-content:center;">
                    <span class="pulsing-dot"></span> AI is analyzing properties...
                </h3>
                <p style="color: var(--dark-gray); margin-top: 0.5rem;" id="progressText">Checking database against your preferences...</p>
                <div class="progress-container">
                    <div class="progress-bar" id="progressBar"></div>
                </div>
                <div class="mt-2 text-center" style="font-size: 0.85rem; color: #888;">
                    <strong>Timely Feedback Promise:</strong> You will get results in less than 5 seconds. No more endless scrolling.
                </div>
            </div>

            <div id="matchesContainer" style="display:none;">
                <h3 class="text-center mt-2 mb-1">Your Perfect Matches</h3>
                <div class="matches-grid" id="matchesGrid"></div>
                <div class="text-center mt-2">
                    <a href="#payment" class="btn btn-primary px-4">Proceed to secure one of these</a>
                </div>
            </div>
        </div>
    `;

    document.getElementById('huntForm').addEventListener('submit', (e) => {
        e.preventDefault();
        document.getElementById('huntFormContainer').style.display = 'none';
        document.getElementById('aiProgressContainer').style.display = 'block';
        
        let progress = 0;
        const bar = document.getElementById('progressBar');
        const text = document.getElementById('progressText');
        
        const interval = setInterval(() => {
            progress += 25;
            bar.style.width = progress + '%';
            if(progress === 50) text.innerText = 'Filtering by budget and lifestyle...';
            if(progress === 75) text.innerText = 'Finalizing top AI matches...';
            
            if(progress >= 100) {
                clearInterval(interval);
                fetchMatches();
            }
        }, 600);
    });
}

async function fetchMatches() {
    document.getElementById('aiProgressContainer').style.display = 'none';
    const container = document.getElementById('matchesContainer');
    const grid = document.getElementById('matchesGrid');
    
    try {
        const res = await fetch('/api/hunts', { method: 'POST' });
        const data = await res.json();
        
        grid.innerHTML = data.matches.map(m => `
            <div class="card" style="margin-bottom: 0;">
                <div style="height: 150px; background: #eee; border-radius: 8px; margin-bottom: 1rem; display:flex; align-items:center; justify-content:center; color: #aaa;">Property Image</div>
                <h4 style="margin-bottom: 0.5rem;">${m.address}</h4>
                <p style="color: var(--accent-orange); font-weight: bold; font-size: 1.2rem;">${m.price}</p>
                <div class="trust-badge" style="margin-top: 1rem; font-size: 0.8rem; padding: 0.2rem 0.6rem; background: #e3f2fd; color: var(--primary-blue);">
                    100% Match
                </div>
            </div>
        `).join('');
        container.style.display = 'block';
        showToast(data.message);
    } catch {
       showToast("Failed to load matches. (Offline mode)");
    }
}

// 4. Hunt Fee Payment (Transparent Pricing)
function renderPayment() {
    appContent.innerHTML = `
        <div class="view-section text-center">
            <h2 class="mb-1">Secure Your Home</h2>
            <p>Our promise of <strong>Transparent Pricing</strong>. What you see is exactly what you pay.</p>
            
            <div class="card text-left" style="max-width: 500px; margin: 2rem auto;">
                <div class="receipt-box">
                    <h3 class="mb-1" style="color: var(--dark-gray); text-align:center;">Fee Breakdown</h3>
                    <div class="receipt-line">
                        <span>First Month Rent Deposit</span>
                        <span>$1,500.00</span>
                    </div>
                    <div class="receipt-line">
                        <span>Background Check Fee (Cost)</span>
                        <span>$45.00</span>
                    </div>
                    <div class="receipt-line">
                        <span><span class="brand-name">househunt</span> Success Fee</span>
                        <span>$99.00</span>
                    </div>
                    <div class="receipt-line total">
                        <span>Total Due Today</span>
                        <span>$1,644.00</span>
                    </div>
                </div>
                
                <div style="background: rgba(111, 182, 230, 0.1); padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; font-size: 0.9rem;">
                    <strong>Notice:</strong> We guarantee absolutely ZERO hidden setup fees, administrative fees, or sudden surges. We stand by our transparent pricing policy.
                </div>

                <form id="paymentForm">
                    <div class="form-group">
                        <label>Card Number</label>
                        <input type="text" class="form-control" placeholder="**** **** **** ****" required>
                    </div>
                    <button type="submit" class="btn btn-accent" style="width: 100%;">Pay Securely</button>
                </form>
            </div>
        </div>
    `;

    document.getElementById('paymentForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button');
        btn.innerHTML = 'Processing...';
        
        try {
            const res = await fetch('/api/payments', { method: 'POST' });
            const data = await res.json();
            if (data.status === 'success') {
                showToast(data.message);
                window.location.hash = '#contract';
            }
        } catch {
            showToast('Payment successful (Offline Mode)');
            window.location.hash = '#contract';
        }
    });
}

// 5. Close the Deal (Reliable Contract Process)
function renderContract() {
    appContent.innerHTML = `
        <div class="view-section text-center">
            <h2 class="mb-1">Close the Deal</h2>
            <p>Experience our <strong>Reliable Contract Process</strong>. Review, sign, and move in safely.</p>
            
            <div class="card text-left" style="max-width: 700px; margin: 2rem auto;">
                <div class="d-flex justify-center mb-2">
                    <div class="trust-badge" style="font-size: 1rem; padding: 0.8rem 1.5rem;">
                        <span style="font-size: 1.2rem;">🔒</span> Verified & Legally Binding
                    </div>
                </div>
                
                <div style="height: 300px; overflow-y: scroll; border: 1px solid #ccc; padding: 1.5rem; background: #f9f9f9; border-radius: 8px; font-family: monospace;">
                    <h3 style="text-align:center; margin-bottom: 1rem;">Standard Residential Lease Agreement</h3>
                    <p>This Lease Agreement is entered into by and between the Landlord and ${currentUser || 'the Tenant'}.</p>
                    <p>1. <strong>Term:</strong> The lease shall commence immediately upon signing.<br>...</p>
                    <p>2. <strong>Rent:</strong> Tenant agrees to pay rent directly according to the strict transparent pricing terms established by the <span class="brand-name">househunt</span> platform.</p>
                    <br><br><br>
                    <p style="text-align:center; color: #bbb;">[End of Document]</p>
                </div>
                
                <div class="mt-2 text-center">
                    <button id="signBtn" class="btn btn-primary" style="font-size: 1.2rem; padding: 1rem 3rem;">I Agree and Sign Contract</button>
                </div>
            </div>
            
            <div id="successMessage" style="display:none; color: #2e7d32;">
                <h1 style="font-size: 4rem;">🎉</h1>
                <h2>Congratulations!</h2>
                <p>Your lease is signed and your home securement journey is complete.</p>
            </div>
        </div>
    `;

    document.getElementById('signBtn').addEventListener('click', async (e) => {
        e.target.innerHTML = 'Signing digitally...';
        e.target.disabled = true;
        
        try {
            await fetch('/api/contracts', { method: 'POST' });
        } catch {} // Ignore error for mock flow
        
        setTimeout(() => {
            document.querySelector('.card').style.display = 'none';
            document.getElementById('successMessage').style.display = 'block';
            showToast('Deal closed successfully!');
        }, 1500);
    });
}

// UTILS
function showToast(msg) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = msg;
    container.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 4000);
}

// INIT
window.addEventListener('hashchange', render);
render();
