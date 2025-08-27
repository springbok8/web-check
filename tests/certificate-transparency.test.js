const request = require('supertest');
const app = require('../server');

describe('Certificate Transparency API', () => {
  test('should return certificate transparency data for a valid domain', async () => {
    const response = await request(app)
      .get('/api/certificate-transparency?url=example.com')
      .expect(200);

    expect(response.body).toHaveProperty('totalCertificates');
    expect(response.body).toHaveProperty('activeCertificates');
    expect(response.body).toHaveProperty('subdomains');
    expect(response.body).toHaveProperty('certificateAuthorities');
    expect(response.body).toHaveProperty('certificates');
    
    expect(Array.isArray(response.body.subdomains)).toBe(true);
    expect(Array.isArray(response.body.certificateAuthorities)).toBe(true);
    expect(Array.isArray(response.body.certificates)).toBe(true);
    
    expect(typeof response.body.totalCertificates).toBe('number');
    expect(typeof response.body.activeCertificates).toBe('number');
  });

  test('should handle invalid domain gracefully', async () => {
    const response = await request(app)
      .get('/api/certificate-transparency?url=invalid-domain-that-does-not-exist.xyz')
      .expect(200);

    expect(response.body).toHaveProperty('totalCertificates', 0);
    expect(response.body).toHaveProperty('subdomains', []);
  });

  test('should return error for missing URL parameter', async () => {
    const response = await request(app)
      .get('/api/certificate-transparency')
      .expect(500);

    expect(response.body).toHaveProperty('error');
  });

  test('should handle URL with protocol', async () => {
    const response = await request(app)
      .get('/api/certificate-transparency?url=https://example.com')
      .expect(200);

    expect(response.body).toHaveProperty('totalCertificates');
    expect(response.body.subdomains).toContain('example.com');
  });
});
