import type { Project } from "@/lib/projects-seed";

type Art = { Spine: () => React.ReactNode; Cover: () => React.ReactNode };

const pad = "calc(var(--H) * 0.07)";

const coverBase: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
};

const spineBase: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "space-between",
  paddingTop: "calc(var(--H) * 0.04)",
  paddingBottom: "calc(var(--H) * 0.04)",
};

const vTitle: React.CSSProperties = {
  writingMode: "vertical-rl",
  textOrientation: "mixed",
  whiteSpace: "nowrap",
  overflow: "hidden",
  maxHeight: "calc(var(--H) * 0.62)",
};

function Draft() {
  return (
    <span
      style={{
        position: "absolute",
        right: "calc(var(--H) * 0.035)",
        bottom: "calc(var(--H) * 0.035)",
        border: "1.5px solid rgba(255,80,80,.85)",
        color: "rgba(255,90,90,.95)",
        fontFamily: "var(--font-space-mono)",
        fontSize: "calc(var(--H) * 0.028)",
        letterSpacing: ".16em",
        padding: "calc(var(--H) * 0.008) calc(var(--H) * 0.016)",
        transform: "rotate(-8deg)",
        borderRadius: 2,
        opacity: 0.9,
      }}
    >
      DRAFT
    </span>
  );
}

