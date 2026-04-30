import { generateKeyPairSync, createCertificate, pki } from 'node-forge';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const certDir = resolve(__dirname, '../certs');

function generateCertificates() {
  console.log('生成自签名 SSL 证书...');
  console.log('此证书用于开发环境 HTTPS 加密传输\n');

  if (!existsSync(certDir)) {
    mkdirSync(certDir, { recursive: true });
  }

  const keys = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: 'spki',
      format: 'pem',
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'pem',
    },
  });

  const attrs = [
    { name: 'commonName', value: 'localhost' },
    { name: 'countryName', value: 'CN' },
    { name: 'stateOrProvinceName', value: 'Local' },
    { name: 'localityName', value: 'Local' },
    { name: 'organizationName', value: 'Scale Builder Dev' },
    { name: 'organizationalUnitName', value: 'Development' },
  ];

  const extensions = [
    { name: 'basicConstraints', cA: true },
    {
      name: 'keyUsage',
      keyCertSign: true,
      digitalSignature: true,
      nonRepudiation: true,
      keyEncipherment: true,
      dataEncipherment: true,
    },
    {
      name: 'extKeyUsage',
      serverAuth: true,
      clientAuth: true,
    },
    {
      name: 'subjectAltName',
      altNames: [
        { type: 2, value: 'localhost' },
        { type: 7, ip: '127.0.0.1' },
        { type: 2, value: '192.168.0.0/16' },
        { type: 2, value: '10.0.0.0/8' },
        { type: 2, value: '172.16.0.0/12' },
      ],
    },
  ];

  const cert = pki.createCertificate();
  cert.publicKey = pki.publicKeyFromPem(keys.publicKey);
  cert.serialNumber = '01';
  cert.validity.notBefore = new Date();
  cert.validity.notAfter = new Date();
  cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 1);
  cert.setSubject(attrs);
  cert.setIssuer(attrs);
  cert.setExtensions(extensions);

  const privateKey = pki.privateKeyFromPem(keys.privateKey);
  cert.sign(privateKey);

  const certPem = pki.certificateToPem(cert);
  const keyPem = keys.privateKey;

  const keyPath = resolve(certDir, 'key.pem');
  const certPath = resolve(certDir, 'cert.pem');

  writeFileSync(keyPath, keyPem);
  writeFileSync(certPath, certPem);

  console.log('✅ 证书生成成功！');
  console.log('');
  console.log('📄 密钥文件:', keyPath);
  console.log('📄 证书文件:', certPath);
  console.log('');
  console.log('📋 使用说明:');
  console.log('   1. 运行 npm run dev:https 启动 HTTPS 服务器');
  console.log('   2. 浏览器访问 https://localhost:5173');
  console.log('   3. 如果提示证书不安全，点击"高级" -> "继续访问"');
  console.log('   4. 局域网用户访问: https://<你的IP>:5173');
  console.log('');
  console.log('⚠️  注意:');
  console.log('   - 此证书为自签名证书，浏览器会提示不安全');
  console.log('   - 仅用于开发环境，生产环境请使用正规 CA 证书');
  console.log('   - 证书有效期 1 年');
}

try {
  generateCertificates();
} catch (error) {
  console.error('证书生成失败:', error);
  console.log('\n尝试使用备用方案...');
  console.log('您也可以手动安装 @vitejs/plugin-basic-ssl:');
  console.log('  npm install -D @vitejs/plugin-basic-ssl');
}
