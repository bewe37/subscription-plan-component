import { useState, useRef } from "react"
import { motion, LayoutGroup } from "framer-motion"
import { useDialKit } from "dialkit"

// ─── Types ─────────────────────────────────────────────────────────────────────

type Stage   = "plans" | "payment" | "success"
type PlanId  = "starter" | "pro" | "team"
type Billing = "monthly" | "annual"
type Brand   = "visa" | "mastercard" | "amex" | null

interface Plan {
  id: PlanId
  name: string
  monthly: number
  annual: number
  badge: string | null
  current: boolean
  features: string[]
}

// ─── Data ──────────────────────────────────────────────────────────────────────

const PLANS: Plan[] = [
  {
    id: "starter", name: "Starter",
    monthly: 0, annual: 0,
    badge: null, current: true,
    features: [
      "3 active projects",
      "5 GB file storage",
      "1 seat",
      "Community support",
      "Basic integrations",
    ],
  },
  {
    id: "pro", name: "Pro",
    monthly: 18, annual: 16,
    badge: "Popular", current: false,
    features: [
      "Unlimited projects",
      "50 GB file storage",
      "Up to 5 seats",
      "Priority email support",
      "Advanced analytics",
      "Custom domains",
    ],
  },
  {
    id: "team", name: "Team",
    monthly: 29, annual: 27,
    badge: null, current: false,
    features: [
      "Unlimited Projects",
      "500 GB file storage",
      "Unlimited seats",
      "Dedicated Slack support",
      "SSO & SAML",
      "99.9% uptime SLA",
    ],
  },
]

// ─── Helpers ───────────────────────────────────────────────────────────────────

function detectBrand(card: string): Brand {
  const d = card.replace(/\s/g, "")
  if (!d) return null
  if (d[0] === "4") return "visa"
  if (/^5[1-5]/.test(d) || /^2[2-7]/.test(d)) return "mastercard"
  if (/^3[47]/.test(d)) return "amex"
  return null
}

function isValidExpiry(val: string): boolean {
  const m = val.match(/^(\d{2})\s*\/\s*(\d{2})$/)
  if (!m) return false
  const month = parseInt(m[1])
  const year  = parseInt(m[2]) + 2000
  if (month < 1 || month > 12) return false
  const now = new Date()
  return new Date(year, month - 1) >= new Date(now.getFullYear(), now.getMonth())
}

function nextBillingDate(billing: Billing): string {
  const d = new Date()
  billing === "annual"
    ? d.setFullYear(d.getFullYear() + 1)
    : d.setMonth(d.getMonth() + 1)
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
}

function cardLastFour(card: string): string {
  const d = card.replace(/\s/g, "")
  return d.length >= 4 ? d.slice(-4) : "••••"
}

function yearlySavings(plan: Plan) {
  return plan.monthly > 0 ? (plan.monthly - plan.annual) * 12 : 0
}

// ─── Animated price ────────────────────────────────────────────────────────────

function usePriceDials() {
  return useDialKit("Price Animation", {
    duration: [0.45, 0.1, 1.0],
  })
}

function AnimatedDigit({ digit }: { digit: string }) {
  const params = usePriceDials()
  const h = 30
  const d = parseInt(digit)

  return (
    <span style={{ display: "inline-block", overflow: "hidden", height: h, verticalAlign: "top" }}>
      <motion.span
        animate={{ y: -d * h }}
        transition={{ duration: params.duration, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{ display: "block" }}
      >
        {Array.from({ length: 10 }, (_, n) => (
          <span key={n} style={{ display: "block", height: h, lineHeight: `${h}px` }}>{n}</span>
        ))}
      </motion.span>
    </span>
  )
}

function PriceDisplay({ price }: { price: number }) {
  const str    = String(price)
  const stable = str.slice(0, -1)
  const last   = str.slice(-1)

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <span style={{
        color: "#F1F1F1",
        fontFamily: '"Inter", system-ui, sans-serif',
        fontSize: 24,
        fontWeight: 500,
        lineHeight: "30px",
        display: "flex",
        alignItems: "flex-start",
      }}>
        ${stable}<AnimatedDigit digit={last} />
      </span>
      <span style={{
        color: "#A3A3A3",
        fontFamily: '"Inter", system-ui, sans-serif',
        fontSize: 12,
        fontWeight: 500,
        lineHeight: "30px",
      }}>
        /month
      </span>
    </div>
  )
}

