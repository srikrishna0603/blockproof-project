# ⚡ BlockProof – Blockchain Document Verification

A full-stack web application that detects document tampering using SHA-256 hashing and a blockchain-inspired immutable ledger.

---

## 🚀 Live Demo
## 🚀 Live Demo

Frontend: https://blockproof-frontend.vercel.app  
Backend API: https://blockproof-project.onrender.com

---

## 🧠 Problem

In today’s digital world, documents can be easily altered without detection.  
This system ensures **data integrity and trust** using cryptographic hashing.

---

## 🔐 Solution

BlockProof:
- Generates SHA-256 hash for every uploaded file
- Stores it in a blockchain-like structure
- Links each block using previous hash
- Detects tampering instantly during verification

---

## ⚙️ Features

- 📄 Upload document and generate secure hash  
- 🔍 Verify document integrity  
- ⚠️ Detect tampered or modified files  
- ⛓ Blockchain-style linked storage  
- 🎨 Modern animated UI  

---

## 🏗 Tech Stack

- **Frontend:** HTML, CSS, JavaScript  
- **Backend:** Node.js, Express  
- **Crypto:** SHA-256 (Node crypto module)  

---

## 🧪 How It Works

1. Upload document  
2. System generates SHA-256 hash  
3. Stored inside blockchain with previous hash  
4. On verification:
   - If hash matches → ✅ VALID  
   - If hash differs → ❌ TAMPERED  

---

## ▶️ Run Locally

### Backend

cd backend
npm install
node app.js

### Frontend
cd frontend
python3 -m http.server 5500 

open:
http://localhost:5500 

💼 Use Cases
	•	Academic certificate verification
	•	Legal document validation
	•	Digital identity systems
	•	Enterprise compliance systems

⸻

📌 Future Improvements
	•	User authentication (login system)
	•	Cloud storage integration
	•	Smart contract deployment (Ethereum)
	•	Multi-user document tracking
