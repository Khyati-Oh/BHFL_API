const express = require(`express`);
const app = express();
app.use(express.json());

const path = require('path');
app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

function generateFibonacci(n) {
  if (n <= 0) return [];
  if (n === 1) return [0];
  
  const fib = [0, 1];
  for (let i = 2; i < n; i++) {
    fib.push(fib[i - 1] + fib[i - 2]);
  }
  return fib.slice(0, n);
}

function isPrime(num) {
  if (num < 2) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;
  
  for (let i = 3; i <= Math.sqrt(num); i += 2) {
    if (num % i === 0) return false;
  }
  return true;
}

function filterPrimes(arr) {
  return arr.filter(num => isPrime(num));
}

function gcd(a, b) {
  while (b !== 0) {
    let temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

function lcmTwo(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function calculateLCM(arr) {
  return arr.reduce((acc, num) => lcmTwo(acc, num));
}

function calculateHCF(arr) {
  return arr.reduce((acc, num) => gcd(acc, num));
}

const API_KEY = 'AIzaSyCSFB25MtsV_LOnbOiT1za5Sb3RtvDahgw'
async function getAIResponse(question) {

  
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;
    
    const prompt =  `Answer this question in a single word or very brief phrase: ${question}` 
    
    console.log('Calling Gemini API...');
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents : [ {
            parts:[{text:prompt}]
        }]
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API Error Response:', errorText);
      throw new Error(`API returned status ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Gemini API Success:', JSON.stringify(data, null, 2));
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      console.error('Unexpected API response structure:', data);
      throw new Error('Invalid API response structure');
    }
    
    const aiAnswer = data.candidates[0].content.parts[0].text.trim();
    
    const firstWord = aiAnswer.split(/[\s,]+/)[0];
    console.log('AI Answer:', firstWord);
    
    return firstWord;
    
  } catch (error) {
    console.error('AI Error Details:', error.message);
    throw error;
  }
}


app.post('/bfhl', async (req, res) => {
  try {
    const body = req.body;
    const officialEmail = "khyati1283.be23@chitkarauniversity.edu.in";
    
    const validKeys = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];
    const providedKeys = Object.keys(body).filter(key => validKeys.includes(key));
    
    if (providedKeys.length === 0) {
      return res.status(400).json({
        is_success: false,
        message: "No valid operation key provided"
      });
    }
    
    if (providedKeys.length > 1) {
      return res.status(400).json({
        is_success: false,
        message: "Multiple operation keys provided. Only one allowed."
      });
    }
    
    const key = providedKeys[0];
    let data;
    
    switch (key) {
      case 'fibonacci':
        if (typeof body.fibonacci !== 'number' || body.fibonacci < 0) {
          return res.status(400).json({
            is_success: false,
            message: "Invalid fibonacci input. Must be a non-negative integer."
          });
        }
        data = generateFibonacci(body.fibonacci);
        break;
        
      case 'prime':
        if (!Array.isArray(body.prime)) {
          return res.status(400).json({
            is_success: false,
            message: "Invalid prime input. Must be an array."
          });
        }
        data = filterPrimes(body.prime);
        break;
        
      case 'lcm':
        if (!Array.isArray(body.lcm) || body.lcm.length === 0) {
          return res.status(400).json({
            is_success: false,
            message: "Invalid lcm input. Must be a non-empty array."
          });
        }
        data = calculateLCM(body.lcm);
        break;
        
      case 'hcf':
        if (!Array.isArray(body.hcf) || body.hcf.length === 0) {
          return res.status(400).json({
            is_success: false,
            message: "Invalid hcf input. Must be a non-empty array."
          });
        }
        data = calculateHCF(body.hcf);
        break;
        
      case 'AI':
        if (typeof body.AI !== 'string' || body.AI.trim() === '') {
          return res.status(400).json({
            is_success: false,
            message: "Invalid AI input. Must be a non-empty string."
          });
        }
        data = await getAIResponse(body.AI);
        break;
    }
    
    res.status(200).json({
      is_success: true,
      official_email: officialEmail,
      data: data
    });
    
  } catch (error) {
    console.error('Error in /bfhl:',error)
    res.status(500).json({
      is_success: false,
      message: "Internal server error"
    });
  }
});

app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: "khyati1283.be23@chitkarauniversity.edu.in"
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});