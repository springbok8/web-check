import { Card } from 'web-check-live/components/Form/Card';
import { ListRow }  from 'web-check-live/components/Form/Row';

const styles = `
  grid-row: span 2;
  .content {
    max-height: 50rem;
    overflow-x: hidden;
    overflow-y: auto;
  }
`;

const CertificateTransparencyCard = (props: { data: string[], title: string, actionButtons: any }): JSX.Element => {
  const domains = props.data;
  return (
    <Card heading={props.title} actionButtons={props.actionButtons} styles={styles}>
      <div className="content">
        { domains && domains.length > 0 && <ListRow title="Domains" list={domains} /> }
      </div>
    </Card>
  );
}

export default CertificateTransparencyCard;
