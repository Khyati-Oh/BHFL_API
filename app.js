const API_URL = 'http://localhost:3000';
let currentTab = 'fibonacci';

function switchTab(tabName) {
    currentTab = tabName;

    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');

    document.querySelectorAll('.input-group').forEach(input => {
        input.style.display = 'none';
    });

    document.getElementById(tabName + '-input').style.display = 'block';

    hideResult();
}

async function handleSubmit(event) {
    event.preventDefault();
    
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loader"></span>';

    hideResult();

    try {
        let payload = {};
        let value;

        if (currentTab === 'fibonacci') {
            value = parseInt(document.getElementById('fib-value').value);
            if (isNaN(value) || value < 0) {
                throw new Error('Please enter a valid non-negative number');
            }
            payload[currentTab] = value;
        } else if (currentTab === 'AI') {
            value = document.getElementById('ai-value').value.trim();
            if (!value) {
                throw new Error('Please enter a question');
            }
            payload[currentTab] = value;
        } else {
            value = document.getElementById(currentTab + '-value').value;
            const numbers = value.split(',')
                .map(n => parseInt(n.trim()))
                .filter(n => !isNaN(n));
            
            if (numbers.length === 0) {
                throw new Error('Please enter valid numbers separated by commas');
            }
            payload[currentTab] = numbers;
        }

        const response = await fetch(`${API_URL}/bfhl`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (data.is_success) {
            showResult(true, data);
        } else {
            showResult(false, data.message || 'An error occurred');
        }

    } catch (error) {
        showResult(false, error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Calculate';
    }
}

async function checkHealth() {
    hideResult();
    
    try {
        const response = await fetch(`${API_URL}/health`);
        const data = await response.json();
        
        if (data.is_success) {
            showResult(true, data, true);
        } else {
            showResult(false, 'Health check failed');
        }
    } catch (error) {
        showResult(false, 'Failed to connect to API: ' + error.message);
    }
}

function showResult(isSuccess, data, isHealth = false) {
    const resultCard = document.getElementById('resultCard');
    const resultTitle = document.getElementById('resultTitle');
    const resultData = document.getElementById('resultData');

    resultCard.className = 'result-card show ' + (isSuccess ? 'result-success' : 'result-error');
    
    if (isSuccess) {
        resultTitle.textContent = isHealth ? '✅ API is Healthy!' : '✅ Success!';
        
        if (isHealth) {
            resultData.innerHTML = `
                <p><strong>Email:</strong> ${data.official_email}</p>
                <p style="margin-top: 10px;">API is running smoothly!</p>
            `;
        } else {
            let displayData = data.data;
            if (Array.isArray(displayData)) {
                displayData = displayData.join(', ');
            }
            
            resultData.innerHTML = `
                <p><strong>Email:</strong> ${data.official_email}</p>
                <p><strong>Result:</strong></p>
                <pre>${JSON.stringify(data.data, null, 2)}</pre>
            `;
        }
    } else {
        resultTitle.textContent = '❌ Error';
        resultData.innerHTML = `<p>${typeof data === 'string' ? data : data.message}</p>`;
    }
}

function hideResult() {
    document.getElementById('resultCard').classList.remove('show');
}

function clearForm() {
    document.getElementById('calculatorForm').reset();
    hideResult();
}
