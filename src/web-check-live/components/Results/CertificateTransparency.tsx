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

const StatsRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin: 1rem 0;
  
  .stat-box {
    background: ${colors.backgroundDarker};
    padding: 1rem;
    border-radius: 4px;
    text-align: center;
    
    .stat-number {
      font-size: 2rem;
      font-weight: bold;
      color: ${colors.primary};
      display: block;
    }
    
    .stat-label {
      color: ${colors.textColorSecondary};
      font-size: 0.9rem;
    }
  }
`;

const SubdomainList = styled.div`
  max-height: 200px;
  overflow-y: auto;
  margin: 0.5rem 0;
  
  .subdomain-item {
    padding: 0.25rem 0.5rem;
    margin: 0.1rem 0;
    background: ${colors.backgroundDarker};
    border-radius: 4px;
    font-family: monospace;
    font-size: 0.9rem;
    word-break: break-all;
  }
`;

const CAList = styled.div`
  .ca-item {
    padding: 0.25rem 0.5rem;
    margin: 0.1rem 0;
    background: ${colors.backgroundDarker};
    border-radius: 4px;
    font-size: 0.9rem;
  }
`;

const DataRow = (props: { lbl: string, val: string }) => {
  const { lbl, val } = props;
  return (
    <Row>
      <span className="lbl">{lbl}</span>
      <span className="val" title={val}>{val}</span>
    </Row>
  );
};

const formatDate = (dateString: string): string => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  const formatter = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  return formatter.format(date);
};

const CertificateTransparencyCard = (props: { data: any, title: string, actionButtons: any }): JSX.Element => {
  const ctData = props.data;
  
  if (!ctData) {
    return (
      <Card heading={props.title} actionButtons={props.actionButtons}>
        <div>No Certificate Transparency data available</div>
      </Card>
    );
  }

  const {
    totalCertificates,
    activeCertificates,
    discoveredSubdomains,
    certificateAuthorities,
    queryDomain,
    timestamp
  } = ctData;

  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      
      <StatsRow>
        <div className="stat-box">
          <span className="stat-number">{totalCertificates || 0}</span>
          <span className="stat-label">Total Certificates</span>
        </div>
        <div className="stat-box">
          <span className="stat-number">{activeCertificates || 0}</span>
          <span className="stat-label">Active Certificates</span>
        </div>
      </StatsRow>

      {queryDomain && <DataRow lbl="Query Domain" val={queryDomain} />}
      {timestamp && <DataRow lbl="Last Updated" val={formatDate(timestamp)} />}

      {discoveredSubdomains && discoveredSubdomains.length > 0 && (
        <>
          <Heading as="h3" size="small" align="left" color={colors.primary}>
            Discovered Subdomains ({discoveredSubdomains.length})
          </Heading>
          <SubdomainList>
            {discoveredSubdomains.slice(0, 50).map((subdomain: string, index: number) => (
              <div key={`subdomain-${index}`} className="subdomain-item">
                {subdomain}
              </div>
            ))}
            {discoveredSubdomains.length > 50 && (
              <div className="subdomain-item" style={{ fontStyle: 'italic', opacity: 0.7 }}>
                ... and {discoveredSubdomains.length - 50} more
              </div>
            )}
          </SubdomainList>
        </>
      )}

      {certificateAuthorities && certificateAuthorities.length > 0 && (
        <>
          <Heading as="h3" size="small" align="left" color={colors.primary}>
            Certificate Authorities
          </Heading>
          <CAList>
            {certificateAuthorities.map((ca: string, index: number) => (
              <div key={`ca-${index}`} className="ca-item">
                {ca}
              </div>
            ))}
          </CAList>
        </>
      )}

      {(!discoveredSubdomains || discoveredSubdomains.length === 0) && (
        <div style={{ 
          padding: '1rem', 
          textAlign: 'center', 
          color: colors.textColorSecondary,
          fontStyle: 'italic' 
        }}>
          No subdomains discovered in Certificate Transparency logs
        </div>
      )}
    </Card>
  );
};

export default CertificateTransparencyCard;