/* 1. ProChess Academy */
function ProChess() {
  const navy = "#0E1B3D";
  const ivory = "#F3EAD3";
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: navy, color: ivory }}>
        <span
          style={{
            fontFamily: "var(--font-plex-mono)",
            fontSize: "calc(var(--H) * 0.026)",
            letterSpacing: ".2em",
          }}
        >
          PCA
        </span>
        <div
          style={{
            ...vTitle,
            fontFamily: "var(--font-playfair)",
            fontSize: "calc(var(--H) * 0.05)",
            letterSpacing: ".02em",
          }}
        >
          ProChess Academy
        </div>
        <div
          style={{
            width: "calc(var(--H) * 0.1)",
            height: "calc(var(--H) * 0.1)",
            backgroundImage: `repeating-conic-gradient(${ivory} 0% 25%, ${navy} 0% 50%)`,
            backgroundSize: "calc(var(--H) * 0.05) calc(var(--H) * 0.05)",
          }}
        />
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: navy, color: ivory, padding: pad }}>
        <div
          style={{
            position: "absolute",
            inset: "auto 0 0 0",
            height: "46%",
            backgroundImage: `repeating-conic-gradient(${ivory} 0% 25%, ${navy} 0% 50%)`,
            backgroundSize: "calc(var(--H) * 0.14) calc(var(--H) * 0.14)",
            transform: "perspective(calc(var(--H) * 0.6)) rotateX(62deg)",
            transformOrigin: "bottom",
            opacity: 0.28,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, ${navy} 0%, rgba(14,27,61,.72) 55%, rgba(14,27,61,.35) 100%)`,
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <span
            style={{
              fontFamily: "var(--font-plex-mono)",
              fontSize: "calc(var(--H) * 0.022)",
              letterSpacing: ".28em",
              opacity: 0.8,
            }}
          >
            EST. LAGOS
          </span>
          <h3
            style={{
              margin: "calc(var(--H) * 0.02) 0 0",
              fontFamily: "var(--font-playfair)",
              fontWeight: 700,
              fontSize: "calc(var(--H) * 0.115)",
              lineHeight: 0.95,
              letterSpacing: "-.02em",
            }}
          >
            Pro
            <br />
            Chess
            <br />
            Academy
          </h3>
          <svg
            viewBox="0 0 60 70"
            style={{ width: "calc(var(--H) * 0.15)", marginTop: "auto", marginBottom: "calc(var(--H) * 0.02)" }}
            aria-hidden="true"
          >
            <path
              d="M26 6h8l-1 8 10 10c3 3 4 7 3 11l-2 8 6 6 2 9H8l2-9 6-6-2-8c-1-4 0-8 3-11l10-10z"
              fill={ivory}
            />
            <circle cx="26" cy="14" r="1.6" fill={navy} />
            <circle cx="34" cy="14" r="1.6" fill={navy} />
          </svg>
          <span
            style={{
              fontFamily: "var(--font-plex-mono)",
              fontSize: "calc(var(--H) * 0.022)",
              letterSpacing: ".2em",
            }}
          >
            ACADEMY WEBSITE
          </span>
        </div>
      </div>
    ),
  };
}

/* 2. Phamus Vogue */
function Phamus() {
  const cream = "#F6F1E7";
  const black = "#111111";
  const red = "#C8102E";
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: cream, color: black }}>
        <span style={{ width: "calc(var(--H) * 0.55)", height: 1, background: red }} />
        <div
          style={{
            ...vTitle,
            fontFamily: "var(--font-playfair)",
            fontStyle: "italic",
            fontWeight: 900,
            fontSize: "calc(var(--H) * 0.05)",
          }}
        >
          Phamus Vogue
        </div>
        <span
          style={{
            fontFamily: "var(--font-space-mono)",
            fontSize: "calc(var(--H) * 0.022)",
            letterSpacing: ".12em",
          }}
        >
          ISSUE 01
        </span>
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: cream, color: black, padding: pad }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <span
            style={{
              fontFamily: "var(--font-space-mono)",
              fontSize: "calc(var(--H) * 0.019)",
              letterSpacing: ".18em",
              textTransform: "uppercase",
            }}
          >
            Lagos / Fashion
            <br />
            Vol. 01
          </span>
          <svg viewBox="0 0 40 40" style={{ width: "calc(var(--H) * 0.09)" }} aria-hidden="true">
            <path d="M6 16h28l-4-8H10z" fill="none" stroke={black} strokeWidth="1.4" />
            <path d="M20 8v8" stroke={black} strokeWidth="1.4" />
            <circle cx="20" cy="6" r="1.6" fill={black} />
          </svg>
        </div>
        <h3
          style={{
            margin: "calc(var(--H) * 0.06) 0 0",
            fontFamily: "var(--font-playfair)",
            fontStyle: "italic",
            fontWeight: 900,
            fontSize: "calc(var(--H) * 0.125)",
            lineHeight: 0.84,
            letterSpacing: "-.04em",
          }}
        >
          Phamus
          <br />
          Vogue
        </h3>
        <div
          style={{
            marginTop: "auto",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "calc(var(--H) * 0.02)",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-space-mono)",
              fontSize: "calc(var(--H) * 0.018)",
              letterSpacing: ".1em",
              lineHeight: 1.5,
            }}
          >
            CLOTHING STORE
            <br />
            OWNER GUIDE INSIDE
          </span>
          <div style={{ display: "flex", gap: 1.5, alignItems: "flex-end" }} aria-hidden="true">
            {[3, 1, 2, 1, 3, 1, 2, 3, 1, 2, 1, 2].map((w, i) => (
              <span key={i} style={{ display: "block", width: w, height: "calc(var(--H) * 0.075)", background: red }} />
            ))}
          </div>
        </div>
      </div>
    ),
  };
}

/* 3. Love Cottage */
function LoveCottage() {
  const blush = "#F4C9C3";
  const ink = "#5A2A28";
  return {
    Spine: () => (
      <div
        style={{
          ...spineBase,
          color: ink,
          backgroundImage: `repeating-linear-gradient(0deg, ${blush} 0 8px, #EBB4AC 8px 12px), repeating-linear-gradient(90deg, ${blush} 0 8px, #EBB4AC 8px 12px)`,
          backgroundBlendMode: "multiply",
        }}
      >
        <div
          style={{
            ...vTitle,
            fontFamily: "var(--font-caveat-brush)",
            fontSize: "calc(var(--H) * 0.07)",
          }}
        >
          Love Cottage
        </div>
        <span style={{ fontFamily: "var(--font-caveat-brush)", fontSize: "calc(var(--H) * 0.04)" }}>est. 2021</span>
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: blush, color: ink, padding: pad }}>
        <span
          style={{
            fontFamily: "var(--font-caveat-brush)",
            fontSize: "calc(var(--H) * 0.03)",
            letterSpacing: ".04em",
          }}
        >
          a little business, loved online
        </span>
        <h3
          style={{
            margin: "calc(var(--H) * 0.01) 0 calc(var(--H) * 0.03)",
            fontFamily: "var(--font-caveat-brush)",
            fontWeight: 400,
            fontSize: "calc(var(--H) * 0.19)",
            lineHeight: 0.92,
          }}
        >
          Love
          <br />
          Cottage
        </h3>
        <svg viewBox="0 0 120 90" style={{ width: "calc(var(--H) * 0.34)" }} aria-hidden="true">
          <path d="M10 46 60 12l50 34" fill="none" stroke={ink} strokeWidth="2" />
          <path d="M22 44v40h76V44" fill="none" stroke={ink} strokeWidth="2" />
          <path d="M52 84V60h16v24" fill="none" stroke={ink} strokeWidth="2" />
          <path
            d="M60 44c-5-6-12-2-10 4 2 6 10 10 10 10s8-4 10-10c2-6-5-10-10-4z"
            fill="none"
            stroke={ink}
            strokeWidth="1.8"
          />
          <path d="M76 54h14v12H76z" fill="none" stroke={ink} strokeWidth="1.6" />
        </svg>
        <span
          style={{
            marginTop: "auto",
            fontFamily: "var(--font-inter-tight)",
            fontSize: "calc(var(--H) * 0.024)",
            letterSpacing: ".16em",
            textTransform: "uppercase",
          }}
        >
          Store and owner panel
        </span>
      </div>
    ),
  };
}

