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
    max-width: 300px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const SubdomainList = styled.div`
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid ${colors.primaryTransparent};
  border-radius: 4px;
  margin-top: 0.5rem;
`;

const SubdomainRow = styled.div`
  padding: 0.5rem;
  border-bottom: 1px solid ${colors.primaryTransparent};
  font-family: monospace;
  font-size: 0.9rem;
  &:last-child { border-bottom: none; }
  &:nth-of-type(odd) { background: ${colors.primaryTransparent}; }
`;

const StatsRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin: 0.5rem 0;
`;

const StatBox = styled.div`
  text-align: center;
  padding: 1rem;
  background: ${colors.primaryTransparent};
  border-radius: 4px;
  span.number {
    font-size: 2rem;
    font-weight: bold;
    color: ${colors.primary};
    display: block;
  }
  span.label {
    font-size: 0.8rem;
    text-transform: uppercase;
    opacity: 0.8;
  }
`;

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
  const ctData = props.data;
  const { domain, totalCertificates, subdomains, subdomainCount, certificates, lastUpdated } = ctData;

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short', 
      year: 'numeric'
    });
  };

  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <DataRow lbl="Domain" val={domain} />
      <DataRow lbl="Total Certificates" val={totalCertificates} />
      <DataRow lbl="Unique Subdomains" val={subdomainCount} />
      <DataRow lbl="Last Updated" val={formatDate(lastUpdated)} />

      {subdomains && subdomains.length > 0 && (
        <>
          <Heading as="h4" size="small" align="left" color={colors.primary}>
            Discovered Subdomains ({subdomainCount})
          </Heading>
          <SubdomainList>
            {subdomains.map((subdomain: string, index: number) => (
              <SubdomainRow key={`subdomain-${index}`}>
                {subdomain}
              </SubdomainRow>
            ))}
          </SubdomainList>
        </>
      )}

      {certificates && certificates.length > 0 && (
        <>
          <Heading as="h4" size="small" align="left" color={colors.primary}>
            Recent Certificates (showing {certificates.length})
          </Heading>
          {certificates.slice(0, 10).map((cert: any, index: number) => (
            <Row key={`cert-${index}`}>
              <span className="lbl">{cert.issuerName}</span>
              <span className="val" title={`Valid: ${formatDate(cert.notBefore)} - ${formatDate(cert.notAfter)}`}>
                {formatDate(cert.notBefore)} - {formatDate(cert.notAfter)}
              </span>
            </Row>
          ))}
        </>
      )}
    </Card>
  );
};

export default CertificateTransparencyCard;