// ─── Icons ─────────────────────────────────────────────────────────────────────

function CheckCircle({ color = "#D1D1D1" }: { color?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill={color} style={{ flexShrink: 0 }}>
      <path d="m12,0C5.383,0,0,5.383,0,12s5.383,12,12,12,12-5.383,12-12S18.617,0,12,0Zm-.091,15.419c-.387.387-.896.58-1.407.58s-1.025-.195-1.416-.585l-2.782-2.696,1.393-1.437,2.793,2.707,5.809-5.701,1.404,1.425-5.793,5.707Z" />
    </svg>
  )
}

function StarIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="10" height="10" fill="#EEF2FF" style={{ flexShrink: 0 }}>
      <path d="M19.5,24a1,1,0,0,1-.929-.628l-.844-2.113-2.116-.891a1.007,1.007,0,0,1,.035-1.857l2.088-.791.837-2.092a1.008,1.008,0,0,1,1.858,0l.841,2.1,2.1.841a1.007,1.007,0,0,1,0,1.858l-2.1.841-.841,2.1A1,1,0,0,1,19.5,24ZM10,21a2,2,0,0,1-1.936-1.413L6.45,14.54,1.387,12.846a2.032,2.032,0,0,1,.052-3.871L6.462,7.441,8.154,2.387A1.956,1.956,0,0,1,10.108,1a2,2,0,0,1,1.917,1.439l1.532,5.015,5.03,1.61a2.042,2.042,0,0,1,0,3.872h0l-5.039,1.612-1.612,5.039A2,2,0,0,1,10,21ZM20.5,7a1,1,0,0,1-.97-.757l-.357-1.43L17.74,4.428a1,1,0,0,1,.034-1.94l1.4-.325L19.53.757a1,1,0,0,1,1.94,0l.354,1.418,1.418.355a1,1,0,0,1,0,1.94l-1.418.355L21.47,6.243A1,1,0,0,1,20.5,7Z" />
    </svg>
  )
}

function ArrowRight() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="#F1F1F1" style={{ flexShrink: 0 }}>
      <path d="M23.124,9.879,18.538,5.293,17.124,6.707l4.262,4.263L0,11l0,2,21.446-.03-4.323,4.323,1.414,1.414,4.587-4.586A3.007,3.007,0,0,0,23.124,9.879Z" />
    </svg>
  )
}

function CheckMark({ color = "#22c55e", size = 12 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0 }}>
      <path d="M2 6L5 9L10 3" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function Spinner() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none"
      style={{ animation: "sc-spin 650ms linear infinite", flexShrink: 0 }}>
      <circle cx="8" cy="8" r="5.5" stroke="rgba(255,255,255,0.2)" strokeWidth="2.2"/>
      <path d="M8 2.5 A5.5 5.5 0 0 1 13.5 8" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/>
    </svg>
  )
}

function BrandMark({ brand }: { brand: Brand }) {
  if (!brand) return null
  if (brand === "visa") return (
    <span style={{
      fontSize: 9, fontWeight: 900, color: "#1a1f71", letterSpacing: "0.05em",
      fontFamily: "monospace", padding: "2px 5px",
      border: "1px solid rgba(26,31,113,0.25)", borderRadius: 4, flexShrink: 0,
      background: "#fff",
    }}>VISA</span>
  )
  if (brand === "mastercard") return (
    <svg width="28" height="18" viewBox="0 0 28 18" fill="none" style={{ flexShrink: 0 }}>
      <circle cx="10" cy="9" r="7" fill="#eb001b"/>
      <circle cx="18" cy="9" r="7" fill="#f79e1b" opacity="0.88"/>
      <path d="M14 3.5 A7 7 0 0 1 14 14.5 A7 7 0 0 0 14 3.5 Z" fill="#ff5f00"/>
    </svg>
  )
  return (
    <span style={{
      fontSize: 8.5, fontWeight: 900, color: "#016fd0", letterSpacing: "0.05em",
      fontFamily: "monospace", padding: "2px 5px",
      border: "1px solid rgba(1,111,208,0.25)", borderRadius: 4, flexShrink: 0,
      background: "#fff",
    }}>AMEX</span>
  )
}