/* 4. Udalla Global Concepts */
function Udalla() {
  const teal = "#0F4C5C";
  const cream = "#F1EDE2";
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: teal, color: cream }}>
        <span style={{ fontFamily: "var(--font-plex-mono)", fontSize: "calc(var(--H) * 0.02)", letterSpacing: ".2em" }}>
          REF
        </span>
        <div
          style={{
            ...vTitle,
            fontFamily: "var(--font-plex-mono)",
            fontSize: "calc(var(--H) * 0.036)",
            letterSpacing: ".06em",
          }}
        >
          UDALLA GLOBAL
        </div>
        <span style={{ fontFamily: "var(--font-plex-mono)", fontSize: "calc(var(--H) * 0.02)" }}>004</span>
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: teal, color: cream, padding: pad }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(241,237,226,.09) 0 1px, transparent 1px 22px), repeating-linear-gradient(90deg, rgba(241,237,226,.09) 0 1px, transparent 1px 22px)",
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <span
            style={{
              fontFamily: "var(--font-plex-mono)",
              fontSize: "calc(var(--H) * 0.02)",
              letterSpacing: ".2em",
            }}
          >
            INCORA / REGISTRY
          </span>
          <svg viewBox="0 0 80 80" style={{ width: "calc(var(--H) * 0.2)", marginTop: "calc(var(--H) * 0.04)" }} aria-hidden="true">
            <circle cx="40" cy="40" r="30" fill="none" stroke={cream} strokeWidth="1.2" />
            <ellipse cx="40" cy="40" rx="13" ry="30" fill="none" stroke={cream} strokeWidth="1.1" />
            <path d="M10 40h60M14 28h52M14 52h52" stroke={cream} strokeWidth="1.1" fill="none" />
          </svg>
          <h3
            style={{
              margin: "calc(var(--H) * 0.04) 0 0",
              fontFamily: "var(--font-plex-mono)",
              fontWeight: 600,
              fontSize: "calc(var(--H) * 0.072)",
              lineHeight: 1.08,
              letterSpacing: "-.01em",
            }}
          >
            Udalla
            <br />
            Global
            <br />
            Concepts
          </h3>
          <div
            style={{
              marginTop: "auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontFamily: "var(--font-plex-mono)", fontSize: "calc(var(--H) * 0.018)", letterSpacing: ".1em" }}>
              BUSINESS REGISTRATION
            </span>
            <div
              style={{
                borderRadius: "50%",
                border: `1.5px solid ${cream}`,
                width: "calc(var(--H) * 0.14)",
                height: "calc(var(--H) * 0.14)",
                display: "grid",
                placeItems: "center",
                fontFamily: "var(--font-plex-mono)",
                fontSize: "calc(var(--H) * 0.018)",
                letterSpacing: ".06em",
                textAlign: "center",
                lineHeight: 1.05,
                padding: "calc(var(--H) * 0.016)",
                transform: "rotate(-12deg)",
                opacity: 0.85,
              }}
            >
              REGIS
              <br />
              TERED
            </div>
          </div>
        </div>
      </div>
    ),
  };
}

