import React, { useState, useEffect, useRef } from 'react';

// ─────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────

const LOADING_PHASES = [
  'Estimating market size',
  'Mapping competitors',
  'Applying disruption frameworks',
  'Evaluating defensibility',
  'Modeling entry strategy',
  'Assessing risks',
  'Forming recommendations',
];

const EXAMPLES = [
  {
    idea: 'An AI-powered personal wardrobe stylist that analyzes your existing clothes via photos, suggests daily outfits based on your calendar events and weather, and recommends new pieces to fill gaps in your wardrobe.',
    customer: 'Millennials aged 25-40 who care about looking good but lack the time or confidence to style themselves consistently',
    market: 'United States',
  },
  {
    idea: 'A subscription service that gives homeowners on-demand access to a dedicated, vetted handyman for repairs, preventive maintenance, and small improvement projects with a guaranteed 4-hour response window.',
    customer: 'Homeowners aged 30-55 in suburban and urban areas who own single-family homes and lack reliable contractor relationships',
    market: 'United States',
  },
  {
    idea: 'An AI-powered compliance automation platform that helps fintech startups navigate regulatory requirements across multiple jurisdictions, auto-generates required documentation, and monitors for regulatory changes in real time.',
    customer: 'Fintech startups with 10-150 employees facing complex financial compliance requirements across multiple jurisdictions',
    market: 'United States, European Union',
  },
];

const SECTIONS = [
  { id: 'market',          label: 'Market Opportunity',         roman: 'I.'   },
  { id: 'competitors',     label: 'Competitive Landscape',      roman: 'II.'  },
  { id: 'disruption',      label: 'Disruption Analysis',        roman: 'III.' },
  { id: 'ip',              label: 'IP & Defensibility',         roman: 'IV.'  },
  { id: 'entry',           label: 'Market Entry Strategy',      roman: 'V.'   },
  { id: 'risks',           label: 'Risk Assessment',            roman: 'VI.'  },
  { id: 'recommendations', label: 'Strategic Recommendations',  roman: 'VII.' },
];

// ─────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function renderMarkdown(text) {
  if (!text) {
    return <p style={{ color: 'var(--text-secondary)' }}>No content available.</p>;
  }

  const lines = text.split('\n');
  const elements = [];
  let listItems = [];
  let key = 0;

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={key++} style={{ paddingLeft: '1.4rem', marginBottom: '1rem' }}>
          {listItems}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      return;
    }

    if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(
        <h4 key={key++} style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', marginBottom: '0.5rem', marginTop: '1.5rem' }}>
          {trimmed.slice(4)}
        </h4>
      );
      return;
    }

    if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(
        <h3 key={key++} style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: '0.75rem', marginTop: '1.5rem' }}>
          {trimmed.slice(3)}
        </h3>
      );
      return;
    }

    if (trimmed.startsWith('- ')) {
      listItems.push(
        <li key={key++} style={{ marginBottom: '0.3rem', lineHeight: 1.7 }}>
          {renderInline(trimmed.slice(2))}
        </li>
      );
      return;
    }

    flushList();
    elements.push(
      <p key={key++} style={{ marginBottom: '1rem', lineHeight: 1.8 }}>
        {renderInline(trimmed)}
      </p>
    );
  });

  flushList();
  return <>{elements}</>;
}

function getViabilityColor(score) {
  if (score >= 8) return 'var(--success)';
  if (score >= 6) return 'var(--accent-blue)';
  return 'var(--accent)';
}

function getThreatColor(level) {
  const l = (level || '').toLowerCase();
  if (l === 'high') return 'var(--danger)';
  if (l === 'medium') return 'var(--warning)';
  return 'var(--success)';
}

function deriveRating(score) {
  if ((score || 0) >= 7) return 'Strong';
  if ((score || 0) >= 5) return 'Moderate';
  return 'Weak';
}

function getRatingColor(rating) {
  const r = (rating || '').toLowerCase();
  if (r === 'strong') return 'var(--success)';
  if (r === 'moderate') return 'var(--warning)';
  return 'var(--danger)';
}

// ─────────────────────────────────────────────────────────────
// TOP PROGRESS BAR
// ─────────────────────────────────────────────────────────────

function TopProgressBar({ progress }) {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: 2,
        width: `${progress * 100}%`,
        backgroundColor: 'var(--accent)',
        zIndex: 10000,
        transition: 'width 0.4s ease',
        pointerEvents: 'none',
      }}
    />
  );
}

// ─────────────────────────────────────────────────────────────
// HISTORY PANEL
// ─────────────────────────────────────────────────────────────

