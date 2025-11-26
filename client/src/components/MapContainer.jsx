import React, { useEffect, useRef, useState } from 'react';

const MapContainer = ({ onMapLoad, routePath, onMapClick, onRightClick, markers = [] }) => {
    const mapRef = useRef(null);
    const [mapInstance, setMapInstance] = useState(null);
    const markersRef = useRef([]);
    const polylinesRef = useRef([]);
    const isInitializedRef = useRef(false);

    // 使用 ref 保存回调函数，避免依赖变化
    const onMapLoadRef = useRef(onMapLoad);
    const onMapClickRef = useRef(onMapClick);
    const onRightClickRef = useRef(onRightClick);

    // 更新 ref
    useEffect(() => {
        onMapLoadRef.current = onMapLoad;
        onMapClickRef.current = onMapClick;
        onRightClickRef.current = onRightClick;
    });

    useEffect(() => {
        const loadMapScript = () => {
            if (window.BMap) {
                initMap();
                return;
            }

            const script = document.createElement('script');
            const ak = import.meta.env.VITE_BROWSER_AK || 'YOUR_BROWSER_AK_HERE';
            script.src = `https://api.map.baidu.com/api?v=3.0&ak=${ak}&callback=initMapCallback`;
            document.body.appendChild(script);

            window.initMapCallback = () => {
                initMap();
            };
        };

        const initMap = () => {
            if (mapRef.current && !isInitializedRef.current) {
                isInitializedRef.current = true;
                console.log("Initializing map...");
                console.log("window.BMap available:", !!window.BMap);

                // 清除容器内容，防止重复初始化
                mapRef.current.innerHTML = '';

                const map = new window.BMap.Map(mapRef.current);
                console.log("BMap.Map created successfully");

                // 设置中心点为江门 (113.0819, 22.5787)
                const point = new window.BMap.Point(113.0819, 22.5787);
                map.centerAndZoom(point, 13); // 调整缩放级别以便查看整个江门
                map.enableScrollWheelZoom(true);

                // 设置鼠标样式，提示用户可以点击
                map.setDefaultCursor("default");

                // Add controls
                map.addControl(new window.BMap.NavigationControl());
                map.addControl(new window.BMap.ScaleControl());

                // 左键点击 - BMap v3.0 使用不同的事件绑定方式
                map.addEventListener("click", (e) => {
                    console.log("Map clicked at:", e.point);
                    if (onMapClickRef.current) {
                        onMapClickRef.current(e.point);
                    }
                });

                // 右键点击
                map.addEventListener("rightclick", (e) => {
                    console.log("Map right-clicked at:", e.point);
                    if (onRightClickRef.current) onRightClickRef.current(e.point);
                });

                // 添加移动设备的触摸支持
                map.addEventListener("touchstart", (e) => {
                    const touch = e.touches[0];
                    if (touch && onMapClickRef.current) {
                        // 将触摸坐标转换为地图坐标
                        const point = map.pixelToPoint(new window.BMap.Pixel(touch.clientX, touch.clientY));
                        onMapClickRef.current(point);
                    }
                });

                setMapInstance(map);
                console.log("Map instance set, calling onMapLoad callback");
                if (onMapLoadRef.current) {
                    console.log("onMapLoad callback found, calling with map:", !!map);
                    onMapLoadRef.current(map);
                } else {
                    console.log("onMapLoad callback not found");
                }
            }
        };

        loadMapScript();
    }, []); // 只在组件挂载时运行一次

    // 处理路线渲染
    useEffect(() => {
        if (!mapInstance || !routePath || routePath.length === 0) {
            return;
        }

        // 清除之前的路线
        polylinesRef.current.forEach(polyline => {
            mapInstance.removeOverlay(polyline);
        });
        polylinesRef.current = [];

        // 转换路径点为BMap.Point数组
        const bmapPath = routePath.map(point => new window.BMap.Point(point.lng, point.lat));

        // 创建新的路线
        const polyline = new window.BMap.Polyline(bmapPath, {
            strokeColor: "blue",
            strokeWeight: 6,
            strokeOpacity: 0.7
        });

        mapInstance.addOverlay(polyline);
        polylinesRef.current.push(polyline);

        // 调整视图以包含整条路线
        mapInstance.setViewport(bmapPath);

    }, [mapInstance, routePath]);

    // 处理标记点渲染
    useEffect(() => {
        if (!mapInstance) {
            return;
        }

        // 清除之前的标记点
        markersRef.current.forEach(marker => {
            mapInstance.removeOverlay(marker);
        });
        markersRef.current = [];

        // 添加新的标记点
        markers.forEach(markerData => {
            const point = new window.BMap.Point(markerData.lng, markerData.lat);
            const marker = new window.BMap.Marker(point);

            // 添加标签
            if (markerData.name) {
                const label = new window.BMap.Label(markerData.name, {
                    offset: new window.BMap.Size(20, -10)
                });
                marker.setLabel(label);
            }

            mapInstance.addOverlay(marker);
            markersRef.current.push(marker);
        });
    }, [mapInstance, markers]);

    return <div ref={mapRef} style={{ width: '100%', height: '100%', position: 'relative', zIndex: 1 }} />;
};

export default MapContainer;