/* 5. Uyi Anam Nkwa */
function Uyi() {
  const purple = "#4B1F6F";
  const orange = "#FF8A3D";
  const cream = "#FFF4E6";
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: purple, color: cream, justifyContent: "center", gap: "calc(var(--H) * 0.018)" }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <span
            key={i}
            style={{
              display: "block",
              width: "calc(var(--H) * 0.035)",
              height: "calc(var(--H) * 0.035)",
              borderRadius: "50%",
              background: i % 2 ? orange : cream,
            }}
          />
        ))}
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: purple, color: cream, padding: pad }}>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }} aria-hidden="true">
          {[
            [8, 18, 12],
            [30, 62, 8],
            [72, 12, 9],
            [58, 46, 14],
            [16, 82, 10],
            [86, 70, 7],
          ].map(([x, y, r], i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                left: `${x}%`,
                top: `${y}%`,
                width: `calc(var(--H) * ${r / 100})`,
                height: `calc(var(--H) * ${r / 100})`,
                borderRadius: "50%",
                background: i % 2 ? orange : "rgba(255,244,230,.22)",
                boxShadow: `inset -2px -3px 6px rgba(0,0,0,.25)`,
              }}
            />
          ))}
        </div>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <span style={{ fontFamily: "var(--font-fredoka)", fontSize: "calc(var(--H) * 0.021)", letterSpacing: ".22em" }}>
            HAND STRUNG
          </span>
          <h3
            style={{
              margin: "auto 0 0",
              fontFamily: "var(--font-fredoka)",
              fontWeight: 600,
              fontSize: "calc(var(--H) * 0.105)",
              lineHeight: 0.96,
            }}
          >
            Uyi Anam
            <br />
            Nkwa
          </h3>
          <span
            style={{
              fontFamily: "var(--font-fredoka)",
              fontSize: "calc(var(--H) * 0.021)",
              letterSpacing: ".14em",
              color: orange,
              marginTop: "calc(var(--H) * 0.02)",
            }}
          >
            BEADS / BODY / BRAND
          </span>
        </div>
      </div>
    ),
  };
}

/* 6. Pronexus */
function Pronexus() {
  const blue = "#1B3A8A";
  const white = "#EAF1FF";
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: blue, color: white }}>
        <div
          style={{
            ...vTitle,
            fontFamily: "var(--font-space-grotesk)",
            fontWeight: 700,
            fontSize: "calc(var(--H) * 0.044)",
            letterSpacing: ".1em",
          }}
        >
          PRONEXUS
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 3, paddingBottom: "calc(var(--H) * 0.02)" }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              style={{
                display: "block",
                width: i % 4 === 0 ? "calc(var(--H) * 0.055)" : "calc(var(--H) * 0.032)",
                height: 1,
                background: white,
                opacity: 0.7,
              }}
            />
          ))}
        </div>
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: blue, color: white, padding: pad }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(234,241,255,.13) 0 1px, transparent 1px 18px), repeating-linear-gradient(90deg, rgba(234,241,255,.13) 0 1px, transparent 1px 18px)",
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontFamily: "var(--font-space-grotesk)", fontSize: "calc(var(--H) * 0.019)", letterSpacing: ".2em" }}>
              SHEET 06
            </span>
            <span style={{ fontFamily: "var(--font-space-grotesk)", fontSize: "calc(var(--H) * 0.019)", letterSpacing: ".2em" }}>
              1:100
            </span>
          </div>
          <svg viewBox="0 0 120 80" style={{ width: "100%", marginTop: "calc(var(--H) * 0.05)" }} aria-hidden="true">
            <path d="M4 66h112" stroke={white} strokeWidth="0.8" opacity="0.6" />
            <path d="M12 66V28h26v38M38 42h30v24M68 66V20h40v46" fill="none" stroke={white} strokeWidth="1.1" />
            <path d="M12 28 25 14l13 14" fill="none" stroke={white} strokeWidth="1.1" />
            <path d="M82 66V34M96 66V34M82 34h14" fill="none" stroke={white} strokeWidth="0.9" opacity="0.8" />
            <path d="M4 72h112M4 68v8M116 68v8" stroke={white} strokeWidth="0.7" opacity="0.65" />
          </svg>
          <h3
            style={{
              margin: "auto 0 0",
              fontFamily: "var(--font-space-grotesk)",
              fontWeight: 700,
              fontSize: "calc(var(--H) * 0.085)",
              letterSpacing: "-.02em",
              lineHeight: 1,
            }}
          >
            Pronexus
          </h3>
          <span
            style={{
              fontFamily: "var(--font-space-grotesk)",
              fontSize: "calc(var(--H) * 0.019)",
              letterSpacing: ".18em",
              marginTop: "calc(var(--H) * 0.014)",
              opacity: 0.8,
            }}
          >
            CONSTRUCTION / LAGOS
          </span>
        </div>
      </div>
    ),
  };
}

