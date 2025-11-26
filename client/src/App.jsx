import React, { useState } from 'react';
import MapContainer from './components/MapContainer';
import { calculateDrivingRoute, searchPlace, reverseGeocode } from './services/baiduMapServices';
import { useLocalStorage } from './hooks/useLocalStorage';
import { generateId, formatDate } from './utils/helpers';
import './App.css';

function App() {
  // Tab状态
  const [activeTab, setActiveTab] = useState('current'); // current, markers, routes

  // 地图实例
  const [mapInstance, setMapInstance] = useState(null);

  // 调试mapInstance的变化
  const handleMapLoad = (map) => {
    console.log('handleMapLoad called with map:', !!map);
    setMapInstance(map);
  };

  // 当前路线状态
  const [startPoint, setStartPoint] = useState(null);
  const [endPoint, setEndPoint] = useState(null);
  const [routePath, setRoutePath] = useState([]);
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 搜索状态
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  // 持久化数据
  const [markers, setMarkers] = useLocalStorage('baidu_map_markers', []);
  const [savedRoutes, setSavedRoutes] = useLocalStorage('baidu_map_routes', []);

  // 地址状态
  const [startAddress, setStartAddress] = useState('');
  const [endAddress, setEndAddress] = useState('');

  const handleMapClick = (point) => {
    console.log('Map clicked:', point);

    // 立即设置坐标，显示"正在获取地址..."
    const coordStr = `${point.lng.toFixed(4)}, ${point.lat.toFixed(4)}`;
    const loadingStr = "正在获取地址...";

    if (!startPoint) {
      setStartPoint(point);
      setStartAddress(loadingStr);
      setRoutePath([]);
      setDistance('');
      setDuration('');
      fetchAddress(point, 'start');
    } else if (!endPoint) {
      setEndPoint(point);
      setEndAddress(loadingStr);
      fetchAddress(point, 'end');
    } else {
      // 重置并设置新的起点
      setStartPoint(point);
      setStartAddress(loadingStr);
      setEndPoint(null);
      setEndAddress('');
      setRoutePath([]);
      setDistance('');
      setDuration('');
      fetchAddress(point, 'start');
    }
  };

  const fetchAddress = async (point, type) => {
    try {
      const result = await reverseGeocode(point);
      const address = result.address;
      if (type === 'start') {
        setStartAddress(address);
      } else {
        setEndAddress(address);
      }
    } catch (error) {
      console.error('获取地址失败:', error);
      const coordStr = `${point.lng.toFixed(4)}, ${point.lat.toFixed(4)}`;
      if (type === 'start') {
        setStartAddress(coordStr);
      } else {
        setEndAddress(coordStr);
      }
    }
  };

  // 右键添加标注点
  const handleAddMarker = (point) => {
    const name = prompt('请输入标注点名称：');
    if (name) {
      const newMarker = {
        id: generateId(),
        name,
        lng: point.lng,
        lat: point.lat,
        createdAt: Date.now()
      };
      setMarkers([...markers, newMarker]);
    }
  };

  const deleteMarker = (id) => {
    setMarkers(markers.filter(m => m.id !== id));
  };

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.length > 1) {
      try {
        const results = await searchPlace(query, '全国');
        setSuggestions(results);
      } catch (err) {
        console.error('搜索失败:', err);
        setSuggestions([]);
      }
    } else {
      setSuggestions([]);
    }
  };

  const selectSuggestion = (item) => {
    // Browser-side search returns point directly
    if (item.point) {
      const point = { lng: item.point.lng, lat: item.point.lat };
      handleMapClick(point);
      setSearchQuery('');
      setSuggestions([]);

      // 地图移动到选中位置
      if (mapInstance) {
        mapInstance.panTo(item.point);
        mapInstance.setZoom(15);
      }
    }
  };

  const calculateRoute = async () => {
    console.log('calculateRoute called');
    console.log('startPoint:', startPoint);
    console.log('endPoint:', endPoint);
    console.log('mapInstance:', !!mapInstance);

    if (!startPoint || !endPoint || !mapInstance) {
      const missingIssues = [];
      if (!startPoint) missingIssues.push('起点');
      if (!endPoint) missingIssues.push('终点');
      if (!mapInstance) missingIssues.push('地图实例');

      const errorMsg = `请先设置${missingIssues.join('和')}，然后点击"开始算路"`;
      console.warn('Missing required data for route calculation:', missingIssues);
      setError(errorMsg);
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('Calling calculateDrivingRoute service...');
      // The calculateDrivingRoute service now expects plain coordinates
      const result = await calculateDrivingRoute(mapInstance, startPoint, endPoint);
      console.log('Route calculation result:', result);
      setDistance(result.distance);
      setDuration(result.duration);
      setRoutePath(result.path);
    } catch (err) {
      console.error('Route calculation error:', err);
      setError('计算路线失败: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveCurrentRoute = () => {
    if (!startPoint || !endPoint || !routePath.length) {
      alert('请先计算路线');
      return;
    }

    const name = prompt('请输入路线名称：');
    if (name) {
      const newRoute = {
        id: generateId(),
        name,
        startPoint,
        endPoint,
        distance,
        duration,
        path: routePath,
        createdAt: Date.now()
      };
      setSavedRoutes([...savedRoutes, newRoute]);
      alert('路线已保存');
    }
  };

  const loadRoute = (route) => {
    setStartPoint(route.startPoint);
    setEndPoint(route.endPoint);
    setRoutePath(route.path);
    setDistance(route.distance);
    setDuration(route.duration);
    setActiveTab('current');
  };

  const deleteRoute = (id) => {
    if (confirm('确定删除此路线？')) {
      setSavedRoutes(savedRoutes.filter(r => r.id !== id));
    }
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <h1>百度地图路径规划</h1>

        {/* Tab切换 */}
        <div className="tabs">
          <button
            className={activeTab === 'current' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('current')}
          >
            当前路线
          </button>
          <button
            className={activeTab === 'markers' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('markers')}
          >
            标注点 ({markers.length})
          </button>
          <button
            className={activeTab === 'routes' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('routes')}
          >
            已保存路线 ({savedRoutes.length})
          </button>
        </div>

        {/* 当前路线Tab */}
        {activeTab === 'current' && (
          <div className="tab-content">
            <div className="search-box">
              <label htmlFor="location-search" className="visually-hidden">搜索地点</label>
              <input
                id="location-search"
                name="location-search"
                type="text"
                placeholder="搜索地点 (点击设为起点/终点)"
                aria-label="搜索地点"
                value={searchQuery}
                onChange={handleSearch}
              />
              {suggestions.length > 0 && (
                <ul className="suggestions-list">
                  {suggestions.map((item, index) => (
                    <li key={index} onClick={() => selectSuggestion(item)}>
                      {item.name} <span className="city">{item.city}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="instructions">
              <p>1. 点击地图或搜索设置 <b>起点</b></p>
              <p>2. 再次点击设置 <b>终点</b></p>
              <p>3. 右键点击地图可添加标注点</p>
            </div>

            <div className="status">
              <div>起点: {startAddress || (startPoint ? `${startPoint.lng.toFixed(4)}, ${startPoint.lat.toFixed(4)}` : '未设置')}</div>
              <div>终点: {endAddress || (endPoint ? `${endPoint.lng.toFixed(4)}, ${endPoint.lat.toFixed(4)}` : '未设置')}</div>
            </div>

            <button
              onClick={calculateRoute}
              disabled={!startPoint || !endPoint || loading}
              className="calculate-btn"
            >
              {loading ? '计算中...' : '开始算路'}
            </button>

            {distance && (
              <div className="result">
                <h3>计算结果</h3>
                <p>总距离: {distance}</p>
                <p>预计耗时: {duration}</p>
                <button onClick={saveCurrentRoute} className="save-btn">
                  保存此路线
                </button>
              </div>
            )}

            {error && <div className="error">{error}</div>}
          </div>
        )}

        {/* 标注点Tab */}
        {activeTab === 'markers' && (
          <div className="tab-content">
            <h3>标注点列表</h3>
            {markers.length === 0 ? (
              <p className="empty-hint">暂无标注点，右键点击地图添加</p>
            ) : (
              <ul className="item-list">
                {markers.map(marker => (
                  <li key={marker.id} className="item">
                    <div className="item-info">
                      <strong>{marker.name}</strong>
                      <small>{marker.lng.toFixed(4)}, {marker.lat.toFixed(4)}</small>
                      <small>{formatDate(marker.createdAt)}</small>
                    </div>
                    <button onClick={() => deleteMarker(marker.id)} className="delete-btn">
                      删除
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* 已保存路线Tab */}
        {activeTab === 'routes' && (
          <div className="tab-content">
            <h3>已保存路线</h3>
            {savedRoutes.length === 0 ? (
              <p className="empty-hint">暂无保存的路线</p>
            ) : (
              <ul className="item-list">
                {savedRoutes.map(route => (
                  <li key={route.id} className="item">
                    <div className="item-info">
                      <strong>{route.name}</strong>
                      <small>距离: {route.distance} | 时间: {route.duration}</small>
                      <small>{formatDate(route.createdAt)}</small>
                    </div>
                    <div className="item-actions">
                      <button onClick={() => loadRoute(route)} className="load-btn">
                        加载
                      </button>
                      <button onClick={() => deleteRoute(route.id)} className="delete-btn">
                        删除
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="map-wrapper">
        <MapContainer
          onMapLoad={handleMapLoad}
          onMapClick={handleMapClick}
          onRightClick={handleAddMarker}
          routePath={routePath}
          markers={[
            ...markers,
            // 添加起点标记
            ...(startPoint ? [{
              lng: startPoint.lng,
              lat: startPoint.lat,
              name: startAddress || '起点'
            }] : []),
            // 添加终点标记
            ...(endPoint ? [{
              lng: endPoint.lng,
              lat: endPoint.lat,
              name: endAddress || '终点'
            }] : [])
          ]}
        />
      </div>
    </div>
  );
}

export default App;
