import { S3Client } from '@aws-sdk/client-s3';
import { CloudWatchClient } from '@aws-sdk/client-cloudwatch';
import { CloudFrontClient } from '@aws-sdk/client-cloudfront';
import { CostExplorerClient } from '@aws-sdk/client-cost-explorer';
import { BudgetsClient } from '@aws-sdk/client-budgets';

const awsRegion = process.env.AWS_REGION || 'us-east-1';

export const s3Client = new S3Client({ region: awsRegion });
export const s3CloudWatchClient = new CloudWatchClient({ region: awsRegion });

// CloudFront, Cost Explorer, and AWS Budgets APIs publish/operate in us-east-1.
export const usEast1CloudWatchClient = new CloudWatchClient({ region: 'us-east-1' });
export const cloudFrontClient = new CloudFrontClient({ region: 'us-east-1' });
export const costExplorerClient = new CostExplorerClient({ region: 'us-east-1' });
export const budgetsClient = new BudgetsClient({ region: 'us-east-1' });
