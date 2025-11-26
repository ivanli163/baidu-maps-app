/**
 * 百度地图服务封装 - 纯浏览器端实现
 * 使用百度地图 JavaScript API 提供所有功能
 */

/**
 * 驾车路线规划 (使用后端代理API)
 * @param {BMap.Map} map - 地图实例
 * @param {BMap.Point} startPoint - 起点
 * @param {BMap.Point} endPoint - 终点
 * @returns {Promise} - 返回路线数据
 */
export const calculateDrivingRoute = async (map, startPoint, endPoint) => {
    console.log('calculateDrivingRoute called with:', {
        map: !!map,
        startPoint,
        endPoint
    });

    try {
        // 将坐标转换为字符串格式
        const origin = `${startPoint.lat},${startPoint.lng}`;
        const destination = `${endPoint.lat},${endPoint.lng}`;

        console.log('Calling backend direction API:', {
            origin,
            destination
        });

        // 调用后端API - 使用环境变量配置
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
        const response = await fetch(`${API_BASE_URL}/api/direction?origin=${origin}&destination=${destination}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Backend API response:', data);

        // 检查响应状态
        if (data.status !== 0 && data.status !== 'ok') {
            throw new Error(data.message || `路线规划失败，状态码: ${data.status}`);
        }

        // 处理百度地图API响应格式
        if (data.result && data.result.routes && data.result.routes.length > 0) {
            const route = data.result.routes[0];

            // 提取路径坐标
            let pathPoints = [];
            if (route.polyline && route.polyline.length > 0) {
                // 解码百度地图的polyline格式
                const polyline = route.polyline;
                // 这里需要根据实际的polyline格式进行解码
                // 如果是压缩格式，需要解码；如果已经是坐标数组，直接使用
                if (typeof polyline === 'string') {
                    pathPoints = decodeBaiduPolyline(polyline);
                } else if (Array.isArray(polyline)) {
                    pathPoints = polyline.map(point => {
                        if (typeof point === 'string' && point.includes(',')) {
                            const [lat, lng] = point.split(',').map(Number);
                            return { lng, lat };
                        }
                        return point;
                    });
                }
            }

            // 提取距离和时间
            const distance = route.distance ? `${(route.distance / 1000).toFixed(1)}公里` : '未知距离';
            const duration = route.duration ? `${Math.round(route.duration / 60)}分钟` : '未知时间';

            console.log('Processed route data:', {
                distance,
                duration,
                pathPointsCount: pathPoints.length
            });

            return {
                distance: distance,
                duration: duration,
                path: pathPoints,
                numSteps: 1,
                originalRoute: route,
                polylinePath: pathPoints
            };
        } else {
            throw new Error('未找到有效路线');
        }
    } catch (error) {
        console.error('Route calculation error:', error);
        throw error;
    }
};

/**
 * 解码百度地图polyline格式 (如果需要)
 * @param {string} encoded - 编码的polyline字符串
 * @returns {Array} - 解码后的坐标点数组
 */
function decodeBaiduPolyline(encoded) {
    // 百度地图polyline解码逻辑
    // 这是一个简化的解码函数，实际实现可能需要根据百度地图的具体编码格式调整
    const points = [];
    let index = 0;
    const len = encoded.length;
    let lat = 0;
    let lng = 0;

    while (index < len) {
        let b;
        let shift = 0;
        let result = 0;

        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);

        let dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
        lat += dlat;

        shift = 0;
        result = 0;

        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);

        let dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
        lng += dlng;

        points.push({ lng: lng / 1e6, lat: lat / 1e6 });
    }

    return points;
}

/**
 * 地点搜索（用于搜索建议，使用百度地图JavaScript API）
 * @param {string} query - 搜索关键词
 * @param {string} city - 城市名称
 * @returns {Promise} - 返回搜索结果
 */
export const searchPlace = (query, city = '全国') => {
    return new Promise((resolve, reject) => {
        try {
            if (!query || query.trim().length < 2) {
                resolve([]);
                return;
            }

            const localSearch = new window.BMap.LocalSearch(city, {
                onSearchComplete: (results) => {
                    try {
                        if (localSearch.getStatus() === window.BMAP_STATUS_SUCCESS) {
                            const pois = [];
                            const total = results.getCurrentNumPois();

                            for (let i = 0; i < total; i++) {
                                const poi = results.getPoi(i);
                                if (poi && poi.point) {
                                    pois.push({
                                        name: poi.title,
                                        title: poi.title,
                                        address: poi.address || '',
                                        city: poi.city || city,
                                        point: {
                                            lng: poi.point.lng,
                                            lat: poi.point.lat
                                        },
                                        location: {
                                            lng: poi.point.lng,
                                            lat: poi.point.lat
                                        },
                                        province: poi.province || '',
                                        district: poi.district || ''
                                    });
                                }
                            }

                            resolve(pois);
                        } else {
                            resolve([]);
                        }
                    } catch (error) {
                        console.error("Search results processing error:", error);
                        resolve([]);
                    }
                },
                pageCapacity: 10, // 限制返回结果数量
                renderOptions: {
                    autoViewport: false
                }
            });

            localSearch.search(query.trim());
        } catch (error) {
            console.error("Search place error:", error);
            resolve([]);
        }
    });
};

/**
 * 创建自动完成实例
 * @param {HTMLInputElement} input - 输入框元素
 * @param {Function} onConfirm - 选择回调
 * @returns {BMap.Autocomplete} - 自动完成实例
 */
export const createAutocomplete = (input, onConfirm) => {
    const ac = new window.BMap.Autocomplete({
        input: input,
        location: '全国'
    });

    ac.addEventListener('onconfirm', (e) => {
        const _value = e.item.value;
        const myValue = _value.province + _value.city + _value.district + _value.street + _value.business;

        // 使用 LocalSearch 获取精确坐标
        const local = new window.BMap.LocalSearch('全国', {
            onSearchComplete: (results) => {
                if (local.getStatus() === window.BMAP_STATUS_SUCCESS) {
                    const poi = results.getPoi(0);
                    if (poi && onConfirm) {
                        onConfirm({
                            title: poi.title,
                            name: poi.title,
                            point: poi.point,
                            address: poi.address,
                            location: {
                                lng: poi.point.lng,
                                lat: poi.point.lat
                            }
                        });
                    }
                }
            }
        });
        local.search(myValue);
    });

    return ac;
};

/**
 * 地理编码 - 将地址转换为坐标
 * @param {string} address - 地址
 * @param {string} city - 城市
 * @returns {Promise} - 返回坐标
 */
export const geocodeAddress = (address, city = '全国') => {
    return new Promise((resolve, reject) => {
        const geocoder = new window.BMap.Geocoder();
        geocoder.getPoint(address, (point) => {
            if (point) {
                resolve(point);
            } else {
                reject(new Error('地址解析失败'));
            }
        }, city);
    });
};

/**
 * 逆地理编码 - 将坐标转换为地址
 * @param {BMap.Point} point - 坐标点
 * @returns {Promise} - 返回地址信息
 */
export const reverseGeocode = (point) => {
    return new Promise((resolve, reject) => {
        const geocoder = new window.BMap.Geocoder();
        geocoder.getLocation(point, (result) => {
            if (result) {
                resolve({
                    address: result.address,
                    addressComponents: result.addressComponents,
                    business: result.business,
                    surroundingPois: result.surroundingPois
                });
            } else {
                reject(new Error('逆地理编码失败'));
            }
        });
    });
};