/* 7. Propoint Transport */
function Propoint() {
  const black = "#0C0C0E";
  const silver = "#C9CBD0";
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: black, color: silver }}>
        <div
          style={{
            ...vTitle,
            fontFamily: "var(--font-cormorant)",
            fontWeight: 300,
            fontSize: "calc(var(--H) * 0.04)",
            letterSpacing: ".34em",
          }}
        >
          PROPOINT
        </div>
        <span style={{ width: 1, height: "calc(var(--H) * 0.16)", background: silver, opacity: 0.6 }} />
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: black, color: silver, padding: pad }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(60% 50% at 50% 80%, rgba(201,203,208,.16), transparent 70%)",
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <span
            style={{
              fontFamily: "var(--font-cormorant)",
              fontSize: "calc(var(--H) * 0.021)",
              letterSpacing: ".3em",
              textTransform: "uppercase",
            }}
          >
            Executive transport
          </span>
          <h3
            style={{
              margin: "auto 0 calc(var(--H) * 0.03)",
              fontFamily: "var(--font-cormorant)",
              fontWeight: 300,
              fontSize: "calc(var(--H) * 0.105)",
              lineHeight: 1,
              letterSpacing: ".02em",
            }}
          >
            Propoint
            <br />
            Transport
          </h3>
          <svg viewBox="0 0 100 70" style={{ width: "100%" }} aria-hidden="true">
            <path d="M50 68 46 56M50 68 54 56M46 56 30 12M54 56 70 12M30 12h40" fill="none" stroke={silver} strokeWidth="1" opacity="0.7" />
            <path d="M30 12 22 8M30 12l-2 10M70 12l8-4M70 12l2 10" stroke={silver} strokeWidth="0.7" opacity="0.45" />
          </svg>
          <span
            style={{
              marginTop: "auto",
              fontFamily: "var(--font-cormorant)",
              fontSize: "calc(var(--H) * 0.021)",
              letterSpacing: ".24em",
              textTransform: "uppercase",
              opacity: 0.8,
            }}
          >
            Lagos / Nigeria
          </span>
        </div>
      </div>
    ),
  };
}

