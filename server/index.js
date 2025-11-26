const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const BAIDU_API_BASE = 'http://api.map.baidu.com';
const SERVER_AK = process.env.SERVER_AK;
const BROWSER_AK = process.env.BROWSER_AK;

if (!SERVER_AK) {
    console.warn('警告: SERVER_AK 未配置，某些功能可能无法使用');
}
if (!BROWSER_AK) {
    console.warn('警告: BROWSER_AK 未配置，某些功能可能无法使用');
}

// Root route - API status
app.get('/', (req, res) => {
    res.json({
        status: 'running',
        message: 'Baidu Maps API Proxy Server',
        endpoints: {
            direction: '/api/direction?origin=lat,lng&destination=lat,lng',
            suggestion: '/api/suggestion?query=关键词&region=城市名',
            mapScript: '/api/map-script?v=3.0&callback=initMapCallback'
        },
        timestamp: new Date().toISOString()
    });
});

// Middleware to check AK
const checkAK = (req, res, next) => {
    if (!SERVER_AK) {
        return res.status(500).json({ error: 'Server AK is not configured in .env' });
    }
    next();
};

// Proxy for Driving Route using Baidu Direction API v2.0
app.get('/api/direction', checkAK, async (req, res) => {
    try {
        const { origin, destination } = req.query;
        if (!origin || !destination) {
            return res.status(400).json({ error: 'Origin and destination are required' });
        }

        console.log(`Direction API request: origin=${origin}, destination=${destination}`);

        // Baidu Direction API v2.0 (Driving) - 使用官方Web API
        const apiKey = SERVER_AK || BROWSER_AK;
        if (!apiKey) {
            return res.status(500).json({ error: 'API Key not configured' });
        }

        const url = `${BAIDU_API_BASE}/direction/v2/driving`;
        const response = await axios.get(url, {
            params: {
                origin,
                destination,
                ak: apiKey,
                output: 'json',
                coordtype: 'bd09ll', // 输入坐标类型
                ret_coordtype: 'bd09ll', // 返回坐标类型
                tactics: '11' // 驾车策略（10: 速度优先, 11: 距离优先）
            }
        });

        console.log('Direction API response status:', response.status);
        console.log('Direction API response data keys:', Object.keys(response.data));

        res.json(response.data);
    } catch (error) {
        console.error('Error fetching direction:', error.message);
        if (error.response) {
            console.error('API Response Error:', error.response.status, error.response.data);
            res.status(error.response.status).json({
                error: 'Baidu Maps API error',
                details: error.response.data
            });
        } else {
            res.status(500).json({ error: 'Failed to fetch direction from Baidu Maps' });
        }
    }
});

// Proxy for Place Suggestion (使用浏览器端AK)
app.get('/api/suggestion', async (req, res) => {
    try {
        const { query, region } = req.query;
        // 使用浏览器端AK调用Suggestion API（避免CORS）
        const suggestionAK = BROWSER_AK;
        if (!suggestionAK) {
            return res.status(500).json({ error: 'BROWSER_AK not configured' });
        }
        const url = `${BAIDU_API_BASE}/place/v2/suggestion`;
        const response = await axios.get(url, {
            params: {
                query,
                region: region || '全国',
                output: 'json',
                ak: suggestionAK
            }
        });
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching suggestions:', error.message);
        res.status(500).json({ error: 'Failed to fetch suggestions' });
    }
});

// Proxy for Baidu Maps JavaScript API
app.get('/api/map-script', checkAK, async (req, res) => {
    try {
        const version = req.query.v || '3.0';
        const callback = req.query.callback || 'initMapCallback';

        // Fetch the Baidu Maps JS API with our server AK
        const url = `https://api.map.baidu.com/api`;
        const response = await axios.get(url, {
            params: {
                v: version,
                ak: SERVER_AK,
                callback: callback
            }
        });

        // Return the JavaScript content
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.send(response.data);
    } catch (error) {
        console.error('Error fetching map script:', error.message);
        res.status(500).send('// Failed to load Baidu Maps API');
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