// ─── Tab Button ───────────────────────────────────────────────────────────────

function useTabDials() {
  return useDialKit("Tab Animation", {
    tapScale: [0.99, 0.88, 1.0],
    pill: {
      stiffness: [400, 100, 800],
      damping:   [35,  10,  80],
    },
    tap: {
      stiffness: [400, 100, 800],
      damping:   [30,  10,  80],
    },
  })
}

function TabButton({ isActive, onClick, paddingRight, label, badge }: {
  isActive: boolean
  onClick: () => void
  paddingRight: number
  label: string
  badge?: React.ReactNode
}) {
  const params = useTabDials()
  const [hovered, setHovered] = useState(false)
  const textColor = isActive ? "#F1F1F1" : hovered ? "#D0D0D0" : "#8D8D8D"

  return (
    <motion.button
      onClick={onClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileTap={{ scale: params.tapScale }}
      transition={{ type: "spring", stiffness: params.tap.stiffness, damping: params.tap.damping }}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 28,
        paddingLeft: 12,
        paddingRight,
        border: "none",
        borderRadius: 9999,
        background: "transparent",
        cursor: "pointer",
        flexShrink: 0,
        zIndex: 1,
      }}
    >
      {isActive && (
        <motion.div
          layoutId="billing-pill"
          transition={{ type: "spring", stiffness: params.pill.stiffness, damping: params.pill.damping }}
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 9999,
            background: "linear-gradient(180deg, #6366ff 0%, #4f52e8 100%)",
            boxShadow: "#CACACA14 0px -4px 3px inset",
            zIndex: -1,
          }}
        />
      )}
      <span style={{
        color: textColor,
        fontFamily: '"Inter", system-ui, sans-serif',
        fontSize: 12,
        lineHeight: "16px",
        transition: "color 150ms ease",
        position: "relative",
      }}>
        {label}
      </span>
      {badge}
    </motion.button>
  )
}

// ─── Plans Panel ──────────────────────────────────────────────────────────────

