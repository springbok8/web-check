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
  margin: 0.5rem 0;
`;

const SubdomainItem = styled.div`
  padding: 0.25rem 0.5rem;
  background: ${colors.backgroundLighter};
  margin: 0.25rem 0;
  border-radius: 4px;
  font-family: 'PTMono', monospace;
  font-size: 0.9rem;
  word-break: break-all;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin: 0.5rem 0;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 0.5rem;
  background: ${colors.backgroundLighter};
  border-radius: 4px;
  .number {
    font-size: 1.5rem;
    font-weight: bold;
    color: ${colors.primary};
    display: block;
  }
  .label {
    font-size: 0.8rem;
    color: ${colors.textColorSecondary};
  }
`;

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

const DataRow = (props: { lbl: string, val: string | number }) => {
  const { lbl, val } = props;
  return (
    <Row>
      <span className="lbl">{lbl}</span>
      <span className="val" title={String(val)}>{val}</span>
    </Row>
  );
};

interface CertificateTransparencyData {
  domain: string;
  certificates: Array<{
    id: number;
    logged_at: string;
    not_before: string;
    not_after: string;
    name_value: string;
    issuer_name: string;
    common_name: string;
    serial_number: string;
  }>;
  activeCertificates: number;
  totalCertificates: number;
  subdomains: string[];
  uniqueSubdomains: number;
  lastUpdated: string;
  source: string;
}

const CertificateTransparencyCard = (props: { 
  data: CertificateTransparencyData, 
  title: string, 
  actionButtons: any 
}): JSX.Element => {
  const { 
    domain, 
    certificates, 
    activeCertificates, 
    totalCertificates, 
    subdomains, 
    uniqueSubdomains, 
    lastUpdated, 
    source 
  } = props.data;

  // Get the most recent certificate for additional details
  const recentCert = certificates && certificates.length > 0 
    ? certificates.sort((a, b) => new Date(b.logged_at).getTime() - new Date(a.logged_at).getTime())[0]
    : null;

  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <DataRow lbl="Domain" val={domain} />
      <DataRow lbl="Source" val={source} />
      <DataRow lbl="Last Updated" val={formatDate(lastUpdated)} />
      
      <StatsGrid>
        <StatItem>
          <span className="number">{totalCertificates}</span>
          <span className="label">Total Certificates</span>
        </StatItem>
        <StatItem>
          <span className="number">{activeCertificates}</span>
          <span className="label">Active Certificates</span>
        </StatItem>
        <StatItem>
          <span className="number">{uniqueSubdomains}</span>
          <span className="label">Unique Subdomains</span>
        </StatItem>
        <StatItem>
          <span className="number">{certificates?.length || 0}</span>
          <span className="label">CT Log Entries</span>
        </StatItem>
      </StatsGrid>

      {recentCert && (
        <>
          <Heading as="h3" size="small" align="left" color={colors.primary}>
            Most Recent Certificate
          </Heading>
          <DataRow lbl="Logged At" val={formatDate(recentCert.logged_at)} />
          <DataRow lbl="Valid From" val={formatDate(recentCert.not_before)} />
          <DataRow lbl="Valid Until" val={formatDate(recentCert.not_after)} />
          <DataRow lbl="Issuer" val={recentCert.issuer_name || 'Unknown'} />
          <DataRow lbl="Common Name" val={recentCert.common_name || 'N/A'} />
        </>
      )}

      {subdomains && subdomains.length > 0 && (
        <>
          <Heading as="h3" size="small" align="left" color={colors.primary}>
            Discovered Subdomains ({uniqueSubdomains})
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
    </Card>
  );
};

export default CertificateTransparencyCard;
