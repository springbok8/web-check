import styled from '@emotion/styled';
import colors from 'web-check-live/styles/colors';
import { Card } from 'web-check-live/components/Form/Card';
import Heading from 'web-check-live/components/Form/Heading';
import Row from 'web-check-live/components/Form/Row';

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
`;

const StatBox = styled.div`
  background: ${colors.backgroundLighter};
  border: 1px solid ${colors.primaryTransparent};
  border-radius: 4px;
  padding: 1rem;
  text-align: center;
  
  .stat-number {
    font-size: 2rem;
    font-weight: bold;
    color: ${colors.primary};
    display: block;
  }
  
  .stat-label {
    font-size: 0.9rem;
    color: ${colors.textMuted};
    margin-top: 0.25rem;
  }
`;

const SubdomainList = styled.div`
  max-height: 300px;
  overflow-y: auto;
  background: ${colors.backgroundLighter};
  border: 1px solid ${colors.primaryTransparent};
  border-radius: 4px;
  padding: 0.5rem;
  margin: 0.5rem 0;
  
  .subdomain-item {
    font-family: 'Courier New', monospace;
    font-size: 0.9rem;
    padding: 0.25rem 0;
    border-bottom: 1px dashed ${colors.primaryTransparent};
    
    &:last-child {
      border-bottom: none;
    }
    
    &:hover {
      background: ${colors.primaryTransparent};
      cursor: pointer;
    }
  }
`;

const CertificateList = styled.div`
  .certificate-item {
    background: ${colors.backgroundLighter};
    border: 1px solid ${colors.primaryTransparent};
    border-radius: 4px;
    padding: 0.75rem;
    margin: 0.5rem 0;
    
    .cert-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
      
      .cert-id {
        font-family: 'Courier New', monospace;
        font-size: 0.8rem;
        color: ${colors.textMuted};
      }
      
      .cert-status {
        padding: 0.25rem 0.5rem;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: bold;
        
        &.active {
          background: ${colors.success};
          color: white;
        }
        
        &.expired {
          background: ${colors.danger};
          color: white;
        }
      }
    }
    
    .cert-details {
      font-size: 0.9rem;
      
      .cert-domain {
        font-weight: bold;
        color: ${colors.primary};
        margin-bottom: 0.25rem;
      }
      
      .cert-issuer {
        color: ${colors.textMuted};
        margin-bottom: 0.25rem;
      }
      
      .cert-dates {
        font-size: 0.8rem;
        color: ${colors.textMuted};
      }
    }
  }
`;

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date);
};

const copyToClipboard = (text: string) => {
  navigator.clipboard.writeText(text);
};

const CertificateTransparencyCard = (props: { data: any, title: string, actionButtons: any }): JSX.Element => {
  const ctData = props.data;
  
  if (ctData.error) {
    return (
      <Card heading={props.title} actionButtons={props.actionButtons}>
        <Row lbl="Error" val={ctData.error} />
      </Card>
    );
  }

  const {
    totalCertificates,
    activeCertificates,
    subdomains,
    certificateAuthorities,
    certificates,
    domain,
    lastUpdated
  } = ctData;

  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      
      {/* Statistics */}
      <StatsContainer>
        <StatBox>
          <span className="stat-number">{totalCertificates}</span>
          <div className="stat-label">Total Certificates</div>
        </StatBox>
        <StatBox>
          <span className="stat-number">{activeCertificates}</span>
          <div className="stat-label">Active Certificates</div>
        </StatBox>
        <StatBox>
          <span className="stat-number">{subdomains.length}</span>
          <div className="stat-label">Discovered Subdomains</div>
        </StatBox>
      </StatsContainer>

      {/* Discovered Subdomains */}
      {subdomains.length > 0 && (
        <>
          <Heading as="h4" size="small" align="left" color={colors.primary}>
            Discovered Subdomains ({subdomains.length})
          </Heading>
          <SubdomainList>
            {subdomains.map((subdomain: string, index: number) => (
              <div 
                key={index} 
                className="subdomain-item"
                onClick={() => copyToClipboard(subdomain)}
                title="Click to copy"
              >
                {subdomain}
              </div>
            ))}
          </SubdomainList>
        </>
      )}

      {/* Certificate Authorities */}
      {certificateAuthorities.length > 0 && (
        <>
          <Heading as="h4" size="small" align="left" color={colors.primary}>
            Certificate Authorities
          </Heading>
          {certificateAuthorities.map((ca: string, index: number) => (
            <Row key={index} lbl="" val={ca} />
          ))}
        </>
      )}

      {/* Recent Certificates */}
      {certificates.length > 0 && (
        <>
          <Heading as="h4" size="small" align="left" color={colors.primary}>
            Recent Certificates (Last 10)
          </Heading>
          <CertificateList>
            {certificates.map((cert: any, index: number) => (
              <div key={cert.id || index} className="certificate-item">
                <div className="cert-header">
                  <span className="cert-id">ID: {cert.id}</span>
                  <span className={`cert-status ${cert.isActive ? 'active' : 'expired'}`}>
                    {cert.isActive ? 'Active' : 'Expired'}
                  </span>
                </div>
                <div className="cert-details">
                  <div className="cert-domain">{cert.commonName}</div>
                  <div className="cert-issuer">Issued by: {cert.issuer}</div>
                  <div className="cert-dates">
                    Valid: {formatDate(cert.notBefore)} - {formatDate(cert.notAfter)}
                  </div>
                  {cert.nameValue && cert.nameValue !== cert.commonName && (
                    <div className="cert-dates">
                      Additional domains: {cert.nameValue.split('\n').slice(0, 3).join(', ')}
                      {cert.nameValue.split('\n').length > 3 && '...'}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </CertificateList>
        </>
      )}

      {/* Metadata */}
      <Row lbl="Domain" val={domain} />
      <Row lbl="Last Updated" val={formatDate(lastUpdated)} />
      
    </Card>
  );
};

export default CertificateTransparencyCard;