function PlansPanel({ setSelected, billing, setBilling, onContinue }: {
  setSelected: (id: PlanId) => void
  billing: Billing
  setBilling: (b: Billing) => void
  onContinue: () => void
}) {
  return (
    <div style={{
      backgroundColor: "#161616",
      border: "1px solid #242424",
      borderRadius: 16,
      padding: 20,
      display: "flex",
      flexDirection: "column",
      gap: 20,
      width: "fit-content",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 90 }}>
        <div style={{
          color: "#F1F1F1",
          fontFamily: '"Inter", system-ui, sans-serif',
          fontSize: 20,
          fontWeight: 500,
          lineHeight: "24px",
        }}>
          Pricing
        </div>

        {/* Billing toggle */}
        <LayoutGroup>
          <div style={{
            display: "flex",
            alignItems: "center",
            backgroundColor: "#313131",
            borderRadius: 9999,
            padding: 4,
            gap: 4,
            flexShrink: 0,
            position: "relative",
            boxShadow: "0 2px 8px rgba(0,0,0,0.45), 0 1px 2px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.04)",
          }}>
            {(["monthly", "annual"] as Billing[]).map(b => {
              const isActive = billing === b
              return (
                <TabButton
                  key={b}
                  isActive={isActive}
                  onClick={() => setBilling(b)}
                  paddingRight={b === "annual" ? 4 : 12}
                  label={b === "monthly" ? "Monthly" : "Annually"}
                  badge={b === "annual" ? (
                    <span style={{
                      backgroundColor: "#017A47",
                      borderRadius: 24,
                      padding: "4px 8px 4px 6px",
                      color: "#F2FFF0",
                      fontFamily: '"Inter", system-ui, sans-serif',
                      fontSize: 10,
                      lineHeight: "12px",
                      flexShrink: 0,
                      position: "relative",
                    }}>
                      Save 16%
                    </span>
                  ) : undefined}
                />
              )
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Cards + footer */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", gap: 12 }}>
          {PLANS.map(plan => {
            const isPro      = plan.id === "pro"
            const price      = billing === "annual" ? plan.annual : plan.monthly
            const checkColor = isPro ? "#DBDBDB" : "#D1D1D1"
            const textColor  = isPro ? "#F1F1F1" : "#D1D1D1"

            return (
              <div
                key={plan.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 16,
                  width: 240,
                  flexShrink: 0,
                  backgroundColor: isPro ? "#3B3B3B" : "#232323",
                  border: `1px solid ${isPro ? "#464646" : "#292929"}`,
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  {/* Plan name + badge + price */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 20 }}>
                      <span style={{
                        color: "#B1B1B1",
                        fontFamily: '"Inter", system-ui, sans-serif',
                        fontSize: 12,
                        lineHeight: "16px",
                      }}>
                        {plan.name}
                      </span>
                      {plan.badge && (
                        <div style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                          backgroundColor: "#2F2F2F",
                          borderRadius: 24,
                          padding: "4px 8px",
                        }}>
                          <StarIcon />
                          <span style={{
                            color: "#EEF2FF",
                            fontFamily: '"Inter", system-ui, sans-serif',
                            fontSize: 10,
                            fontWeight: 500,
                            lineHeight: "12px",
                          }}>
                            Popular
                          </span>
                        </div>
                      )}
                    </div>

                    {plan.id === "starter" ? (
                      <div style={{
                        color: "#F1F1F1",
                        fontFamily: '"Inter", system-ui, sans-serif',
                        fontSize: 24,
                        fontWeight: 500,
                        lineHeight: "30px",
                      }}>
                        Free
                      </div>
                    ) : (
                      <div>
                        <PriceDisplay price={price} />
                      </div>
                    )}
                  </div>

                  {/* Features */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {plan.features.map(feat => (
                      <div key={feat} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <CheckCircle color={checkColor} />
                        <span style={{
                          color: textColor,
                          fontFamily: '"Inter", system-ui, sans-serif',
                          fontSize: 12,
                          fontWeight: 300,
                          lineHeight: "16px",
                          flexShrink: 0,
                        }}>
                          {feat}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA button */}
                {plan.id === "starter" && (
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: 30,
                    backgroundColor: "#3A3A3A",
                    borderRadius: 6,
                    flexShrink: 0,
                  }}>
                    <span style={{
                      color: "#686868",
                      fontFamily: '"Inter", system-ui, sans-serif',
                      fontSize: 12,
                      fontWeight: 500,
                      lineHeight: "16px",
                    }}>
                      Current Plan
                    </span>
                  </div>
                )}

                {plan.id === "pro" && (
                  <motion.button
                    onClick={e => { e.stopPropagation(); setSelected("pro"); onContinue() }}
                    whileHover={{ filter: "brightness(1.12)" }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      height: 30,
                      border: "none",
                      outline: "1px solid #5F62FF",
                      borderRadius: 6,
                      background: "linear-gradient(180deg, #6366ff 0%, #4f52e8 100%)",
                      boxShadow: "#CACACA14 0px -4px 3px inset",
                      cursor: "pointer",
                      flexShrink: 0,
                      padding: "6px 12px",
                    }}
                  >
                    <span style={{
                      color: "#F1F1F1",
                      fontFamily: '"Inter", system-ui, sans-serif',
                      fontSize: 12,
                      lineHeight: "16px",
                    }}>
                      Upgrade
                    </span>
                    <ArrowRight />
                  </motion.button>
                )}

                {plan.id === "team" && (
                  <motion.button
                    onClick={e => { e.stopPropagation(); setSelected("team"); onContinue() }}
                    whileHover={{ filter: "brightness(0.92)" }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: 30,
                      border: "1px solid #E0E0E0",
                      borderRadius: 6,
                      background: "linear-gradient(180deg, #EBEBEB 0%, #C2C2C2 100%)",
                      cursor: "pointer",
                      flexShrink: 0,
                      padding: "6px 12px",
                    }}
                  >
                    <span style={{
                      color: "#333333",
                      fontFamily: '"Inter", system-ui, sans-serif',
                      fontSize: 12,
                      fontWeight: 500,
                      lineHeight: "16px",
                    }}>
                      Contact Us
                    </span>
                  </motion.button>
                )}
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div style={{
          color: "#8A8A8A",
          fontFamily: '"Inter", system-ui, sans-serif',
          fontSize: 12,
          lineHeight: "16px",
          textAlign: "center",
        }}>
          We offer discounts for students &amp; educators, contact us at support@savyhost.com to learn more.
        </div>
      </div>
    </div>
  )
}

// ─── Payment panel ────────────────────────────────────────────────────────────

function Field({ label, error, suffix, children }: {
  label: string
  error?: string | null
  suffix?: React.ReactNode
  children: React.ReactNode
}) {
  const [focused, setFocused] = useState(false)
  return (
    <div>
      <p style={{
        fontSize: 10.5, fontWeight: 600, letterSpacing: "0.07em",
        textTransform: "uppercase", margin: "0 0 5px",
        color: error ? "#f87171" : "#6b6b6b",
        transition: "color 130ms ease",
        fontFamily: '"Inter", system-ui, sans-serif',
      }}>
        {label}
      </p>
      <div
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          border: `1.5px solid ${error ? "#f87171" : focused ? "#555" : "#3a3a3a"}`,
          borderRadius: 10, padding: "9px 12px",
          background: error ? "#2a1a1a" : "#232323",
          transition: "border-color 130ms ease, background 130ms ease",
        }}
      >
        <div style={{ flex: 1 }}>{children}</div>
        {suffix}
      </div>
      {error && (
        <p style={{ fontSize: 10.5, color: "#f87171", margin: "4px 0 0", letterSpacing: "-0.01em", fontFamily: '"Inter", system-ui, sans-serif' }}>
          {error}
        </p>
      )}
    </div>
  )
}

const inputCss: React.CSSProperties = {
  width: "100%", border: "none", outline: "none",
  fontSize: 13, color: "#F1F1F1", background: "transparent",
  fontFamily: '"Inter", system-ui, sans-serif',
}

function PaymentPanel({
  plan, billing, name, onName, card, onCard, expiry, onExpiry,
  cvc, onCvc, pressing, onUpgrade, onBack,
}: {
  plan: Plan; billing: Billing
  name: string; onName: (e: React.ChangeEvent<HTMLInputElement>) => void
  card: string; onCard: (e: React.ChangeEvent<HTMLInputElement>) => void
  expiry: string; onExpiry: (e: React.ChangeEvent<HTMLInputElement>) => void
  cvc: string; onCvc: (e: React.ChangeEvent<HTMLInputElement>) => void
  pressing: boolean; onUpgrade: () => void; onBack: () => void
}) {
  const price       = billing === "annual" ? plan.annual : plan.monthly
  const billedToday = billing === "annual" ? plan.annual * 12 : plan.monthly
  const brand       = detectBrand(card)
  const isAmex      = brand === "amex"
  const cvcLen      = isAmex ? 4 : 3

  const [touched, setTouched] = useState<Set<string>>(new Set())
  const touch = (k: string) => setTouched(prev => new Set(prev).add(k))

  const errors = {
    name:   touched.has("name") && name.trim().split(/\s+/).filter(Boolean).length < 2
              ? "Enter first and last name" : null,
    card:   touched.has("card") && card.replace(/\s/g, "").length < (isAmex ? 15 : 16)
              ? "Invalid card number" : null,
    expiry: touched.has("expiry") && !isValidExpiry(expiry)
              ? "Invalid or expired date" : null,
    cvc:    touched.has("cvc") && cvc.length < cvcLen
              ? `${cvcLen}-digit ${isAmex ? "CID" : "CVC"} required` : null,
  }

  return (
    <div style={{
      backgroundColor: "#161616",
      border: "1px solid #242424",
      borderRadius: 16,
      padding: "24px 20px 20px",
      width: 380,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <button
          onClick={onBack}
          style={{
            width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
            border: "1.5px solid #3a3a3a", background: "none",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", padding: 0,
            transition: "border-color 120ms ease, background 120ms ease",
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#555"; (e.currentTarget as HTMLButtonElement).style.background = "#2a2a2a" }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#3a3a3a"; (e.currentTarget as HTMLButtonElement).style.background = "none" }}
        >
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
            <path d="M6 1.5L3 4.5L6 7.5" stroke="#888" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <div>
          <p style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.09em", color: "#6b6b6b", textTransform: "uppercase", margin: 0, fontFamily: '"Inter", system-ui, sans-serif' }}>
            {plan.name} · {billing === "annual" ? "Annual" : "Monthly"}
          </p>
          <h2 style={{ fontSize: 16, fontWeight: 500, color: "#F1F1F1", margin: 0, letterSpacing: "-0.015em", fontFamily: '"Inter", system-ui, sans-serif' }}>
            Payment details
          </h2>
        </div>
      </div>

      <div style={{
        padding: "10px 12px", borderRadius: 10,
        background: "#232323", border: "1.5px solid #2e2e2e",
        marginBottom: 14,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: "#F1F1F1", fontFamily: '"Inter", system-ui, sans-serif' }}>{plan.name} plan</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: "#F1F1F1", fontVariantNumeric: "tabular-nums", fontFamily: '"Inter", system-ui, sans-serif' }}>
            ${price}<span style={{ fontSize: 11, fontWeight: 400, color: "#6b6b6b" }}>/mo</span>
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
          <span style={{ fontSize: 11, color: "#6b6b6b", lineHeight: 1.4, fontFamily: '"Inter", system-ui, sans-serif' }}>
            {billing === "annual"
              ? `$${billedToday} billed today · renews ${nextBillingDate("annual")}`
              : `$${billedToday}/mo · renews ${nextBillingDate("monthly")}`}
          </span>
          {billing === "annual" && plan.monthly > 0 && (
            <span style={{ fontSize: 10.5, color: "#4ade80", fontWeight: 600, flexShrink: 0, marginLeft: 8, fontFamily: '"Inter", system-ui, sans-serif' }}>
              Save ${yearlySavings(plan)}/yr
            </span>
          )}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
        <Field label="Name on card" error={errors.name}>
          <input value={name} onChange={onName} onBlur={() => touch("name")}
            placeholder="Jane Smith" disabled={pressing} autoComplete="cc-name"
            style={{ ...inputCss, "::placeholder": { color: "#555" } as React.CSSProperties }}
          />
        </Field>
        <Field label="Card number" error={errors.card} suffix={<BrandMark brand={brand} />}>
          <input value={card} onChange={onCard} onBlur={() => touch("card")}
            placeholder="1234 5678 9012 3456" inputMode="numeric" autoComplete="cc-number"
            disabled={pressing} style={{ ...inputCss, letterSpacing: card ? "0.04em" : 0 }}
          />
        </Field>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <Field label="Expiry" error={errors.expiry}>
              <input value={expiry} onChange={onExpiry} onBlur={() => touch("expiry")}
                placeholder="MM / YY" inputMode="numeric" autoComplete="cc-exp"
                disabled={pressing} style={inputCss}
              />
            </Field>
          </div>
          <div style={{ flex: 1 }}>
            <Field label={isAmex ? "CID" : "CVC"} error={errors.cvc}
              suffix={!isAmex ? (
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none" style={{ flexShrink: 0, opacity: 0.25 }}>
                  <rect x="0.75" y="0.75" width="18.5" height="12.5" rx="2" stroke="#888" strokeWidth="1.2"/>
                  <rect x="13" y="3" width="6" height="3" rx="1" fill="#888"/>
                  <circle cx="15.5" cy="9" r="1.5" fill="#888" opacity="0.6"/>
                </svg>
              ) : undefined}
            >
              <input value={cvc} onChange={onCvc} onBlur={() => touch("cvc")}
                placeholder={isAmex ? "••••" : "•••"} inputMode="numeric" autoComplete="cc-csc"
                disabled={pressing} style={inputCss}
              />
            </Field>
          </div>
        </div>
      </div>

      <button
        onClick={onUpgrade} disabled={pressing}
        style={{
          width: "100%", padding: "13px", borderRadius: 8, border: "none",
          outline: "1px solid #5F62FF",
          background: "linear-gradient(180deg, #6366ff 0%, #4f52e8 100%)",
          boxShadow: "#CACACA14 0px -4px 3px inset",
          color: "#F1F1F1", fontSize: 13.5, fontWeight: 500,
          cursor: pressing ? "default" : "pointer",
          opacity: pressing ? 0.85 : 1,
          transition: "opacity 120ms ease",
          letterSpacing: "-0.01em",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          fontFamily: '"Inter", system-ui, sans-serif',
        }}
      >
        {pressing
          ? <><Spinner />Processing payment…</>
          : `Upgrade to ${plan.name} — $${billedToday}${billing === "annual" ? " today" : "/mo"} →`
        }
      </button>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, marginTop: 10 }}>
        <svg width="9" height="11" viewBox="0 0 9 11" fill="none">
          <path d="M1.5 5V3.5a3 3 0 0 1 6 0V5" stroke="#555" strokeWidth="1.3" strokeLinecap="round"/>
          <rect x="0.5" y="4.5" width="8" height="6" rx="1.5" stroke="#555" strokeWidth="1.3"/>
        </svg>
        <span style={{ fontSize: 10.5, color: "#555", fontFamily: '"Inter", system-ui, sans-serif' }}>
          Secured by <strong style={{ fontWeight: 600, color: "#6b6b6b" }}>Stripe</strong> · 256-bit SSL
        </span>
      </div>

      <p style={{ fontSize: 10.5, color: "#555", textAlign: "center", margin: "7px 0 0", lineHeight: 1.55, fontFamily: '"Inter", system-ui, sans-serif' }}>
        By upgrading you agree to our{" "}
        <span style={{ color: "#8A8A8A", textDecoration: "underline", cursor: "pointer" }}>Terms</span>
        {" "}and{" "}
        <span style={{ color: "#8A8A8A", textDecoration: "underline", cursor: "pointer" }}>Privacy Policy</span>.
        {" "}Cancel before {nextBillingDate(billing)} to avoid the next charge.
      </p>
    </div>
  )
}

// ─── Success panel ────────────────────────────────────────────────────────────

function SuccessPanel({ plan, billing, card, onDone }: {
  plan: Plan; billing: Billing; card: string; onDone: () => void
}) {
  const billedToday     = billing === "annual" ? plan.annual * 12 : plan.monthly
  const four            = cardLastFour(card)
  const confId          = useRef(`${plan.name.toUpperCase().slice(0, 3)}-${Math.floor(Math.random() * 9000 + 1000)}`).current
  const displayFeatures = plan.features.slice(0, 4)

  return (
    <div style={{
      backgroundColor: "#161616",
      border: "1px solid #242424",
      borderRadius: 16,
      padding: "30px 20px 22px",
      width: 380,
    }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 20, textAlign: "center" }}>
        <div style={{
          width: 48, height: 48, borderRadius: "50%", background: "#0a2a14",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 12,
        }}>
          <svg width="20" height="16" viewBox="0 0 20 16" fill="none">
            <path
              d="M2 8L7.5 14L18 2"
              stroke="#22c55e" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray="38"
              style={{ animation: "sc-check 420ms cubic-bezier(0.22,1,0.36,1) 80ms forwards", strokeDashoffset: 38 }}
            />
          </svg>
        </div>
        <h2 style={{ fontSize: 17, fontWeight: 500, color: "#F1F1F1", margin: "0 0 6px", letterSpacing: "-0.02em", fontFamily: '"Inter", system-ui, sans-serif' }}>
          You're on {plan.name}
        </h2>
        <p style={{ fontSize: 12.5, color: "#8A8A8A", margin: "0 0 3px", fontFamily: '"Inter", system-ui, sans-serif' }}>
          ${billedToday} charged to card ending {four}
        </p>
        <p style={{ fontSize: 11.5, color: "#555", margin: 0, fontFamily: '"Inter", system-ui, sans-serif' }}>
          #{confId} · Next billing {nextBillingDate(billing)}
        </p>
      </div>

      <div style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 10.5, fontWeight: 700, color: "#6b6b6b", letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 10px", fontFamily: '"Inter", system-ui, sans-serif' }}>
          Now active
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {displayFeatures.map((feat, i) => (
            <div key={feat} style={{
              display: "flex", alignItems: "center", gap: 10,
              opacity: 0,
              animation: `sc-linein 220ms ease ${100 + i * 60}ms forwards`,
            }}>
              <div style={{
                width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                background: "#0a2a14",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <CheckMark color="#22c55e" size={10} />
              </div>
              <span style={{ fontSize: 13, color: "#D1D1D1", fontFamily: '"Inter", system-ui, sans-serif' }}>{feat}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ opacity: 0, animation: `sc-linein 220ms ease ${100 + displayFeatures.length * 60}ms forwards` }}>
        <button
          onClick={onDone}
          style={{
            width: "100%", padding: "13px", borderRadius: 8,
            border: "none",
            outline: "1px solid #5F62FF",
            background: "linear-gradient(180deg, #6366ff 0%, #4f52e8 100%)",
            color: "#F1F1F1",
            fontSize: 13.5, fontWeight: 500, cursor: "pointer",
            letterSpacing: "-0.01em", transition: "opacity 120ms ease",
            fontFamily: '"Inter", system-ui, sans-serif',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.8" }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.opacity = "1" }}
        >
          Start building →
        </button>
        <p style={{ fontSize: 11, color: "#555", textAlign: "center", margin: "9px 0 0", fontFamily: '"Inter", system-ui, sans-serif' }}>
          A receipt has been sent to your billing email.
        </p>
      </div>
    </div>
  )
}

// ─── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [stage,    setStage]    = useState<Stage>("plans")
  const [exiting,  setExiting]  = useState(false)
  const [selected, setSelected] = useState<PlanId>("pro")
  const [billing,  setBilling]  = useState<Billing>("annual")
  const [name,     setName]     = useState("")
  const [card,     setCard]     = useState("")
  const [expiry,   setExpiry]   = useState("")
  const [cvc,      setCvc]      = useState("")
  const [pressing, setPressing] = useState(false)

  function go(next: Stage) {
    setExiting(true)
    setTimeout(() => { setStage(next); setExiting(false) }, 210)
  }

  function handleUpgrade() {
    if (pressing) return
    setPressing(true)
    setTimeout(() => { setPressing(false); go("success") }, 1800)
  }

  function handleCard(e: React.ChangeEvent<HTMLInputElement>) {
    const d = e.target.value.replace(/\D/g, "").slice(0, 16)
    setCard(d.match(/.{1,4}/g)?.join(" ") ?? "")
  }

  function handleExpiry(e: React.ChangeEvent<HTMLInputElement>) {
    const d = e.target.value.replace(/\D/g, "").slice(0, 4)
    setExpiry(d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d)
  }

  function handleCvc(e: React.ChangeEvent<HTMLInputElement>) {
    const max = detectBrand(card) === "amex" ? 4 : 3
    setCvc(e.target.value.replace(/\D/g, "").slice(0, max))
  }

  function handleDone() {
    setName(""); setCard(""); setExpiry(""); setCvc("")
    setSelected("pro"); setBilling("annual")
    go("plans")
  }

  const plan = PLANS.find(p => p.id === selected)!

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          font-family: 'Inter', system-ui, sans-serif;
          background: #050505;
          min-height: 100dvh;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        input::placeholder { color: #4a4a4a; }

        @keyframes sc-enter {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes sc-check {
          from { stroke-dashoffset: 38; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes sc-linein {
          from { opacity: 0; transform: translateX(-4px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes sc-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <main style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#050505",
        padding: 24,
      }}>
        <div
          key={stage}
          style={{
            opacity: exiting ? 0 : 1,
            transform: exiting ? "translateY(-8px)" : "translateY(0)",
            transition: exiting ? "opacity 190ms ease, transform 190ms ease" : "none",
            animation: !exiting ? "sc-enter 310ms cubic-bezier(0.22,1,0.36,1) forwards" : "none",
          }}
        >
          {stage === "plans" && (
            <PlansPanel
              setSelected={setSelected}
              billing={billing} setBilling={setBilling}
              onContinue={() => go("payment")}
            />
          )}
          {stage === "payment" && (
            <PaymentPanel
              plan={plan} billing={billing}
              name={name} onName={e => setName(e.target.value)}
              card={card} onCard={handleCard}
              expiry={expiry} onExpiry={handleExpiry}
              cvc={cvc} onCvc={handleCvc}
              pressing={pressing} onUpgrade={handleUpgrade}
              onBack={() => go("plans")}
            />
          )}
          {stage === "success" && (
            <SuccessPanel plan={plan} billing={billing} card={card} onDone={handleDone} />
          )}
        </div>
      </main>
    </>
  )
}