/* 8. ChessStream Africa */
function ChessStream() {
  const orange = "#FF6A13";
  const black = "#0B0B0B";
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: orange, color: black }}>
        <div
          style={{
            ...vTitle,
            fontFamily: "var(--font-anton)",
            fontSize: "calc(var(--H) * 0.05)",
            letterSpacing: ".02em",
          }}
        >
          CHESSSTREAM
        </div>
        <span style={{ width: "calc(var(--H) * 0.05)", height: "calc(var(--H) * 0.05)", borderRadius: "50%", background: black }} />
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: orange, color: black, padding: pad }}>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "calc(var(--H) * 0.012)",
                background: black,
                color: "#fff",
                fontFamily: "var(--font-space-mono)",
                fontSize: "calc(var(--H) * 0.021)",
                letterSpacing: ".16em",
                padding: "calc(var(--H) * 0.012) calc(var(--H) * 0.02)",
              }}
            >
              <i style={{ width: "calc(var(--H) * 0.016)", height: "calc(var(--H) * 0.016)", borderRadius: "50%", background: "#FF2D2D", display: "block" }} />
              LIVE
            </span>
            <span style={{ fontFamily: "var(--font-space-mono)", fontSize: "calc(var(--H) * 0.021)" }}>AFRICA</span>
          </div>
          <h3
            style={{
              margin: "calc(var(--H) * 0.06) 0 0",
              fontFamily: "var(--font-anton)",
              fontWeight: 400,
              fontSize: "calc(var(--H) * 0.155)",
              lineHeight: 0.88,
              textTransform: "uppercase",
            }}
          >
            Chess
            <br />
            Stream
          </h3>
          <div
            style={{
              marginTop: "auto",
              fontFamily: "var(--font-space-mono)",
              fontWeight: 700,
              fontSize: "calc(var(--H) * 0.075)",
              letterSpacing: ".06em",
              borderTop: `2px solid ${black}`,
              borderBottom: `2px solid ${black}`,
              padding: "calc(var(--H) * 0.016) 0",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>2:14</span>
            <span>0:37</span>
          </div>
          <span
            style={{
              fontFamily: "var(--font-space-mono)",
              fontSize: "calc(var(--H) * 0.019)",
              letterSpacing: ".14em",
              marginTop: "calc(var(--H) * 0.016)",
            }}
          >
            TOURNAMENTS / LICHESS API
          </span>
        </div>
      </div>
    ),
  };
}

/* 9. Openings and Endgames Trainer */
function Trainer() {
  const green = "#1F4D3A";
  const plate = "#E8DFC8";
  const gold = "#C9A45C";
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: green, color: plate }}>
        <span style={{ fontFamily: "var(--font-space-mono)", fontSize: "calc(var(--H) * 0.019)", letterSpacing: ".2em" }}>
          VOL. 09
        </span>
        <div
          style={{
            ...vTitle,
            fontFamily: "var(--font-cormorant)",
            fontWeight: 600,
            fontSize: "calc(var(--H) * 0.04)",
            letterSpacing: ".06em",
          }}
        >
          Trainer
        </div>
        <span style={{ width: "calc(var(--H) * 0.02)", height: "calc(var(--H) * 0.02)", background: gold, borderRadius: 1 }} />
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: green, color: plate, padding: pad }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "repeating-linear-gradient(45deg, rgba(255,255,255,.025) 0 2px, transparent 2px 5px)",
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <span style={{ fontFamily: "var(--font-space-mono)", fontSize: "calc(var(--H) * 0.019)", letterSpacing: ".2em" }}>
            TRAINING APP
          </span>
          <div
            style={{
              margin: "auto 0",
              border: `1px solid ${gold}`,
              padding: "calc(var(--H) * 0.03)",
              background: "rgba(0,0,0,.16)",
            }}
          >
            <h3
              style={{
                margin: 0,
                fontFamily: "var(--font-cormorant)",
                fontWeight: 600,
                fontSize: "calc(var(--H) * 0.075)",
                lineHeight: 1,
              }}
            >
              Openings
              <br />
              and Endgames
              <br />
              Trainer
            </h3>
            <div
              style={{
                marginTop: "calc(var(--H) * 0.024)",
                fontFamily: "var(--font-space-mono)",
                fontSize: "calc(var(--H) * 0.018)",
                lineHeight: 1.7,
                opacity: 0.85,
                letterSpacing: ".03em",
              }}
            >
              1. e4 e5 2. Nf3 Nc6
              <br />
              3. Bb5 a6 4. Ba4 Nf6
            </div>
          </div>
          <span
            style={{
              fontFamily: "var(--font-space-mono)",
              fontSize: "calc(var(--H) * 0.018)",
              letterSpacing: ".14em",
            }}
          >
            PAID ACCESS / OPAY
          </span>
        </div>
      </div>
    ),
  };
}

