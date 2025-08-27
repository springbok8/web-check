import { Card } from 'web-check-live/components/Form/Card';
import Row from 'web-check-live/components/Form/Row';

interface CertificateData {
  totalCertificates: number;
  activeCertificates: number;
  subdomains: string[];
  certificateAuthorities: string[];
  earliestCertificate: string | null;
  latestCertificate: string | null;
  certificates: Array<{
    id: number;
    commonName: string;
    issuer: string;
    entryTimestamp: string;
    notBefore: string;
    notAfter: string;
    subjectAltNames: string[];
  }>;
}

interface CertificateTransparencyCardProps {
  data: CertificateData;
  title: string;
  actionButtons: any;
}

const cardStyles = `
  grid-column: span 2;
  .subdomain-list {
    max-height: 300px;
    overflow-y: auto;
    margin-top: 1rem;
  }
  .subdomain-item {
    padding: 0.25rem 0.5rem;
    margin: 0.25rem 0;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
    font-family: monospace;
    font-size: 0.9rem;
  }
  .ca-list {
    max-height: 200px;
    overflow-y: auto;
  }
  .certificate-item {
    padding: 0.5rem;
    margin: 0.5rem 0;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 4px;
    border-left: 3px solid var(--primary);
  }
  .cert-header {
    font-weight: bold;
    margin-bottom: 0.25rem;
  }
  .cert-details {
    font-size: 0.85rem;
    opacity: 0.8;
  }
`;

const formatDate = (dateString: string | null): string => {
  if (!dateString) return 'N/A';
  try {
    return new Date(dateString).toLocaleDateString();
  } catch {
    return 'Invalid Date';
  }
};

const CertificateTransparencyCard = ({ data, title, actionButtons }: CertificateTransparencyCardProps): JSX.Element => {
  if (!data || typeof data !== 'object') {
    return (
      <Card heading={title} actionButtons={actionButtons} styles={cardStyles}>
        <Row lbl="Error" val="No certificate transparency data available" />
      </Card>
    );
  }

  const {
    totalCertificates,
    activeCertificates,
    subdomains,
    certificateAuthorities,
    earliestCertificate,
    latestCertificate,
    certificates
  } = data;

  return (
    <Card heading={title} actionButtons={actionButtons} styles={cardStyles}>
      {/* Summary Statistics */}
      <Row lbl="Total Certificates" val={totalCertificates.toString()} />
      <Row lbl="Active Certificates" val={activeCertificates.toString()} />
      <Row lbl="Discovered Subdomains" val={subdomains.length.toString()} />
      <Row lbl="Certificate Authorities" val={certificateAuthorities.length.toString()} />
      <Row lbl="Earliest Certificate" val={formatDate(earliestCertificate)} />
      <Row lbl="Latest Certificate" val={formatDate(latestCertificate)} />

      {/* Discovered Subdomains */}
      {subdomains.length > 0 && (
        <div>
          <h4 style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>Discovered Subdomains</h4>
          <div className="subdomain-list">
            {subdomains.map((subdomain, index) => (
              <div key={index} className="subdomain-item">
                {subdomain}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certificate Authorities */}
      {certificateAuthorities.length > 0 && (
        <div>
          <h4 style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>Certificate Authorities</h4>
          <div className="ca-list">
            {certificateAuthorities.map((ca, index) => (
              <Row key={index} lbl={`CA ${index + 1}`} val={ca} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Certificates */}
      {certificates.length > 0 && (
        <div>
          <h4 style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>Recent Certificates (Latest 10)</h4>
          {certificates.slice(0, 10).map((cert, index) => (
            <div key={cert.id} className="certificate-item">
              <div className="cert-header">{cert.commonName}</div>
              <div className="cert-details">
                <div>Issuer: {cert.issuer}</div>
                <div>Valid: {formatDate(cert.notBefore)} - {formatDate(cert.notAfter)}</div>
                <div>Entry: {formatDate(cert.entryTimestamp)}</div>
                {cert.subjectAltNames.length > 0 && (
                  <div>SANs: {cert.subjectAltNames.slice(0, 3).join(', ')}
                    {cert.subjectAltNames.length > 3 && ` (+${cert.subjectAltNames.length - 3} more)`}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {totalCertificates === 0 && (
        <div style={{ textAlign: 'center', padding: '2rem', opacity: 0.7 }}>
          No certificates found in Certificate Transparency logs for this domain.
        </div>
      )}
    </Card>
  );
};

export default CertificateTransparencyCard;
