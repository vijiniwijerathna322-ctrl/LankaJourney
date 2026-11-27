import { DATA_DISCLAIMER } from '../data/sampleNetwork';

export default function EstimateBanner() {
  return (
    <div className="banner" role="note">
      <strong>Sample data</strong>
      <span>{DATA_DISCLAIMER}</span>
    </div>
  );
}
