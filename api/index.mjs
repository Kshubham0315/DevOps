import { handleMonitoringRequest } from './monitoring.mjs';
import { handleBudgetRequest, isAuthorizedAdmin } from './budget.mjs';

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
    },
    body: JSON.stringify(body),
  };
}

export async function handler(event) {
  const method = event.requestContext?.http?.method || event.httpMethod || 'GET';
  const rawPath = event.rawPath || event.path || '/';
  const query = event.queryStringParameters || {};

  if (method === 'OPTIONS') {
    return jsonResponse(204, {});
  }

  if (method !== 'GET') {
    return jsonResponse(405, { error: 'Method not allowed' });
  }

  try {
    if (rawPath === '/api/health') {
      return jsonResponse(200, {
        status: 'ok',
        environment: process.env.ENVIRONMENT || 'prod',
        timestamp: new Date().toISOString(),
      });
    }

    if (rawPath === '/api/monitoring') {
      const payload = await handleMonitoringRequest(query.range || '24h');
      return jsonResponse(200, payload);
    }

    if (rawPath === '/api/budget') {
      const authHeader =
        event.headers?.authorization || event.headers?.Authorization || '';
      if (!isAuthorizedAdmin(authHeader)) {
        return jsonResponse(401, {
          error: 'Unauthorized. Valid admin Bearer token is required to view AWS billing and budget data.',
        });
      }
      const forceRefresh = query.refresh === '1' || query.refresh === 'true';
      const payload = await handleBudgetRequest(query.range || 'mtd', forceRefresh);
      return jsonResponse(200, payload);
    }

    return jsonResponse(404, { error: `Unknown endpoint: ${rawPath}` });
  } catch (err) {
    console.error('Observability API error:', err);
    return jsonResponse(500, {
      error: err?.message || 'Internal server error',
    });
  }
}