/* 10. MorningMail */
function MorningMail() {
  const ink = "#2A1E16";
  return {
    Spine: () => (
      <div
        style={{
          ...spineBase,
          color: ink,
          background: "linear-gradient(180deg, #FFD6B0 0%, #FFE9A8 100%)",
        }}
      >
        <svg viewBox="0 0 30 30" style={{ width: "calc(var(--H) * 0.06)" }} aria-hidden="true">
          <circle cx="15" cy="15" r="8" fill={ink} />
        </svg>
        <div
          style={{
            ...vTitle,
            fontFamily: "var(--font-dm-serif)",
            fontSize: "calc(var(--H) * 0.04)",
          }}
        >
          MorningMail
        </div>
        <div style={{ height: "calc(var(--H) * 0.07)" }} />
      </div>
    ),
    Cover: () => (
      <div
        style={{
          ...coverBase,
          color: ink,
          padding: pad,
          background: "linear-gradient(180deg, #FFC59B 0%, #FFD9A0 46%, #FFEB9E 100%)",
        }}
      >
        <svg viewBox="0 0 120 120" style={{ position: "absolute", left: "50%", top: "42%", width: "calc(var(--H) * 0.42)", translate: "-50% -50%" }} aria-hidden="true">
          <path d="M0 120a60 60 0 0 1 120 0z" fill="#FFF3C4" opacity="0.9" />
          {Array.from({ length: 9 }).map((_, i) => (
            <line
              key={i}
              x1="60"
              y1="60"
              x2={60 + 58 * Math.cos((Math.PI * (i + 1)) / 10)}
              y2={60 - 58 * Math.sin((Math.PI * (i + 1)) / 10)}
              stroke="rgba(42,30,22,.22)"
              strokeWidth="1.4"
            />
          ))}
        </svg>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <span style={{ fontFamily: "var(--font-space-mono)", fontSize: "calc(var(--H) * 0.018)", letterSpacing: ".18em" }}>
            DAILY / 07:00
          </span>
          <svg viewBox="0 0 90 60" style={{ width: "calc(var(--H) * 0.2)", marginTop: "auto", marginBottom: "calc(var(--H) * 0.03)" }} aria-hidden="true">
            <rect x="2" y="4" width="86" height="52" rx="3" fill="none" stroke={ink} strokeWidth="1.6" />
            <path d="M2 6l43 30L88 6" fill="none" stroke={ink} strokeWidth="1.6" />
          </svg>
          <h3
            style={{
              margin: 0,
              fontFamily: "var(--font-dm-serif)",
              fontSize: "calc(var(--H) * 0.088)",
              lineHeight: 0.98,
            }}
          >
            Morning
            <br />
            Mail
          </h3>
          <span
            style={{
              fontFamily: "var(--font-space-mono)",
              fontSize: "calc(var(--H) * 0.017)",
              letterSpacing: ".1em",
              marginTop: "calc(var(--H) * 0.016)",
              opacity: 0.8,
            }}
          >
            PYTHON / FASTAPI / AI DRAFTS
          </span>
        </div>
      </div>
    ),
  };
}

/* 11. Photographer Portfolio */
function Photographer() {
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: "#0A0A0A", color: "#EDEDED", padding: 0 }}>
        <div style={{ width: "100%", height: "100%", backgroundImage: "repeating-linear-gradient(0deg, transparent 0 14px, #EDEDED 14px 22px)", opacity: 0.5 }} />
        <span
          style={{
            position: "absolute",
            ...vTitle,
            fontFamily: "var(--font-archivo)",
            fontSize: "calc(var(--H) * 0.036)",
            mixBlendMode: "difference",
          }}
        >
          PORTFOLIO
        </span>
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: "#0A0A0A", color: "#EDEDED", padding: pad }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "calc(var(--H) * 0.014)", height: "48%" }} aria-hidden="true">
          {[0.22, 0.5, 0.62, 0.34].map((o, i) => (
            <div key={i} style={{ background: `rgba(237,237,237,${o})`, borderRadius: 1 }} />
          ))}
        </div>
        <h3
          style={{
            margin: "auto 0 calc(var(--H) * 0.02)",
            fontFamily: "var(--font-archivo)",
            fontSize: "calc(var(--H) * 0.075)",
            lineHeight: 0.95,
            letterSpacing: "-.02em",
            textTransform: "uppercase",
          }}
        >
          Photo
          <br />
          grapher
        </h3>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <span style={{ fontFamily: "var(--font-space-mono)", fontSize: "calc(var(--H) * 0.017)", letterSpacing: ".1em" }}>
            35mm / BOOKING
          </span>
          <Draft />
        </div>
      </div>
    ),
  };
}

