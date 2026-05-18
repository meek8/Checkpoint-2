/**
 * Application State
 */
const state = {
    currentView: 'home',
    generatedToken: null,
    isAuthenticated: false,
    // Configuration details for external datasets
    airtable: {
        baseId: 'appoG9FS9b58hwloT/tblg5V5JcBO1uCMou/viwor4yAb2bPUucXH',
        tableName: 'SummerBooks',
        apiKey: 'YpatQhtE1crWLnHLiG.1761390f63fc8f804701b45dcb7c9c1a04fd321f9fceb6d8335c753db3f66609' // Treat securely in production
    }
};

/**
 * SPA Router Engine
 */
function navigate(viewName) {
    // 1. Hide all views
    document.querySelectorAll('.View').forEach(view => {
        view.classList.add('Hidden');
    });

    // 2. Unhide the requested view
    const targetView = document.querySelector(`#view-${viewName}`);
    if (targetView) {
        targetView.classList.remove('Hidden');
        state.currentView = viewName;
    }
    
    window.scrollTo(0, 0);
    console.log(`🗺️ Navigated route to: ${viewName}`);
}

/**
 * Registration API Layer (Local Client Dataset Engine)
 */
function handleSignUp(event) {
    event.preventDefault();
    
    const name = document.querySelector('#member-name').value;
    const email = document.querySelector('#member-email').value;
    
    // Simulate generation of a secure cryptographic hash code
    const randomToken = 'READ-SUMMER-' + Math.floor(100000 + Math.random() * 900000);
    state.generatedToken = randomToken;
    
    // Render feedback loop interface element
    const successBox = document.querySelector('#signup-success');
    successBox.innerHTML = `
        <h3>🎉 Registration Approved, ${name}!</h3>
        <p>Your unique API entry authorization token has been initialized:</p>
        <code style="display:block; font-size:20px; background:#f4f4f4; padding:12px; margin:12px 0; text-align:center; border-radius:8px; color:#E60023; font-weight:bold;">${randomToken}</code>
        <p>Copy this key and paste it directly into the <strong>Summer List</strong> tab to unlock your curation access payload.</p>
    `;
    successBox.classList.remove('Hidden');
    document.querySelector('#signup-form').reset();
}

/**
 * Access Code Gate Verification System
 */
function verifyGateCode() {
    const inputField = document.querySelector('#passcode-input');
    const errorMsg = document.querySelector('#gate-error');
    
    // Validate entry against active user state variable token
    if (state.generatedToken && inputField.value.trim() === state.generatedToken) {
        state.isAuthenticated = true;
        errorMsg.classList.add('Hidden');
        document.querySelector('#auth-gate').classList.add('Hidden');
        document.querySelector('#protected-content').classList.remove('Hidden');
        
        // Execute external asynchronous microservice API extraction pipeline
        fetchAirtableReadingList();
    } else {
        errorMsg.classList.remove('Hidden');
    }
}

/**
 * External REST API Architecture Request (Airtable Fetch Pipeline)
 */
async function fetchAirtableReadingList() {
    const gridContainer = document.querySelector('#books-grid');
    
    // Setup API Request context endpoint parameters
    const url = `https://api.airtable.com/v0/${state.airtable.baseId}/${state.airtable.tableName}`;
    
    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${state.airtable.apiKey}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Airtable HTTP error telemetry status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Clear container lifecycle loading node
        gridContainer.innerHTML = '';
        
        // Loop over returned rows inside data payload array and append DOM element blocks
        if(data.records && data.records.length > 0) {
            data.records.forEach(record => {
                const title = record.fields.Title || 'Untitled Book';
                const description = record.fields.Description || 'No description provided.';
                const genre = record.fields.Genre || 'Summer Pick';
                
                // Construct clean isolated object block nodes via component template
                const card = document.createElement('div');
                card.className = 'Book-card';
                card.innerHTML = `
                    <span class="Book-tag">${genre}</span>
                    <h3>${title}</h3>
                    <p>${description}</p>
                `;
                gridContainer.appendChild(card);
            });
        } else {
            gridContainer.innerHTML = '<p>Your database pipeline is currently connected but empty.</p>';
        }
        
    } catch (error) {
        console.error('API Fail:', error);
        // Fail-safe payload data backup if Airtable keys are not yet configured properly
        loadFallbackDataset();
    }
}

/**
 * Fallback Local Framework Dataset (If external credentials are unconfigured)
 */
function loadFallbackDataset() {
    const gridContainer = document.querySelector('#books-grid');
    console.warn("⚠️ Utilizing local recovery fallback array dataset.");
    
    const sampleBooks = [
        { fields: { Title: "The Azure Horizon", Description: "A compelling tactical overview tracking mid-century seaside design choices.", Genre: "Fiction" } },
        { fields: { Title: "Minimalist Spaces", Description: "An exploration into structural architecture and functional design layout philosophies.", Genre: "Design" } },
        { fields: { Title: "JavaScript & The Cloud", Description: "Deep technical breakdowns detailing decoupled frameworks and scalable SPA architecture.", Genre: "Technology" } }
    ];
    
    gridContainer.innerHTML = '';
    sampleBooks.forEach(record => {
        const card = document.createElement('div');
        card.className = 'Book-card';
        card.innerHTML = `
            <span class="Book-tag">${record.fields.Genre}</span>
            <h3>${record.fields.Title}</h3>
            <p>${record.fields.Description}</p>
        `;
        gridContainer.appendChild(card);
    });
}
