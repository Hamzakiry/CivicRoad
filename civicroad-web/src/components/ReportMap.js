import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import { Link } from "react-router-dom";
import StatusBadge, { formatStatusLabel } from "./StatusBadge";

const DEFAULT_CENTER = [30.4278, -9.5981]; // Agadir
const DEFAULT_ZOOM = 12;

const STATUS_COLORS = {
  pending: "#f59e0b",
  in_progress: "#2563eb",
  resolved: "#10b981",
  false: "#ef4444",
  "En attente": "#f59e0b",
  "En cours": "#2563eb",
  "Résolu": "#10b981",
  "Faux signalement": "#ef4444",
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildPopupMarkup(report) {
  const title = report.title || "Signalement sans titre";
  const category = report.category_name || report.category || "Non catégorisé";
  const status = formatStatusLabel(report.status);
  const address = report.address || report.location || report.street || "Adresse non précisée";

  return `
    <div style="min-width: 220px; font-family: Arial, sans-serif;">
      <strong style="font-size: 14px;">${escapeHtml(title)}</strong>
      <div style="margin-top: 6px; color: #334155;">${escapeHtml(category)}</div>
      <div style="margin-top: 6px; color: #475569;">${escapeHtml(address)}</div>
      <div style="margin-top: 8px; font-weight: 600; color: #0f172a;">${escapeHtml(status)}</div>
    </div>
  `;
}

function normalizeReports(reports) {
  return (reports || []).filter((report) => {
    const lat = Number(report.latitude);
    const lng = Number(report.longitude);

    return Number.isFinite(lat) && Number.isFinite(lng);
  });
}

function ReportMap({ reports = [], compact = false }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  const validReports = useMemo(() => normalizeReports(reports), [reports]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    mapRef.current = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: !compact,
    }).setView(DEFAULT_CENTER, DEFAULT_ZOOM);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(mapRef.current);

    layerRef.current = L.layerGroup().addTo(mapRef.current);

    requestAnimationFrame(() => {
      mapRef.current?.invalidateSize();
    });

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, [compact]);

  useEffect(() => {
    if (!mapRef.current || !layerRef.current) return;

    layerRef.current.clearLayers();

    if (!validReports.length) {
      mapRef.current.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
      return;
    }

    const bounds = [];

    validReports.forEach((report) => {
      const lat = Number(report.latitude);
      const lng = Number(report.longitude);
      const latLng = [lat, lng];

      const marker = L.circleMarker(latLng, {
        radius: compact ? 8 : 10,
        color: "#ffffff",
        weight: 3,
        fillColor: STATUS_COLORS[report.status] || "#475569",
        fillOpacity: 0.95,
      });

      marker.bindPopup(buildPopupMarkup(report));
      marker.addTo(layerRef.current);
      bounds.push(latLng);
    });

    if (bounds.length === 1) {
      mapRef.current.setView(bounds[0], compact ? 14 : 15);
    } else {
      mapRef.current.fitBounds(bounds, {
        padding: [36, 36],
      });
    }

    requestAnimationFrame(() => {
      mapRef.current?.invalidateSize();
    });
  }, [compact, validReports]);

  return (
    <div className="map-layout">
      <div className={`map-card ${compact ? "map-panel--compact" : "map-panel"}`}>
        <div className="map-canvas" ref={containerRef} />
      </div>

      <div className="section-card">
        <div className="section-heading">
          <div>
            <h3 className="section-title">Signalements sur la carte</h3>
            <p className="section-copy">
              Visualisation des incidents disposant de coordonnées valides.
            </p>
          </div>
        </div>

        <div className="quick-list">
          {validReports.length ? (
            validReports.map((report) => (
              <Link
                className="quick-item"
                key={report.id}
                to={`/reports/${report.id}`}
              >
                <div className="quick-item__copy">
                  <p className="quick-item__title">
                    {report.title || "Signalement sans titre"}
                  </p>
                  <p className="quick-item__meta">
                    {report.category_name || report.category || "Non catégorisé"}
                  </p>
                </div>
                <StatusBadge status={report.status} />
              </Link>
            ))
          ) : (
            <div className="empty-state">
              Aucun signalement avec coordonnées valides n’est disponible pour
              l’affichage cartographique.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ReportMap;