function HistoryPanel({ history, onLoad, onClose, onDelete }) {
  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(26,26,24,0.28)',
          zIndex: 200,
          cursor: 'pointer',
        }}
      />
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 360,
          backgroundColor: 'var(--card-bg)',
          borderLeft: '1px solid var(--divider)',
          zIndex: 201,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-8px 0 32px rgba(0,0,0,0.06)',
        }}
      >
        <div
          style={{
            padding: '24px 24px 16px',
            borderBottom: '1px solid var(--divider)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--text-secondary)',
            }}
          >
            Saved Analyses
          </span>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--text-secondary)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Close
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
          {history.length === 0 ? (
            <p
              style={{
                padding: '28px 24px',
                color: 'var(--text-secondary)',
                fontSize: '14px',
                lineHeight: 1.6,
              }}
            >
              No analyses saved yet. Complete an analysis to save it here.
            </p>
          ) : (
            history.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '14px 24px',
                  borderBottom: '1px solid var(--divider)',
                  gap: 12,
                  transition: 'background-color 0.1s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <div
                  style={{ flex: 1, cursor: 'pointer', minWidth: 0 }}
                  onClick={() => onLoad(item)}
                >
                  <div
                    style={{
                      fontSize: '14px',
                      marginBottom: 3,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.startup_name_suggestion || 'Unnamed'}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      gap: 12,
                    }}
                  >
                    <span style={{ color: getViabilityColor(item.viability_score), fontWeight: 700 }}>
                      {item.viability_score}/10
                    </span>
                    <span>{item.date}</span>
                  </div>
                </div>
                <button
                  onClick={() => onDelete(i)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '16px',
                    color: 'var(--text-secondary)',
                    padding: '2px 4px',
                    lineHeight: 1,
                    flexShrink: 0,
                  }}
                  title="Delete"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// MARKDOWN CONTENT
// ─────────────────────────────────────────────────────────────

