import React from 'react';
import L from 'leaflet';

export default function GoogleMapView({
  nodes,
  edges = [],
  src,
  dst,
  onSelect,
  accent = '#d97757',
  pathEdges = [],
  mstEdges = [],
  algo = 'dijkstra',
  running = false,
  layers = { roads: true, heatmap: true, facilities: true },
  trafficMult = 0,
}) {
  const mapRootRef = React.useRef(null);
  const mapRef = React.useRef(null);
  const nodeMarkersRef = React.useRef([]);
  const routeLayerRef = React.useRef(null);
  const heatLayerRef = React.useRef(null);
  const currentMarkerRef = React.useRef(null);
  const [currentLocation, setCurrentLocation] = React.useState(null);
  const [status, setStatus] = React.useState('Loading OpenStreetMap...');

  const nodeById = React.useMemo(
    () => Object.fromEntries(nodes.map((n) => [n.id, n])),
    [nodes]
  );

  const clearNodeMarkers = React.useCallback(() => {
    for (const marker of nodeMarkersRef.current) marker.remove();
    nodeMarkersRef.current = [];
  }, []);
  const clearRoute = React.useCallback(() => {
    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }
  }, []);
  const clearHeat = React.useCallback(() => {
    if (heatLayerRef.current) {
      heatLayerRef.current.remove();
      heatLayerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    if (!mapRootRef.current || mapRef.current) return;

    const map = L.map(mapRootRef.current, {
      center: [26.8206, 30.8025],
      zoom: 6,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    setStatus('OpenStreetMap live mode (OSRM routing)');

    return () => {
      clearNodeMarkers();
      clearHeat();
      if (currentMarkerRef.current) {
        currentMarkerRef.current.remove();
        currentMarkerRef.current = null;
      }
      if (routeLayerRef.current) {
        routeLayerRef.current.remove();
        routeLayerRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
  }, [clearNodeMarkers, clearHeat]);

  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!layers.facilities) {
      clearNodeMarkers();
      return;
    }

    clearNodeMarkers();
    for (const n of nodes) {
      if (typeof n.lat !== 'number' || typeof n.lng !== 'number') continue;
      const isSrc = n.id === src;
      const isDst = n.id === dst;
      const marker = L.circleMarker([n.lat, n.lng], {
        radius: isSrc || isDst ? 7 : 5,
        color: isSrc || isDst ? accent : 'rgba(10,19,34,0.7)',
        fillColor: isSrc ? accent : isDst ? '#ffffff' : '#f8fafc',
        fillOpacity: 1,
        weight: 2,
      })
        .addTo(map)
        .bindTooltip(isSrc ? 'S' : isDst ? 'D' : n.name, {
          permanent: isSrc || isDst,
          direction: 'top',
          opacity: 0.95,
        });
      marker.on('click', () => onSelect(n.id, src ? 'dst' : 'src'));
      nodeMarkersRef.current.push(marker);
    }
  }, [nodes, src, dst, onSelect, accent, clearNodeMarkers, layers.facilities]);

  const drawPolyline = React.useCallback(
    (coords) => {
      const map = mapRef.current;
      if (!map) return;
      if (!layers.roads) {
        clearRoute();
        return;
      }
      const latLngs = coords.map((c) => [c[1], c[0]]);
      if (!routeLayerRef.current || !(routeLayerRef.current instanceof L.Polyline)) {
        clearRoute();
        routeLayerRef.current = L.polyline(latLngs, {
          color: accent,
          weight: 5,
          opacity: 0.92,
        }).addTo(map);
      } else {
        routeLayerRef.current.setStyle({ color: accent, weight: 5, opacity: 0.92 });
        routeLayerRef.current.setLatLngs(latLngs);
      }
    },
    [accent, clearRoute, layers.roads]
  );

  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    clearHeat();
    if (!layers.heatmap) return;

    const nodeBy = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const trafficColor = (v) => {
      const h = 130 - v * 130;
      return `hsl(${h}, 70%, 50%)`;
    };
    const circles = [];
    for (const e of edges) {
      const a = nodeBy[e.a];
      const b = nodeBy[e.b];
      if (!a || !b || typeof a.lat !== 'number' || typeof b.lat !== 'number') continue;

      // Draw congestion circles on road midpoints for medium/heavy traffic.
      const t = Math.min(1, e.traffic * (1 + trafficMult * 1.25));
      if (t < 0.45) continue;

      const midLat = (a.lat + b.lat) / 2;
      const midLng = (a.lng + b.lng) / 2;
      const color = trafficColor(t);
      const r = 4 + t * 8;

      circles.push(
        L.circleMarker([midLat, midLng], {
          radius: r,
          color,
          weight: 1.2,
          opacity: 0.8,
          fillColor: color,
          fillOpacity: 0.22 + t * 0.28,
        })
      );
    }
    heatLayerRef.current = L.layerGroup(circles).addTo(map);
  }, [edges, nodes, trafficMult, layers.heatmap, clearHeat]);

  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!navigator.geolocation) {
      setStatus('Geolocation is not supported by this browser');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const loc = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCurrentLocation(loc);

        if (!currentMarkerRef.current) {
          currentMarkerRef.current = L.circleMarker([loc.lat, loc.lng], {
            radius: 8,
            color: '#ffffff',
            fillColor: '#2563eb',
            fillOpacity: 1,
            weight: 2,
          }).addTo(map);
          map.setView([loc.lat, loc.lng], 10);
        } else {
          currentMarkerRef.current.setLatLng([loc.lat, loc.lng]);
        }
      },
      () => setStatus('Location permission denied'),
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!layers.roads) {
      clearRoute();
      return;
    }

    const activeAlgoEdges = algo === 'mst' ? mstEdges : pathEdges;
    if (!Array.isArray(activeAlgoEdges) || activeAlgoEdges.length === 0) {
      if (!running) setStatus('Waiting for route...');
      return;
    }

    const segments = [];
    for (const e of activeAlgoEdges) {
      const a = nodeById[e.a];
      const b = nodeById[e.b];
      if (!a || !b || typeof a.lat !== 'number' || typeof b.lat !== 'number') continue;
      segments.push([
        [a.lat, a.lng],
        [b.lat, b.lng],
      ]);
    }

    if (segments.length === 0) {
      clearRoute();
      return;
    }

    clearRoute();
    routeLayerRef.current = L.layerGroup(
      segments.map((seg) =>
        L.polyline(seg, {
          color: accent,
          weight: algo === 'mst' ? 4 : 5,
          opacity: 0.94,
        })
      )
    ).addTo(map);
    setStatus(running ? `Animating ${algo.toUpperCase()}...` : `Showing ${algo.toUpperCase()} path`);
  }, [pathEdges, mstEdges, algo, nodeById, accent, clearRoute, running, layers.roads]);

  React.useEffect(() => {
    if (running) return;
    if (!layers.roads) {
      clearRoute();
      return;
    }

    const dstNode = nodeById[dst];
    if (!dstNode || typeof dstNode.lat !== 'number' || typeof dstNode.lng !== 'number') {
      clearRoute();
      return;
    }

    const activeAlgoEdges = algo === 'mst' ? mstEdges : pathEdges;
    if (Array.isArray(activeAlgoEdges) && activeAlgoEdges.length > 0) return;

    const sourceLocation =
      currentLocation ||
      (src && nodeById[src] ? { lat: nodeById[src].lat, lng: nodeById[src].lng } : null);

    if (!sourceLocation) {
      clearRoute();
      return;
    }

    const url = `https://router.project-osrm.org/route/v1/driving/${sourceLocation.lng},${sourceLocation.lat};${dstNode.lng},${dstNode.lat}?overview=full&geometries=geojson`;
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        const coords = data?.routes?.[0]?.geometry?.coordinates;
        if (Array.isArray(coords) && coords.length > 1) {
          drawPolyline(coords);
          setStatus('Showing OSRM live driving route');
        } else {
          clearRoute();
          setStatus('Unable to fetch route right now');
        }
      })
      .catch(() => {
        clearRoute();
        setStatus('Unable to fetch route right now');
      });
  }, [src, dst, nodeById, currentLocation, drawPolyline, clearRoute, pathEdges, mstEdges, algo, running, layers.roads]);

  return (
    <div className="map-wrap">
      <div ref={mapRootRef} className="google-map-canvas" />
      <div className="google-map-status">{status}</div>
    </div>
  );
}