/* 12. Bumpa Alternative */
function Bumpa() {
  const coral = "#FF4D4D";
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: coral, color: "#fff" }}>
        <div
          style={{
            ...vTitle,
            fontFamily: "var(--font-bebas)",
            fontSize: "calc(var(--H) * 0.058)",
            letterSpacing: ".04em",
          }}
        >
          BUMPA ALTERNATIVE
        </div>
        <svg viewBox="0 0 30 34" style={{ width: "calc(var(--H) * 0.06)" }} aria-hidden="true">
          <path d="M5 10h20l-2 22H7z" fill="none" stroke="#fff" strokeWidth="2" />
          <path d="M11 12V8a4 4 0 0 1 8 0v4" fill="none" stroke="#fff" strokeWidth="2" />
        </svg>
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: coral, color: "#fff", padding: pad }}>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
          <span style={{ fontFamily: "var(--font-bebas)", fontSize: "calc(var(--H) * 0.03)", letterSpacing: ".18em" }}>
            SALES PLATFORM
          </span>
          <h3
            style={{
              margin: "calc(var(--H) * 0.04) 0 0",
              fontFamily: "var(--font-bebas)",
              fontWeight: 400,
              fontSize: "calc(var(--H) * 0.125)",
              lineHeight: 0.86,
              letterSpacing: ".01em",
            }}
          >
            Bumpa
            <br />
            Alternative
          </h3>
          <svg
            viewBox="0 0 80 86"
            style={{ width: "calc(var(--H) * 0.24)", margin: "auto 0 calc(var(--H) * 0.02)" }}
            aria-hidden="true"
          >
            <path d="M14 26h52l-5 54H19z" fill="none" stroke="#fff" strokeWidth="2.4" />
            <path d="M30 30V20a10 10 0 0 1 20 0v10" fill="none" stroke="#fff" strokeWidth="2.4" />
          </svg>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <span style={{ fontFamily: "var(--font-bebas)", fontSize: "calc(var(--H) * 0.026)", letterSpacing: ".14em" }}>
              FOR NIGERIAN OWNERS
            </span>
            <Draft />
          </div>
        </div>
      </div>
    ),
  };
}

const registry: Record<string, Art> = {
  "prochess-academy": ProChess(),
  "phamus-vogue": Phamus(),
  "love-cottage": LoveCottage(),
  "udalla-global-concepts": Udalla(),
  "uyi-anam-nkwa": Uyi(),
  pronexus: Pronexus(),
  "propoint-transport": Propoint(),
  "chessstream-africa": ChessStream(),
  "openings-endgames-trainer": Trainer(),
  morningmail: MorningMail(),
  "photographer-portfolio": Photographer(),
  "bumpa-alternative": Bumpa(),
};

/** Fallback for books added later in the admin. */
function generic(project: Project): Art {
  const ink = "#0B0F16";
  return {
    Spine: () => (
      <div style={{ ...spineBase, background: project.colour, color: ink }}>
        <span
          style={{
            ...vTitle,
            fontFamily: "var(--font-inter-tight)",
            fontWeight: 800,
            fontSize: "calc(var(--H) * 0.04)",
          }}
        >
          {project.name}
        </span>
      </div>
    ),
    Cover: () => (
      <div style={{ ...coverBase, background: project.colour, color: ink, padding: pad }}>
        <span style={{ fontFamily: "var(--font-inter-tight)", fontSize: "calc(var(--H) * 0.019)", letterSpacing: ".2em", textTransform: "uppercase" }}>
          {project.category}
        </span>
        <h3
          style={{
            margin: "auto 0",
            fontFamily: "var(--font-inter-tight)",
            fontWeight: 800,
            fontSize: "calc(var(--H) * 0.08)",
            lineHeight: 1,
            letterSpacing: "-.02em",
          }}
        >
          {project.name}
        </h3>
        <span style={{ fontFamily: "var(--font-inter-tight)", fontSize: "calc(var(--H) * 0.019)", letterSpacing: ".16em", textTransform: "uppercase" }}>
          {project.status}
        </span>
        {project.status === "Concept" ? <Draft /> : null}
      </div>
    ),
  };
}

export function getBookArt(project: Project): Art {
  return registry[project.slug] ?? generic(project);
}
