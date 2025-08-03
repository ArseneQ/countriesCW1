const crypto = require('crypto');

const algorithm = 'aes-256-cbc';
const secretKey = crypto.randomBytes(32); // 32 bytes = 256 bits
const iv = crypto.randomBytes(16);        // 16 bytes = 128 bits

console.log('Secret Key (hex):', secretKey.toString('hex'));
console.log('IV (hex):', iv.toString('hex'));
