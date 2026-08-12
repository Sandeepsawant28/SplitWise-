import React, { useState, useEffect, useRef } from 'react';
import './FeaturesSection.css';

export function FeaturesSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [inViewItems, setInViewItems] = useState<boolean[]>(new Array(6).fill(false));
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const toggleItem = (index: number) => {
    setOpenIndex(prev => (prev === index ? null : index));
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const indexStr = entry.target.getAttribute('data-index');
            if (indexStr !== null) {
              const idx = parseInt(indexStr, 10);
              setInViewItems(prev => {
                const next = [...prev];
                next[idx] = true;
                return next;
              });
              observer.unobserve(entry.target);
            }
          }
        });
      },
      { threshold: 0.15 }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section id="services" className="features-section-container">
      <div className="features-wrap">
        <div className="features-eyebrow">WHAT IT DOES</div>
        <h2 className="features-title">FEATURES</h2>
        <div className="features-hint">Tap a feature to see it in action</div>

        <div className="features-list">
          {/* ITEM 1 */}
          <div
            ref={el => { itemRefs.current[0] = el; }}
            data-index="0"
            className={`features-item ${inViewItems[0] ? 'in-view' : ''} ${openIndex === 0 ? 'open' : ''}`}
          >
            <div className="features-item-head" onClick={() => toggleItem(0)}>
              <div className="features-icon-box features-green">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <div className="features-item-text">
                <h3>Expense tracking</h3>
                <p>Log any shared cost in seconds and split it evenly or by custom amounts.</p>
              </div>
              <svg className="features-chevron" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            <div className="features-example-wrap">
              <div className="features-example-inner">
                <div className="features-example">
                  <div className="features-ex-label">EXAMPLE: DINNER — $60.00</div>
                  <div className="features-split-row">
                    <span>Aisha</span>
                    <div className="features-split-bar-track">
                      <div className="features-split-bar-fill" style={{ '--w': '100%', background: '#4ade80' } as React.CSSProperties}></div>
                    </div>
                    <span>$20.00</span>
                  </div>
                  <div className="features-split-row">
                    <span>Marco</span>
                    <div className="features-split-bar-track">
                      <div className="features-split-bar-fill" style={{ '--w': '100%', background: '#4ade80' } as React.CSSProperties}></div>
                    </div>
                    <span>$20.00</span>
                  </div>
                  <div className="features-split-row">
                    <span>Priya</span>
                    <div className="features-split-bar-track">
                      <div className="features-split-bar-fill" style={{ '--w': '100%', background: '#4ade80' } as React.CSSProperties}></div>
                    </div>
                    <span>$20.00</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ITEM 2 */}
          <div
            ref={el => { itemRefs.current[1] = el; }}
            data-index="1"
            className={`features-item ${inViewItems[1] ? 'in-view' : ''} ${openIndex === 1 ? 'open' : ''}`}
          >
            <div className="features-item-head" onClick={() => toggleItem(1)}>
              <div className="features-icon-box features-orange">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3v18M7 8l5-5 5 5M17 16l-5 5-5-5" />
                </svg>
              </div>
              <div className="features-item-text">
                <h3>Debt simplification</h3>
                <p>Collapses circular and overlapping debts into the minimum number of payments.</p>
              </div>
              <svg className="features-chevron" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            <div className="features-example-wrap">
              <div className="features-example-inner">
                <div className="features-example">
                  <div className="features-ex-label">BEFORE → AFTER</div>
                  <div className="features-debt-flow features-debt-strike" style={{ marginBottom: '10px' }}>
                    <span className="features-debt-chip">Aisha owes Marco $15</span>
                    <span className="features-debt-chip">Marco owes Priya $15</span>
                    <span className="features-debt-chip">Priya owes Aisha $15</span>
                  </div>
                  <div className="features-debt-flow">
                    <span className="features-debt-chip" style={{ background: 'rgba(251,146,60,0.15)', color: '#fb923c' }}>
                      All settled
                    </span>
                    <span className="features-debt-arrow">— 0 payments needed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ITEM 3 */}
          <div
            ref={el => { itemRefs.current[2] = el; }}
            data-index="2"
            className={`features-item ${inViewItems[2] ? 'in-view' : ''} ${openIndex === 2 ? 'open' : ''}`}
          >
            <div className="features-item-head" onClick={() => toggleItem(2)}>
              <div className="features-icon-box features-blue">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 4v6h-6M1 20v-6h6" />
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                </svg>
              </div>
              <div className="features-item-text">
                <h3>Real-time sync</h3>
                <p>Everyone in the group sees balances update instantly, no refreshing required.</p>
              </div>
              <svg className="features-chevron" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            <div className="features-example-wrap">
              <div className="features-example-inner">
                <div className="features-example">
                  <div className="features-live-row">
                    <div className="features-live-dot"></div>
                    <span>Marco added "Groceries"</span>
                  </div>
                  <div className="features-live-row">
                    <span>Your balance updated to</span>
                    <span className="features-live-amount">− $12.40</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ITEM 4 */}
          <div
            ref={el => { itemRefs.current[3] = el; }}
            data-index="3"
            className={`features-item ${inViewItems[3] ? 'in-view' : ''} ${openIndex === 3 ? 'open' : ''}`}
          >
            <div className="features-item-head" onClick={() => toggleItem(3)}>
              <div className="features-icon-box features-pink">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div className="features-item-text">
                <h3>Group management</h3>
                <p>Create trip, roommate, or event groups and invite members in one click.</p>
              </div>
              <svg className="features-chevron" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            <div className="features-example-wrap">
              <div className="features-example-inner">
                <div className="features-example">
                  <div className="features-ex-label">GROUP: GOA TRIP</div>
                  <div className="features-avatar-row">
                    <div className="features-avatar" style={{ background: 'rgba(244,114,182,0.2)', color: '#f472b6' }}>AI</div>
                    <div className="features-avatar" style={{ background: 'rgba(96,165,250,0.2)', color: '#60a5fa' }}>MR</div>
                    <div className="features-avatar" style={{ background: 'rgba(74,222,128,0.2)', color: '#4ade80' }}>PR</div>
                    <div className="features-avatar" style={{ background: 'rgba(168,85,247,0.2)', color: '#a855f7' }}>+2</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ITEM 5 */}
          <div
            ref={el => { itemRefs.current[4] = el; }}
            data-index="4"
            className={`features-item ${inViewItems[4] ? 'in-view' : ''} ${openIndex === 4 ? 'open' : ''}`}
          >
            <div className="features-item-head" onClick={() => toggleItem(4)}>
              <div className="features-icon-box features-teal">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="10" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <div className="features-item-text">
                <h3>Secure ledgers</h3>
                <p>Full end-to-end data privacy for every group's balances.</p>
              </div>
              <svg className="features-chevron" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            <div className="features-example-wrap">
              <div className="features-example-inner">
                <div className="features-example">
                  <div className="features-lock-row">
                    <svg className="features-lock-icon" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="10" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <span>Only Aisha, Marco, and Priya can view this ledger.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ITEM 6 */}
          <div
            ref={el => { itemRefs.current[5] = el; }}
            data-index="5"
            className={`features-item ${inViewItems[5] ? 'in-view' : ''} ${openIndex === 5 ? 'open' : ''}`}
          >
            <div className="features-item-head" onClick={() => toggleItem(5)}>
              <div className="features-icon-box features-purple">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v18h18" />
                  <path d="M18.7 8.3l-5.4 5.4-3-3-4.3 4.3" />
                </svg>
              </div>
              <div className="features-item-text">
                <h3>Expense insights</h3>
                <p>See a running breakdown of where the group's money goes.</p>
              </div>
              <svg className="features-chevron" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            <div className="features-example-wrap">
              <div className="features-example-inner">
                <div className="features-example">
                  <div className="features-cat-row">
                    <span>Food</span>
                    <span>$180</span>
                  </div>
                  <div className="features-cat-bar-track">
                    <div className="features-cat-bar-fill" style={{ '--w': '70%', background: '#a855f7' } as React.CSSProperties}></div>
                  </div>
                  <div className="features-cat-row">
                    <span>Transport</span>
                    <span>$60</span>
                  </div>
                  <div className="features-cat-bar-track">
                    <div className="features-cat-bar-fill" style={{ '--w': '25%', background: '#a855f7' } as React.CSSProperties}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
