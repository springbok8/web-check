import styled from '@emotion/styled';
import colors from 'web-check-live/styles/colors';
import { Card } from 'web-check-live/components/Form/Card';
import Heading from 'web-check-live/components/Form/Heading';

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0.25rem;
  &:not(:last-child) { border-bottom: 1px solid ${colors.primaryTransparent}; }
  span.lbl { font-weight: bold; }
  span.val {
    max-width: 200px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const SubdomainList = styled.div`
  max-height: 300px;
  overflow-y: auto;
  margin-top: 0.5rem;
`;

const SubdomainItem = styled.div`
  padding: 0.25rem 0.5rem;
  margin: 0.25rem 0;
  background: ${colors.backgroundDarker};
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.9rem;
  word-break: break-all;
`;

const StatsRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin: 1rem 0;
  padding: 1rem;
  background: ${colors.backgroundDarker};
  border-radius: 8px;
`;

const StatItem = styled.div`
  text-align: center;
  .number {
    font-size: 1.5rem;
    font-weight: bold;
    color: ${colors.primary};
    display: block;
  }
  .label {
    font-size: 0.8rem;
    color: ${colors.textColorSecondary};
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
`;

const CertificateItem = styled.div`
  padding: 0.75rem;
  margin: 0.5rem 0;
  background: ${colors.backgroundDarker};
  border-radius: 6px;
  border-left: 3px solid ${colors.primary};
  
  .cert-header {
    font-weight: bold;
    margin-bottom: 0.5rem;
    color: ${colors.primary};
  }
  
  .cert-details {
    font-size: 0.85rem;
    color: ${colors.textColorSecondary};
    
    .detail-row {
      margin: 0.25rem 0;
      display: flex;
      justify-content: space-between;
      
      .label {
        font-weight: 500;
        min-width: 80px;
      }
      
      .value {
        text-align: right;
        font-family: monospace;
      }
    }
  }
`;

const formatDate = (dateString: string): string => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';
    const formatter = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    return formatter.format(date);
  } catch (error) {
    return 'N/A';
  }
};

const isActiveCertificate = (notAfter: string): boolean => {
  if (!notAfter) return false;
  try {
    return new Date(notAfter) > new Date();
  } catch (error) {
    return false;
  }
};

const DataRow = (props: { lbl: string, val: string | number }) => {
  const { lbl, val } = props;
  return (
    <Row>
      <span className="lbl">{lbl}</span>
      <span className="val" title={String(val)}>{val}</span>
    </Row>
  );
};

const CertificateTransparencyCard = (props: { data: any, title: string, actionButtons: any }): JSX.Element => {
  const { certificates, subdomains, totalCertificates, activeCertificates, domain, error } = props.data || {};

  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      {domain && <DataRow lbl="Domain" val={domain} />}
      
      {error && (
        <div style={{ 
          padding: '1rem', 
          margin: '1rem 0', 
          background: colors.backgroundDarker, 
          borderRadius: '6px',
          borderLeft: `3px solid ${colors.warning}`,
          color: colors.textColorSecondary
        }}>
          <strong style={{ color: colors.warning }}>Service Unavailable</strong>
          <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>{error}</p>
        </div>
      )}
      
      <StatsRow>
        <StatItem>
          <span className="number">{totalCertificates || 0}</span>
          <span className="label">Total Certificates</span>
        </StatItem>
        <StatItem>
          <span className="number">{activeCertificates || 0}</span>
          <span className="label">Active Certificates</span>
        </StatItem>
      </StatsRow>

      {subdomains && subdomains.length > 0 && (
        <>
          <Heading as="h3" size="small" align="left" color={colors.primary}>
            Discovered Subdomains ({subdomains.length})
          </Heading>
          <SubdomainList>
            {subdomains.slice(0, 20).map((subdomain: string, index: number) => (
              <SubdomainItem key={`subdomain-${index}`}>
                {subdomain}
              </SubdomainItem>
            ))}
            {subdomains.length > 20 && (
              <SubdomainItem style={{ fontStyle: 'italic', opacity: 0.7 }}>
                ... and {subdomains.length - 20} more subdomains
              </SubdomainItem>
            )}
          </SubdomainList>
        </>
      )}

      {certificates && certificates.length > 0 && (
        <>
          <Heading as="h3" size="small" align="left" color={colors.primary}>
            Recent Certificates (showing {Math.min(certificates.length, 10)})
          </Heading>
          {certificates.slice(0, 10).map((cert: any, index: number) => (
            <CertificateItem key={`cert-${cert.id || index}`}>
              <div className="cert-header">
                {cert.common_name || 'Certificate'}
                {isActiveCertificate(cert.not_after) && (
                  <span style={{ color: colors.success, marginLeft: '0.5rem', fontSize: '0.8rem' }}>
                    ● ACTIVE
                  </span>
                )}
              </div>
              <div className="cert-details">
                <div className="detail-row">
                  <span className="label">Issuer:</span>
                  <span className="value">{cert.issuer_name}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Valid From:</span>
                  <span className="value">{formatDate(cert.not_before)}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Valid Until:</span>
                  <span className="value">{formatDate(cert.not_after)}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Logged:</span>
                  <span className="value">{formatDate(cert.logged_at)}</span>
                </div>
              </div>
            </CertificateItem>
          ))}
        </>
      )}
    </Card>
  );
};

export default CertificateTransparencyCard;
