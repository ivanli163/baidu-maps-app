/**
 * 百度地图API代理服务 - Cloudflare Worker版本
 * 解决API权限问题，提供全球CDN加速
 */

const BAIDU_API_BASE = 'https://api.map.baidu.com';

// 支持的API端点
const SUPPORTED_ENDPOINTS = {
  direction: '/api/direction',
  geocoding: '/api/geocoding',
  reverseGeocoding: '/api/reverse-geocoding',
  suggestion: '/api/suggestion',
  mapScript: '/api/map-script'
};

// CORS配置
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

// 错误响应函数
function errorResponse(message, status = 500) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders }
  });
}

// 成功响应函数
function successResponse(data) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...corsHeaders }
  });
}

// 验证请求参数
function validateParams(url, requiredParams) {
  const urlObj = new URL(url);
  const params = {};

  for (const param of requiredParams) {
    const value = urlObj.searchParams.get(param);
    if (!value) {
      throw new Error(`Missing required parameter: ${param}`);
    }
    params[param] = value;
  }

  return params;
}

// 构建百度地图API URL
function buildBaiduURL(endpoint, params, apiKey) {
  const url = new URL(`${BAIDU_API_BASE}${endpoint}`);

  // 添加API Key
  params.ak = apiKey;

  // 设置默认参数
  if (params.output) {
    url.searchParams.set('output', params.output);
  } else {
    url.searchParams.set('output', 'json');
  }

  // 添加其他参数
  Object.entries(params).forEach(([key, value]) => {
    if (key !== 'output' && value !== undefined) {
      url.searchParams.set(key, value);
    }
  });

  return url;
}

// 处理路线规划请求
async function handleDirectionRequest(url, env) {
  try {
    const params = validateParams(url, ['origin', 'destination']);

    // 获取API Key（从环境变量获取）
    const apiKey = env.BAIDU_API_KEY;
    if (!apiKey) {
      throw new Error('Baidu Maps API key not configured');
    }

    // 构建请求参数
    const baiduParams = {
      origin: params.origin,
      destination: params.destination,
      coordtype: 'bd09ll',
      ret_coordtype: 'bd09ll',
      tactics: '11'
    };

    // 构建百度地图API URL
    const baiduURL = buildBaiduURL('/direction/v2/driving', baiduParams, apiKey);

    console.log('Requesting Baidu Directions API:', baiduURL.href);

    // 发送请求到百度地图API
    const response = await fetch(baiduURL.href);

    if (!response.ok) {
      throw new Error(`Baidu API error: ${response.status}`);
    }

    const data = await response.json();

    // 检查百度API响应状态
    if (data.status !== 0) {
      throw new Error(`Baidu API error: ${data.message || data.status}`);
    }

    return successResponse(data);

  } catch (error) {
    console.error('Direction API error:', error);
    return errorResponse(error.message, 500);
  }
}

