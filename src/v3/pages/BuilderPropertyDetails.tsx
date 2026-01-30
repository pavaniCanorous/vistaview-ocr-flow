import React from 'react';
import BuilderPropertyNew from './BuilderPropertyNew';

/**
 * Builder-facing property details route wrapper.
 * Uses the same UI as `PropertyDetailsV3`, but is routed under `/v3/builder-property/:id`.
 */
const BuilderPropertyDetailsV3: React.FC = () => {
	return <BuilderPropertyNew />;
};

export default BuilderPropertyDetailsV3;


