const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// ---------- File paths ----------
const documentsFilePath = path.join(__dirname, "data", "documents.json");
const blockchainFilePath = path.join(__dirname, "data", "blockchain.json");

// ---------- Storage setup ----------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage: storage });

// ---------- Helpers ----------
function generateHashFromString(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function generateFileHash(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(fileBuffer).digest("hex");
}

function readJsonFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return [];
  }

  const raw = fs.readFileSync(filePath, "utf8").trim();
  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
}

function writeJsonFile(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function buildBlockBase(index, timestamp, fileName, documentHash, previousHash) {
  return {
    index,
    timestamp,
    fileName,
    documentHash,
    previousHash,
  };
}

function generateBlockHash(blockBase) {
  return generateHashFromString(JSON.stringify(blockBase));
}

function createNewBlock(fileName, documentHash) {
  const chain = readJsonFile(blockchainFilePath);

  const previousBlock = chain.length > 0 ? chain[chain.length - 1] : null;
  const previousHash = previousBlock ? previousBlock.blockHash : "GENESIS";

  const blockBase = buildBlockBase(
    chain.length + 1,
    new Date().toISOString(),
    fileName,
    documentHash,
    previousHash
  );

  const newBlock = {
    ...blockBase,
    blockHash: generateBlockHash(blockBase),
  };

  chain.push(newBlock);
  writeJsonFile(blockchainFilePath, chain);

  return newBlock;
}

function isBlockchainValid() {
  const chain = readJsonFile(blockchainFilePath);

  if (chain.length === 0) return true;

  for (let i = 0; i < chain.length; i++) {
    const currentBlock = chain[i];

    const blockBase = buildBlockBase(
      currentBlock.index,
      currentBlock.timestamp,
      currentBlock.fileName,
      currentBlock.documentHash,
      currentBlock.previousHash
    );

    const recalculatedHash = generateBlockHash(blockBase);

    if (currentBlock.blockHash !== recalculatedHash) {
      return false;
    }

    if (i > 0) {
      const previousBlock = chain[i - 1];
      if (currentBlock.previousHash !== previousBlock.blockHash) {
        return false;
      }
    }
  }

  return true;
}

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "-";
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(2)} KB`;
}

// ---------- Routes ----------
app.get("/", (req, res) => {
  res.send("🚀 BlockProof Backend Running!");
});

// Upload and register document
app.post("/upload", upload.any(), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No file uploaded ❌" });
    }

    const uploadedFile = req.files[0];
    const filePath = uploadedFile.path;
    const documentHash = generateFileHash(filePath);

    const documents = readJsonFile(documentsFilePath);

    const newDocument = {
      id: Date.now().toString(),
      fileName: uploadedFile.originalname,
      storedName: uploadedFile.filename,
      fileSize: uploadedFile.size,
      fileSizeFormatted: formatFileSize(uploadedFile.size),
      uploadedAt: new Date().toISOString(),
      hash: documentHash,
    };

    documents.push(newDocument);
    writeJsonFile(documentsFilePath, documents);

    const newBlock = createNewBlock(uploadedFile.originalname, documentHash);

    return res.json({
      success: true,
      verified: null,
      message: "✅ File uploaded and added to immutable chain",
      hash: documentHash,
      blockIndex: newBlock.index,
      blockHash: newBlock.blockHash,
      previousHash: newBlock.previousHash,
      chainValid: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Upload failed ❌",
    });
  }
});

// Verify document
app.post("/verify", upload.any(), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No file uploaded ❌" });
    }

    const uploadedFile = req.files[0];
    const filePath = uploadedFile.path;
    const incomingHash = generateFileHash(filePath);

    const documents = readJsonFile(documentsFilePath);
    const chain = readJsonFile(blockchainFilePath);

    const matchingDocument = documents.find((doc) => doc.hash === incomingHash);
    const matchingBlock = chain.find((block) => block.documentHash === incomingHash);
    const chainValid = isBlockchainValid();

    if (matchingDocument && matchingBlock && chainValid) {
      return res.json({
        success: true,
        verified: true,
        message: "✅ Document is VALID and found in immutable chain",
        hash: incomingHash,
        blockIndex: matchingBlock.index,
        blockHash: matchingBlock.blockHash,
        previousHash: matchingBlock.previousHash,
        chainValid: true,
      });
    }

    return res.json({
      success: true,
      verified: false,
      message: "❌ Document is NOT VALID / Tampered / Not Found in chain",
      hash: incomingHash,
      blockIndex: "-",
      blockHash: "-",
      previousHash: "-",
      chainValid: chainValid,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Verification failed ❌",
    });
  }
});

// Documents registry
app.get("/documents", (req, res) => {
  try {
    const documents = readJsonFile(documentsFilePath);
    return res.json(documents);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not fetch documents ❌" });
  }
});

// Blockchain explorer
app.get("/blockchain", (req, res) => {
  try {
    const chain = readJsonFile(blockchainFilePath);
    return res.json({
      totalBlocks: chain.length,
      chainValid: isBlockchainValid(),
      chain,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not fetch blockchain ❌" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