// 处理地理编码请求
async function handleGeocodingRequest(url, env) {
  try {
    const params = validateParams(url, ['address']);
    const apiKey = env.BAIDU_API_KEY;

    if (!apiKey) {
      throw new Error('Baidu Maps API key not configured');
    }

    const baiduParams = {
      address: params.address,
      city: params.city || '全国',
      coordtype: 'bd09ll'
    };

    const baiduURL = buildBaiduURL('/geocoder/v2/', baiduParams, apiKey);
    const response = await fetch(baiduURL.href);

    if (!response.ok) {
      throw new Error(`Baidu API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== 0) {
      throw new Error(`Baidu API error: ${data.message || data.status}`);
    }

    return successResponse(data);

  } catch (error) {
    console.error('Geocoding API error:', error);
    return errorResponse(error.message, 500);
  }
}

// 处理逆地理编码请求
async function handleReverseGeocodingRequest(url, env) {
  try {
    const params = validateParams(url, ['location']);
    const apiKey = env.BAIDU_API_KEY;

    if (!apiKey) {
      throw new Error('Baidu Maps API key not configured');
    }

    const baiduParams = {
      location: params.location,
      coordtype: 'bd09ll'
    };

    const baiduURL = buildBaiduURL('/reverse_geocoding/v3/', baiduParams, apiKey);
    const response = await fetch(baiduURL.href);

    if (!response.ok) {
      throw new Error(`Baidu API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== 0) {
      throw new Error(`Baidu API error: ${data.message || data.status}`);
    }

    return successResponse(data);

  } catch (error) {
    console.error('Reverse geocoding API error:', error);
    return errorResponse(error.message, 500);
  }
}

// 处理地点搜索建议请求
async function handleSuggestionRequest(url, env) {
  try {
    const params = validateParams(url, ['query']);
    const apiKey = env.BAIDU_API_KEY;

    if (!apiKey) {
      throw new Error('Baidu Maps API key not configured');
    }

    const baiduParams = {
      query: params.query,
      region: params.region || '全国',
      city_limit: params.city_limit || 'false'
    };

    const baiduURL = buildBaiduURL('/place/v2/suggestion', baiduParams, apiKey);
    const response = await fetch(baiduURL.href);

    if (!response.ok) {
      throw new Error(`Baidu API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== 0) {
      throw new Error(`Baidu API error: ${data.message || data.status}`);
    }

    return successResponse(data);

  } catch (error) {
    console.error('Suggestion API error:', error);
    return errorResponse(error.message, 500);
  }
}

// 处理地图脚本请求
async function handleMapScriptRequest(url, env) {
  try {
    const urlObj = new URL(url);
    const version = urlObj.searchParams.get('v') || '3.0';
    const callback = urlObj.searchParams.get('callback') || 'initMapCallback';
    const apiKey = env.BAIDU_API_KEY;

    if (!apiKey) {
      throw new Error('Baidu Maps API key not configured');
    }

    const scriptUrl = `https://api.map.baidu.com/api?v=${version}&ak=${apiKey}&callback=${callback}`;

    const response = await fetch(scriptUrl);

    if (!response.ok) {
      throw new Error(`Failed to fetch map script: ${response.status}`);
    }

    const scriptContent = await response.text();

    return new Response(scriptContent, {
      status: 200,
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        ...corsHeaders
      }
    });

  } catch (error) {
    console.error('Map script error:', error);
    return new Response('// Failed to load Baidu Maps API', {
      status: 500,
      headers: { 'Content-Type': 'application/javascript', ...corsHeaders }
    });
  }
}

// 处理OPTIONS请求（CORS预检）
function handleOptions() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders
  });
}

// 主处理函数
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // 处理CORS预检请求
    if (request.method === 'OPTIONS') {
      return handleOptions();
    }

    // 只接受GET请求
    if (request.method !== 'GET') {
      return errorResponse('Method not allowed', 405);
    }

    console.log(`Worker request: ${request.method} ${path}`);

    try {
      // 路由处理
      switch (path) {
        case SUPPORTED_ENDPOINTS.direction:
          return await handleDirectionRequest(url, env);

        case SUPPORTED_ENDPOINTS.geocoding:
          return await handleGeocodingRequest(url, env);

        case SUPPORTED_ENDPOINTS.reverseGeocoding:
          return await handleReverseGeocodingRequest(url, env);

        case SUPPORTED_ENDPOINTS.suggestion:
          return await handleSuggestionRequest(url, env);

        case SUPPORTED_ENDPOINTS.mapScript:
          return await handleMapScriptRequest(url, env);

        case '/':
          return successResponse({
            status: 'running',
            service: 'Baidu Maps API Proxy',
            version: '1.0.0',
            endpoints: SUPPORTED_ENDPOINTS,
            timestamp: new Date().toISOString()
          });

        default:
          return errorResponse('Endpoint not found', 404);
      }

    } catch (error) {
      console.error('Worker error:', error);
      return errorResponse('Internal server error', 500);
    }
  }
};