function MarkdownContent({ text, dropCap = false }) {
  return (
    <div className={dropCap ? 'drop-cap' : ''} style={{ lineHeight: 1.8, fontSize: '15px' }}>
      {renderMarkdown(text)}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// VERDICT STRIP
// ─────────────────────────────────────────────────────────────

function VerdictStrip({ analysis }) {
  return (
    <div
      style={{
        borderTop: '1px solid var(--divider)',
        borderBottom: '1px solid var(--divider)',
        padding: '28px 48px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
        <div style={{ flex: '0 0 auto' }}>
          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '28px',
              fontWeight: 400,
              letterSpacing: '-0.01em',
            }}
          >
            {analysis.startup_name_suggestion || 'Untitled Venture'}
          </div>
        </div>

        <div style={{ width: 1, height: 44, backgroundColor: 'var(--divider)', flex: '0 0 auto' }} />

        <div style={{ flex: 1, minWidth: 200 }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
            {analysis.one_line_verdict}
          </p>
        </div>

        <div style={{ width: 1, height: 44, backgroundColor: 'var(--divider)', flex: '0 0 auto' }} />

        <div style={{ flex: '0 0 auto', textAlign: 'right' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '52px',
              fontWeight: 700,
              color: getViabilityColor(analysis.viability_score),
              lineHeight: 1,
            }}
          >
            {analysis.viability_score}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '14px',
              color: 'var(--text-secondary)',
              marginLeft: 2,
            }}
          >
            /10
          </span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// METRICS PANEL
// ─────────────────────────────────────────────────────────────

function MetricsPanel({ analysis }) {
  const metrics = [
    { label: 'TAM',           value: analysis.tam_estimate      || '—' },
    { label: 'SAM',           value: analysis.sam_estimate      || '—' },
    { label: 'SOM',           value: analysis.som_estimate      || '—' },
    { label: 'Capital Req.',  value: analysis.ideal_capital     || '—' },
    { label: 'Funding Stage', value: analysis.funding_stage     || '—' },
    { label: 'Time to Rev.',  value: analysis.time_to_revenue   || '—' },
    { label: 'Growth Rate',   value: analysis.market_growth_rate|| '—' },
  ];

  return (
    <div style={{ borderBottom: '1px solid var(--divider)' }}>
      <div style={{ display: 'flex', overflowX: 'auto' }}>
        {metrics.map((m, i) => (
          <div
            key={i}
            style={{
              flex: '1 1 0',
              minWidth: 110,
              padding: '18px 24px',
              borderRight: i < metrics.length - 1 ? '1px solid var(--divider)' : 'none',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
                marginBottom: 8,
              }}
            >
              {m.label}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '20px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
              }}
            >
              {m.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCORES ROW
// ─────────────────────────────────────────────────────────────

function ScoresRow({ scores }) {
  if (!scores) return null;

  const items = [
    { key: 'market_size',     label: 'Market Size',     color: 'var(--accent)'      },
    { key: 'differentiation', label: 'Differentiation', color: 'var(--accent-blue)' },
    { key: 'feasibility',     label: 'Feasibility',     color: 'var(--accent)'      },
    { key: 'timing',          label: 'Timing',          color: 'var(--accent-blue)' },
    { key: 'defensibility',   label: 'Defensibility',   color: 'var(--accent)'      },
  ];

  return (
    <div
      style={{
        padding: '20px 48px',
        borderBottom: '1px solid var(--divider)',
        display: 'flex',
        gap: 32,
        flexWrap: 'wrap',
      }}
    >
      {items.map((item) => {
        const score = scores[item.key] || 0;
        return (
          <div key={item.key} style={{ flex: '1 1 140px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 7,
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                }}
              >
                {item.label}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                }}
              >
                {score}
              </span>
            </div>
            <div style={{ height: 3, backgroundColor: 'var(--divider)', width: '100%' }}>
              <div
                style={{
                  height: 3,
                  backgroundColor: item.color,
                  width: `${(score / 10) * 100}%`,
                  transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION: MARKET OPPORTUNITY
// ─────────────────────────────────────────────────────────────

function MarketSection({ analysis }) {
  const blocks = [
    { label: 'Total Addressable Market',    value: analysis.tam_estimate },
    { label: 'Serviceable Addressable',     value: analysis.sam_estimate },
    { label: 'Serviceable Obtainable',      value: analysis.som_estimate },
  ];

  return (
    <div>
      <div
        style={{
          display: 'flex',
          marginBottom: 28,
          paddingBottom: 28,
          borderBottom: '1px solid var(--divider)',
        }}
      >
        {blocks.map((b, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              paddingRight: i < 2 ? 28 : 0,
              paddingLeft: i > 0 ? 28 : 0,
              borderRight: i < 2 ? '1px solid var(--divider)' : 'none',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '26px',
                fontWeight: 700,
                marginBottom: 6,
              }}
            >
              {b.value || '—'}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
              }}
            >
              {b.label}
            </div>
          </div>
        ))}
      </div>
      <MarkdownContent text={analysis.sections?.market} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION: COMPETITIVE LANDSCAPE
// ─────────────────────────────────────────────────────────────

function CompetitorSection({ analysis }) {
  const competitors = analysis.competitor_map || [];

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Competitor', 'Positioning', 'Threat Level'].map((h) => (
                <th
                  key={h}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                    textAlign: 'left',
                    padding: '8px 16px 8px 0',
                    borderBottom: '1px solid var(--divider)',
                    fontWeight: 400,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {competitors.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  style={{ padding: '12px 0', color: 'var(--text-secondary)', fontSize: '14px' }}
                >
                  No competitor data available.
                </td>
              </tr>
            ) : (
              competitors.map((comp, i) => (
                <tr key={i}>
                  <td
                    style={{
                      padding: '13px 16px 13px 0',
                      borderBottom: '1px solid var(--divider)',
                      fontSize: '14px',
                      fontWeight: 600,
                      verticalAlign: 'top',
                    }}
                  >
                    {comp.name}
                  </td>
                  <td
                    style={{
                      padding: '13px 16px 13px 0',
                      borderBottom: '1px solid var(--divider)',
                      fontSize: '14px',
                      color: 'var(--text-secondary)',
                      verticalAlign: 'top',
                    }}
                  >
                    {comp.positioning}
                  </td>
                  <td
                    style={{
                      padding: '13px 0 13px 0',
                      borderBottom: '1px solid var(--divider)',
                      fontSize: '14px',
                      fontWeight: 700,
                      color: getThreatColor(comp.threat_level),
                      verticalAlign: 'top',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {comp.threat_level}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <MarkdownContent text={analysis.sections?.competitors} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION: DISRUPTION ANALYSIS
// ─────────────────────────────────────────────────────────────

function DisruptionSection({ analysis }) {
  return (
    <div>
      <div
        style={{
          marginBottom: 24,
          paddingBottom: 24,
          borderBottom: '1px solid var(--divider)',
          fontSize: '15px',
          lineHeight: 1.6,
        }}
      >
        <span style={{ color: 'var(--text-secondary)' }}>Classification — </span>
        <em
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '19px',
            fontStyle: 'italic',
          }}
        >
          {analysis.disruption_type || 'Not determined'}
        </em>
      </div>
      <MarkdownContent text={analysis.sections?.disruption} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION: IP & DEFENSIBILITY
// ─────────────────────────────────────────────────────────────

function IPSection({ analysis }) {
  const s = analysis.scores || {};

  const dimensions = [
    {
      label:       'Patent Potential',
      rating:      deriveRating(s.defensibility),
      description: 'Patentability of core technology and unique processes',
    },
    {
      label:       'Network Effects',
      rating:      deriveRating(s.differentiation),
      description: 'Value increase as the user base grows over time',
    },
    {
      label:       'Switching Costs',
      rating:      deriveRating(s.feasibility),
      description: 'Cost and friction for customers to move to a competitor',
    },
  ];

  return (
    <div>
      <div
        style={{
          display: 'flex',
          marginBottom: 28,
          paddingBottom: 28,
          borderBottom: '1px solid var(--divider)',
        }}
      >
        {dimensions.map((dim, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              paddingRight: i < 2 ? 28 : 0,
              paddingLeft: i > 0 ? 28 : 0,
              borderRight: i < 2 ? '1px solid var(--divider)' : 'none',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
                marginBottom: 8,
              }}
            >
              {dim.label}
            </div>
            <div
              style={{
                fontSize: '17px',
                fontWeight: 700,
                color: getRatingColor(dim.rating),
                marginBottom: 6,
              }}
            >
              {dim.rating}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {dim.description}
            </div>
          </div>
        ))}
      </div>
      <MarkdownContent text={analysis.sections?.ip} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION: MARKET ENTRY STRATEGY
// ─────────────────────────────────────────────────────────────

function CapitalBar({ breakdown }) {
  if (!breakdown) return null;

  const keys   = ['product_development', 'go_to_market', 'operations', 'runway_reserve'];
  const labels = ['Product Dev', 'GTM', 'Operations', 'Reserve'];
  const colors = ['var(--accent-blue)', 'var(--accent)', '#9b9b94', '#d4d4d0'];
  const values = keys.map((k) => breakdown[k] || 0);
  const total  = values.reduce((a, b) => a + b, 0);

  if (total === 0) return null;

  return (
    <div style={{ marginBottom: 28 }}>
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
          marginBottom: 10,
        }}
      >
        Capital Allocation
      </div>
      <div style={{ display: 'flex', height: 8, marginBottom: 14 }}>
        {values.map((v, i) => (
          <div
            key={i}
            style={{
              width: `${(v / total) * 100}%`,
              backgroundColor: colors[i],
              height: '100%',
            }}
          />
        ))}
      </div>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        {keys.map((k, i) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <div style={{ width: 8, height: 8, backgroundColor: colors[i], flexShrink: 0 }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-secondary)' }}>
              {labels[i]}:{' '}
              <span style={{ color: 'var(--text-primary)' }}>
                ${(breakdown[k] || 0).toLocaleString()}K
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HorizontalTimeline({ phases }) {
  if (!phases || phases.length === 0) return null;

  return (
    <div style={{ marginBottom: 28, overflowX: 'auto' }}>
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
          marginBottom: 28,
        }}
      >
        Launch Roadmap
      </div>

      <div style={{ position: 'relative', minWidth: phases.length * 148 }}>
        {/* Connecting line */}
        <div
          style={{
            position: 'absolute',
            top: 68,
            left: '7%',
            right: '7%',
            height: 1,
            backgroundColor: 'var(--divider)',
            zIndex: 0,
          }}
        />

        <div style={{ display: 'flex' }}>
          {phases.map((phase, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0,
                position: 'relative',
                zIndex: 1,
              }}
            >
              {/* Phase name */}
              <div
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '11px',
                  fontWeight: 600,
                  textAlign: 'center',
                  color: 'var(--text-primary)',
                  marginBottom: 8,
                  maxWidth: 120,
                  lineHeight: 1.3,
                  height: 36,
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                }}
              >
                {phase.phase}
              </div>

              {/* Number circle */}
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  backgroundColor: i === 0 ? 'var(--accent)' : 'var(--bg)',
                  border: `1px solid ${i === 0 ? 'var(--accent)' : '#d4d4d0'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: i === 0 ? '#fff' : 'var(--text-secondary)',
                  marginBottom: 8,
                }}
              >
                {i + 1}
              </div>

              {/* Timeline */}
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  fontWeight: 700,
                  color: 'var(--accent)',
                  textAlign: 'center',
                  marginBottom: 6,
                }}
              >
                {phase.timeline}
              </div>

              {/* Description */}
              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--text-secondary)',
                  textAlign: 'center',
                  lineHeight: 1.4,
                  maxWidth: 120,
                  padding: '0 8px',
                }}
              >
                {phase.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EntrySection({ analysis }) {
  const { ideal_capital, funding_stage, time_to_revenue, market_growth_rate, capital_breakdown, entry_timeline } = analysis;

  return (
    <div>
      {/* Capital + Time to Revenue */}
      <div
        style={{
          display: 'flex',
          marginBottom: 28,
          paddingBottom: 28,
          borderBottom: '1px solid var(--divider)',
        }}
      >
        <div style={{ flex: 1, paddingRight: 28, borderRight: '1px solid var(--divider)' }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--text-secondary)',
              marginBottom: 8,
            }}
          >
            Required Capital
          </div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '26px',
              fontWeight: 700,
              marginBottom: 4,
            }}
          >
            {ideal_capital || '—'}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{funding_stage}</div>
        </div>

        <div style={{ flex: 1, paddingLeft: 28 }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--text-secondary)',
              marginBottom: 8,
            }}
          >
            Time to Revenue
          </div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '26px',
              fontWeight: 700,
              marginBottom: 4,
            }}
          >
            {time_to_revenue || '—'}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {market_growth_rate} market growth
          </div>
        </div>
      </div>

      <CapitalBar breakdown={capital_breakdown} />
      <HorizontalTimeline phases={entry_timeline} />
      <MarkdownContent text={analysis.sections?.entry} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION: RISK ASSESSMENT
// ─────────────────────────────────────────────────────────────

function RiskSection({ analysis }) {
  const risks = analysis.risk_matrix || [];

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Risk Type', 'Severity'].map((h) => (
                <th
                  key={h}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                    textAlign: 'left',
                    padding: '8px 16px 8px 0',
                    borderBottom: '1px solid var(--divider)',
                    fontWeight: 400,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {risks.length === 0 ? (
              <tr>
                <td colSpan={2} style={{ padding: '12px 0', color: 'var(--text-secondary)', fontSize: '14px' }}>
                  No risk data available.
                </td>
              </tr>
            ) : (
              risks.map((risk, i) => (
                <tr key={i}>
                  <td
                    style={{
                      padding: '13px 16px 13px 0',
                      borderBottom: '1px solid var(--divider)',
                      fontSize: '14px',
                    }}
                  >
                    {risk.name}
                  </td>
                  <td
                    style={{
                      padding: '13px 0 13px 0',
                      borderBottom: '1px solid var(--divider)',
                      fontSize: '14px',
                      fontWeight: 700,
                      color: getThreatColor(risk.level),
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {risk.level}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <MarkdownContent text={analysis.sections?.risks} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION: STRATEGIC RECOMMENDATIONS
// ─────────────────────────────────────────────────────────────

function RecommendationsSection({ analysis }) {
  return (
    <div>
      <MarkdownContent text={analysis.sections?.recommendations} dropCap />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// RESULTS PAGE
// ─────────────────────────────────────────────────────────────

function ResultsPage({ analysis, onReset }) {
  const [activeSection, setActiveSection] = useState('market');
  const sectionRefs = useRef({});

  useEffect(() => {
    const observers = [];

    SECTIONS.forEach((section) => {
      const el = sectionRefs.current[section.id];
      if (!el) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(section.id);
            }
          });
        },
        { rootMargin: '-15% 0px -65% 0px', threshold: 0 }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const scrollToSection = (id) => {
    const el = sectionRefs.current[id];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const sectionContent = {
    market:          <MarketSection          analysis={analysis} />,
    competitors:     <CompetitorSection      analysis={analysis} />,
    disruption:      <DisruptionSection      analysis={analysis} />,
    ip:              <IPSection              analysis={analysis} />,
    entry:           <EntrySection           analysis={analysis} />,
    risks:           <RiskSection            analysis={analysis} />,
    recommendations: <RecommendationsSection analysis={analysis} />,
  };

  return (
    <div>
      <VerdictStrip analysis={analysis} />
      <MetricsPanel analysis={analysis} />
      <ScoresRow scores={analysis.scores} />

      {/* Two-column layout */}
      <div
        style={{
          display: 'flex',
          padding: '52px 48px',
          gap: 56,
          maxWidth: 1240,
          margin: '0 auto',
        }}
      >
        {/* Left: sticky TOC */}
        <div
          style={{
            width: 180,
            flexShrink: 0,
            position: 'sticky',
            top: 48,
            alignSelf: 'flex-start',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--text-secondary)',
              marginBottom: 16,
            }}
          >
            Analysis
          </div>

          <nav>
            {SECTIONS.map((section) => {
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    background: 'none',
                    border: 'none',
                    borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                    paddingLeft: 10,
                    paddingTop: 7,
                    paddingBottom: 7,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '13px',
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    lineHeight: 1.4,
                    marginBottom: 2,
                    transition: 'color 0.15s, font-weight 0.15s',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '9px',
                      marginRight: 6,
                      opacity: 0.6,
                    }}
                  >
                    {section.roman}
                  </span>
                  {section.label}
                </button>
              );
            })}
          </nav>

          <div style={{ marginTop: 36, paddingTop: 20, borderTop: '1px solid var(--divider)' }}>
            <button
              onClick={onReset}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                color: 'var(--text-secondary)',
                padding: 0,
                textDecoration: 'underline',
                textUnderlineOffset: 3,
              }}
            >
              ← New Analysis
            </button>
          </div>
        </div>

        {/* Right: content */}
        <div style={{ flex: 1, minWidth: 0, maxWidth: 700 }}>
          {SECTIONS.map((section) => (
            <div
              key={section.id}
              id={section.id}
              ref={(el) => { sectionRefs.current[section.id] = el; }}
              style={{ marginBottom: 88, scrollMarginTop: 60 }}
            >
              {/* Section header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 10,
                  paddingBottom: 12,
                  marginBottom: 24,
                  borderBottom: '2px solid var(--text-primary)',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {section.roman}
                </span>
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '23px',
                    fontWeight: 400,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {section.label}
                </h2>
              </div>

              {sectionContent[section.id]}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          borderTop: '1px solid var(--divider)',
          padding: '16px 48px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            color: '#c4c4be',
            letterSpacing: '0.06em',
          }}
        >
          LaunchLens — Built for CBS Technology Strategy
        </span>
        <button
          onClick={onReset}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            color: 'var(--text-secondary)',
            letterSpacing: '0.06em',
          }}
        >
          ← New Analysis
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────

export default function App() {
  const [step,           setStep]          = useState('input');
  const [idea,           setIdea]          = useState('');
  const [targetCustomer, setTargetCustomer]= useState('');
  const [marketRegion,   setMarketRegion]  = useState('');
  const [analysis,       setAnalysis]      = useState(null);
  const [error,          setError]         = useState(null);
  const [loadingPhase,   setLoadingPhase]  = useState(0);
  const [loadingDots,    setLoadingDots]   = useState('.');
  const [progress,       setProgress]      = useState(0);
  const [showExamples,   setShowExamples]  = useState(false);
  const [history,        setHistory]       = useState([]);
  const [showHistory,    setShowHistory]   = useState(false);

  // Load history
  useEffect(() => {
    try {
      const saved = localStorage.getItem('launchlens_history');
      if (saved) setHistory(JSON.parse(saved));
    } catch (_) {}
  }, []);

  // Loading animations
  useEffect(() => {
    if (step !== 'loading') return;

    const phaseTimer = setInterval(() => {
      setLoadingPhase((p) => (p + 1) % LOADING_PHASES.length);
    }, 3200);

    const dotsTimer = setInterval(() => {
      setLoadingDots((d) => (d.length >= 3 ? '.' : d + '.'));
    }, 480);

    const start = Date.now();
    const progressTimer = setInterval(() => {
      const p = Math.min(0.92, (Date.now() - start) / 30000);
      setProgress(p);
    }, 200);

    return () => {
      clearInterval(phaseTimer);
      clearInterval(dotsTimer);
      clearInterval(progressTimer);
    };
  }, [step]);

  async function handleSubmit() {
    if (!idea.trim()) return;

    setError(null);
    setStep('loading');
    setLoadingPhase(0);
    setLoadingDots('.');
    setProgress(0.04);

    const prompt = `Analyze this startup idea and return ONLY a valid JSON object — no markdown fences, no commentary, no extra text before or after the JSON.

Idea: ${idea}
Target Customer: ${targetCustomer || 'Not specified'}
Geographic Market: ${marketRegion || 'Not specified'}

Return exactly this JSON schema:
{
  "startup_name_suggestion": "string — catchy 1-3 word product name",
  "one_line_verdict": "string — one honest sentence assessment",
  "viability_score": number 1-10,
  "scores": {
    "market_size": number 1-10,
    "differentiation": number 1-10,
    "feasibility": number 1-10,
    "timing": number 1-10,
    "defensibility": number 1-10
  },
  "tam_estimate": "$X.XB",
  "sam_estimate": "$X.XB or $XXM",
  "som_estimate": "$X.XM",
  "market_growth_rate": "XX% CAGR",
  "time_to_revenue": "X-X months",
  "ideal_capital": "$X.XM",
  "capital_breakdown": {
    "product_development": number_in_thousands,
    "go_to_market": number_in_thousands,
    "operations": number_in_thousands,
    "runway_reserve": number_in_thousands
  },
  "funding_stage": "Pre-seed or Seed or Series A",
  "competitor_map": [
    { "name": "string", "positioning": "string", "threat_level": "High or Medium or Low" }
  ],
  "risk_matrix": [
    { "name": "string", "level": "High or Medium or Low" }
  ],
  "entry_timeline": [
    { "phase": "string", "timeline": "string", "description": "string" }
  ],
  "disruption_type": "Sustaining Innovation or Low-End Disruption or New-Market Disruption",
  "sections": {
    "market": "3-4 paragraphs. Use **bold** for key terms and - for bullet points.",
    "competitors": "3-4 paragraphs naming real companies. Use **CompanyName** bold formatting.",
    "disruption": "3-4 paragraphs explicitly applying Clayton Christensen disruption theory.",
    "ip": "3-4 paragraphs on patents, network effects, switching costs, data moats, first-mover vs fast-follower.",
    "entry": "3-4 paragraphs on capital allocation rationale, GTM sequence, pricing model, key partnerships, 18-month milestones.",
    "risks": "3-4 paragraphs covering market risk, technology risk, execution risk, regulatory risk, competitive response, funding risk.",
    "recommendations": "3-4 paragraphs on specific validation experiments, milestones, hiring priorities, north-star metrics, first 90 days."
  }
}

Rules: competitor_map must have 3-5 entries. risk_matrix must have exactly 6 entries. entry_timeline must have 4-6 phases. capital_breakdown values are plain numbers in thousands (e.g. 500 means $500K). Be specific, cite real companies, use real market data. Be intellectually honest.`;

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system:
            'You are an elite startup strategy analyst. Combine McKinsey analytical rigor with Y Combinator practical pattern recognition. Be specific, cite real companies, use real market data. Be intellectually honest — not every idea is viable. Return ONLY valid JSON with no markdown fences or extra text.',
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || `API error ${response.status}`);
      }

      const rawText = data.content?.[0]?.text || '';

      let parsed;
      try {
        const cleaned = rawText
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```\s*$/i, '')
          .trim();
        parsed = JSON.parse(cleaned);
      } catch (parseErr) {
        console.error('Raw API response:', rawText);
        throw new Error('Unable to parse analysis — please try again');
      }

      setProgress(1);

      const entry = {
        ...parsed,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        _idea: idea,
      };

      try {
        const next = [entry, ...history].slice(0, 20);
        localStorage.setItem('launchlens_history', JSON.stringify(next));
        setHistory(next);
      } catch (_) {}

      setAnalysis(parsed);

      setTimeout(() => {
        setStep('results');
        window.scrollTo(0, 0);
      }, 320);
    } catch (err) {
      setError(err.message);
      setStep('input');
      setProgress(0);
    }
  }

  function handleReset() {
    setStep('input');
    setAnalysis(null);
    setError(null);
    setProgress(0);
    window.scrollTo(0, 0);
  }

  function fillExample(example) {
    setIdea(example.idea);
    setTargetCustomer(example.customer);
    setMarketRegion(example.market);
    setShowExamples(false);
    setError(null);
  }

  function handleLoadHistory(item) {
    setAnalysis(item);
    setStep('results');
    setShowHistory(false);
    window.scrollTo(0, 0);
  }

  function handleDeleteHistory(index) {
    try {
      const next = history.filter((_, i) => i !== index);
      localStorage.setItem('launchlens_history', JSON.stringify(next));
      setHistory(next);
    } catch (_) {}
  }

  const canSubmit = idea.trim().length > 0 && step !== 'loading';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)' }}>
      {/* Progress bar */}
      {step === 'loading' && <TopProgressBar progress={progress} />}

      {/* Nav */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '20px 48px',
          borderBottom: step === 'results' ? '1px solid var(--divider)' : 'none',
        }}
      >
        <div
          role={step !== 'input' ? 'button' : undefined}
          tabIndex={step !== 'input' ? 0 : undefined}
          onClick={step !== 'input' ? handleReset : undefined}
          onKeyDown={(e) => { if (e.key === 'Enter' && step !== 'input') handleReset(); }}
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '17px',
            cursor: step !== 'input' ? 'pointer' : 'default',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 3,
            userSelect: 'none',
          }}
        >
          LaunchLens
          <span style={{ color: 'var(--accent)', fontSize: '22px', lineHeight: 0.8 }}>.</span>
        </div>

        <button
          onClick={() => setShowHistory(true)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--text-secondary)',
          }}
        >
          History{history.length > 0 ? ` (${history.length})` : ''}
        </button>
      </header>

      {/* ── INPUT ── */}
      {step === 'input' && (
        <main style={{ maxWidth: 640, margin: '0 auto', padding: '72px 48px 80px', textAlign: 'center' }}>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '46px',
              fontWeight: 400,
              lineHeight: 1.15,
              marginBottom: 16,
              letterSpacing: '-0.02em',
            }}
          >
            Test your startup idea against reality.
          </h1>

          <p
            style={{
              fontSize: '15px',
              color: 'var(--text-secondary)',
              marginBottom: 52,
              lineHeight: 1.6,
            }}
          >
            See your startup idea clearly before you leap.
          </p>

          {error && (
            <div
              style={{
                backgroundColor: '#fff5f4',
                border: '1px solid #fecdca',
                padding: '12px 16px',
                marginBottom: 24,
                textAlign: 'left',
                fontSize: '14px',
                color: 'var(--danger)',
                lineHeight: 1.5,
              }}
            >
              {error}
            </div>
          )}

          {/* Form fields */}
          <div style={{ textAlign: 'left', marginBottom: 32 }}>
            {/* Idea */}
            <div style={{ marginBottom: 32 }}>
              <label
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                  marginBottom: 8,
                }}
              >
                Describe your idea
              </label>
              <textarea
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="What problem does it solve? How does it work?"
                rows={4}
                style={{
                  width: '100%',
                  border: 'none',
                  borderBottom: '1px solid var(--divider)',
                  background: 'none',
                  resize: 'vertical',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '15px',
                  lineHeight: 1.65,
                  color: 'var(--text-primary)',
                  padding: '8px 0',
                  outline: 'none',
                }}
                onFocus={(e) => { e.target.style.borderBottomColor = 'var(--text-primary)'; }}
                onBlur={(e)  => { e.target.style.borderBottomColor = 'var(--divider)'; }}
              />
            </div>

            {/* Target customer */}
            <div style={{ marginBottom: 32 }}>
              <label
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                  marginBottom: 8,
                }}
              >
                Target customer
              </label>
              <input
                type="text"
                value={targetCustomer}
                onChange={(e) => setTargetCustomer(e.target.value)}
                placeholder="Who is your primary user or buyer?"
                style={{
                  width: '100%',
                  border: 'none',
                  borderBottom: '1px solid var(--divider)',
                  background: 'none',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '15px',
                  color: 'var(--text-primary)',
                  padding: '8px 0',
                  outline: 'none',
                }}
                onFocus={(e) => { e.target.style.borderBottomColor = 'var(--text-primary)'; }}
                onBlur={(e)  => { e.target.style.borderBottomColor = 'var(--divider)'; }}
              />
            </div>

            {/* Market */}
            <div style={{ marginBottom: 44 }}>
              <label
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                  marginBottom: 8,
                }}
              >
                Geographic market
              </label>
              <input
                type="text"
                value={marketRegion}
                onChange={(e) => setMarketRegion(e.target.value)}
                placeholder="e.g. United States, Europe, Global"
                style={{
                  width: '100%',
                  border: 'none',
                  borderBottom: '1px solid var(--divider)',
                  background: 'none',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '15px',
                  color: 'var(--text-primary)',
                  padding: '8px 0',
                  outline: 'none',
                }}
                onFocus={(e) => { e.target.style.borderBottomColor = 'var(--text-primary)'; }}
                onBlur={(e)  => { e.target.style.borderBottomColor = 'var(--divider)'; }}
                onKeyDown={(e) => { if (e.key === 'Enter' && canSubmit) handleSubmit(); }}
              />
            </div>
          </div>

          {/* CTA */}
          <div style={{ textAlign: 'center' }}>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              style={{
                backgroundColor: canSubmit ? 'var(--accent)' : '#d4d4d0',
                color: '#fff',
                border: 'none',
                borderRadius: 2,
                padding: '14px 36px',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                cursor: canSubmit ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.15s',
              }}
              onMouseEnter={(e) => { if (canSubmit) e.currentTarget.style.backgroundColor = '#c73a08'; }}
              onMouseLeave={(e) => { if (canSubmit) e.currentTarget.style.backgroundColor = 'var(--accent)'; }}
            >
              Analyze →
            </button>

            <div style={{ marginTop: 20 }}>
              <button
                onClick={() => setShowExamples((v) => !v)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  textDecoration: 'underline',
                  textUnderlineOffset: 3,
                  padding: 0,
                }}
              >
                Try an example
              </button>
            </div>

            {showExamples && (
              <div style={{ marginTop: 16, textAlign: 'left' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                    marginBottom: 10,
                  }}
                >
                  Example Ideas
                </div>
                {[
                  'AI wardrobe stylist for millennials',
                  'On-demand handyman subscription for homeowners',
                  'AI compliance automation for fintech startups',
                ].map((label, i) => (
                  <button
                    key={i}
                    onClick={() => fillExample(EXAMPLES[i])}
                    style={{
                      display: 'block',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '14px',
                      color: 'var(--accent-blue)',
                      textDecoration: 'underline',
                      textUnderlineOffset: 3,
                      padding: '6px 0',
                      textAlign: 'left',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{ marginTop: 88, paddingTop: 20, borderTop: '1px solid var(--divider)' }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: '#c4c4be',
                letterSpacing: '0.06em',
              }}
            >
              LaunchLens — Built for CBS Technology Strategy
            </span>
          </div>
        </main>
      )}

      {/* ── LOADING ── */}
      {step === 'loading' && (
        <main
          style={{
            maxWidth: 480,
            margin: '0 auto',
            padding: '140px 48px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '34px',
              marginBottom: 24,
              letterSpacing: '-0.01em',
              color: 'var(--text-primary)',
            }}
          >
            Analyzing{loadingDots}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.1em',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            {LOADING_PHASES[loadingPhase]}
          </div>
        </main>
      )}

      {/* ── RESULTS ── */}
      {step === 'results' && analysis && (
        <ResultsPage analysis={analysis} onReset={handleReset} />
      )}

      {/* ── HISTORY PANEL ── */}
      {showHistory && (
        <HistoryPanel
          history={history}
          onLoad={handleLoadHistory}
          onClose={() => setShowHistory(false)}
          onDelete={handleDeleteHistory}
        />
      )}
    </div>
  );
}
