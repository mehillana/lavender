import { useEffect } from 'react';
import { mountLavender } from './runtime/mountLavender';

// Perfil de l'autor: mehillana.cat des del domini propi; des de l'adreça antiga, el perfil antic
const PERFIL_URL =
  typeof window !== 'undefined' && window.location.hostname.endsWith('mehillana.cat')
    ? 'https://mehillana.cat/'
    : 'https://mehillana.github.io/';

const Chevron = () => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.5 4.5 6 8l3.5-3.5" />
  </svg>
);

export default function App() {
  useEffect(() => {
    const cleanup = mountLavender();
    return cleanup;
  }, []);

  return (
    <>
      <div className="bg" aria-hidden="true" />

      <div id="land">
        <div className="lx">
          <i className="orb o1" />
          <i className="orb o2" />
          <i className="orb o3" />
          <div id="lxbar" />

          <nav className="lxn">
            <div className="lg" data-open>
              <img className="logo-icon" src="./icon.svg" alt="" width="28" height="28" />
              lavender<span className="lxp">.</span>
            </div>
            <a className="by-pill" href={PERFIL_URL} target="_blank" rel="noopener noreferrer">
              by /mehillana
            </a>
            <div className="dd-wrap" id="land-menu-dd">
              <button type="button" className="dd-btn" style={{ background: 'rgba(255,255,255,.08)', borderColor: 'rgba(255,255,255,.16)' }}>
                <span>Menu</span>
                <Chevron />
              </button>
              <div className="dd-menu">
                <a className="dd-item" href="#lx-com" style={{ textDecoration: 'none' }}>
                  <span>How it works</span>
                </a>
                <a className="dd-item" href="#lx-live-sec" style={{ textDecoration: 'none' }}>
                  <span>World days</span>
                </a>
                <a className="dd-item" href="#lxfq" style={{ textDecoration: 'none' }}>
                  <span>Questions, answered</span>
                </a>
                <div className="dd-sep" />
                <a className="dd-item" href={PERFIL_URL} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                  <span>/mehillana</span>
                </a>
              </div>
            </div>
            <select className="ib" id="lgn" aria-label="Language" />
            <button type="button" className="lxb" data-open>
              Open Lavender
            </button>
          </nav>

          <header className="lxh">
            <div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '16px' }}>
                <span className="eb" style={{ marginBottom: 0 }}>
                  Private · Open source · No account
                </span>
              </div>
              <h1>A calm calendar for your whole life. <em>And it stays on your device.</em></h1>
              <p className="ld">Write “dinner with Marta on Friday at 9” and Lavender puts it on the right day. Events, tasks, birthdays, a diary and habits, all in one place.</p>
              <div className="lxc">
                <button type="button" className="lxb" data-open>
                  Open Lavender, it's free
                </button>
                <a href="#lx-com">
                  <button type="button" className="lxg">
                    See how it works
                  </button>
                </a>
              </div>
              <p className="lxf">No account. No ads. No tracking. Everything runs in your browser.</p>
            </div>

            <div className="lxd">
              <div className="lxq">Create · Task · “Launch plan” · Mon · 5 days</div>
              <div className="lxdots">
                <i />
                <i />
                <i />
              </div>
              <div className="lxs">
                <div>
                  <i>✓</i>
                  <span>Created Launch plan · Mon to Fri</span>
                </div>
                <div>
                  <i>✓</i>
                  <span>Moved 3 tasks by 1 day</span>
                </div>
                <div>
                  <i>✓</i>
                  <span>Colour set on 5 events</span>
                </div>
              </div>
              <div className="lxcal">
                <span className="lxe lxa">Dinner with Marta</span>
                <span className="lxe lxb2">Marta's birthday</span>
                <span className="lxe lxc2">Standup</span>
              </div>
            </div>
          </header>

          <div className="lxm">
            <div>
              {['Calendar', 'Tasks', 'Celebrations', 'Diary', 'Habits', 'World days', 'Focus', 'Calendar', 'Tasks', 'Celebrations', 'Diary', 'Habits', 'World days', 'Focus'].map((x, i) => (
                <span key={i}>{x}</span>
              ))}
            </div>
          </div>

          <section>
            <h2>What is lavender.</h2>
            <p className="lxw">Lavender is a free calendar that works in your browser, with no account and nothing sent to any server. You can write what you want to do in your own words, or tap a day on the calendar.</p>
          </section>

          <section>
            <h2>What you can do</h2>
            <div className="lxk3">
              <div className="lxk">
                <h3>Write it your way</h3>
                <p>Type a sentence like “Marta’s birthday on 3 May” and Lavender finds the day, the time and the people.</p>
              </div>
              <div className="lxk">
                <h3>See your time</h3>
                <p>Day, week, month, year and agenda views, with week numbers and a go-to-date picker. Every calendar has its own color, and you can show or hide each one.</p>
              </div>
              <div className="lxk">
                <h3>Keep your life together</h3>
                <p>A private diary with mood colors, habits and time blocks, all in one calm place.</p>
              </div>
              <div className="lxk">
                <h3>Change many things at once</h3>
                <p>Move, colour or delete several events in one go, and undo it with one tap.</p>
              </div>
              <div className="lxk">
                <h3>An assistant that helps</h3>
                <p>Ask for a summary of your day or week. It warns you when a day is too full or has no breaks.</p>
              </div>
              <div className="lxk">
                <h3>World days</h3>
                <p>Discover international observances, equinoxes &amp; moon phases</p>
              </div>
            </div>
          </section>

          <section className="lxhw" id="lx-com">
            <h2>Up and running in three steps</h2>
            <div className="lxk3">
              <div className="lxk">
                <b className="stn">1</b>
                <h3>Write it or tap it</h3>
                <p>Write a sentence, use the quick bar, or tap any day or hour on the calendar.</p>
              </div>
              <div className="lxk">
                <b className="stn">2</b>
                <h3>Lavender understands</h3>
                <p>Dates, times, people and repeats are read for you and placed on the right calendar.</p>
              </div>
              <div className="lxk">
                <b className="stn">3</b>
                <h3>Keep it, move it, share it</h3>
                <p>Star what matters, colour your events, and export to Google or Apple Calendar with .ics.</p>
              </div>
            </div>
          </section>

          <section>
            <h2>Try an example</h2>
            <p className="lxf">Tap one to load it into the bar.</p>
            <div id="lxx" />
          </section>

          <section id="lx-live-sec">
            <div className="lx-live-head">
              <div>
                <h2 style={{ marginBottom: '6px' }}>This month in Lavender</h2>
                <p className="lxw" style={{ margin: 0 }}>
                  Explore real World Days, moon phases, themed quests and one-click monthly ideas.
                </p>
              </div>
              <div id="lxl-langs" className="lxl-langs" aria-label="Explore 7 languages" />
            </div>
            <div className="lx-live-grid">
              <div className="lxk lx-live-card" id="lx-wd-prev" />
              <div className="lxk lx-live-card" id="lx-mq-prev" />
            </div>
          </section>

          <section>
            <h2>Lavender vs Google and Apple Calendar</h2>
            <div className="cmpw">
              <table className="cmp">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>Lavender</th>
                    <th>Google</th>
                    <th>Apple</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>Talk to it in plain language</td><td>✓</td><td>·</td><td>·</td></tr>
                  <tr><td>Works with no account</td><td>✓</td><td>✗</td><td>✗</td></tr>
                  <tr><td>Your data stays on your device</td><td>✓</td><td>✗</td><td>·</td></tr>
                  <tr><td>Notes and checklists inside events</td><td>✓</td><td>·</td><td>·</td></tr>
                  <tr><td>Focus timer, diary and habits</td><td>✓</td><td>✗</td><td>✗</td></tr>
                  <tr><td>Import and export .ics</td><td>✓</td><td>✓</td><td>✓</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="lxfq" id="lxfq">
            <h2>Questions, answered</h2>
            <details>
              <summary>Is it really free?</summary>
              <p>Yes. It is open source, with no ads and no paid tier.</p>
            </details>
            <details>
              <summary>Is it in Catalan?</summary>
              <p>Lavender works in Catalan, English, French, Aranese, Portuguese, Japanese and Chinese, and you can change the language at any time.</p>
            </details>
            <details>
              <summary>Can I use it with Google or Apple Calendar?</summary>
              <p>Yes. Export an .ics file, or import yours, and your events travel with you.</p>
            </details>
            <details>
              <summary>Where is my data?</summary>
              <p>Only in your browser. Back it up any time from Settings.</p>
            </details>
          </section>

          <section className="lxpv">
            <h2>100% local. 100% yours.</h2>
            <p>Lavender runs in your browser. Your calendar and diary never leave your device. No servers, no accounts, no tracking.</p>
          </section>

          <section className="lxz">
            <h2>Ready when you are.</h2>
            <button type="button" className="lxb" data-open>
              Open Lavender, it's free
            </button>
          </section>

          <footer className="lxft">
            <span>Lavender · Open source</span> ·{' '}
            <a href={PERFIL_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
              by /mehillana
            </a>
          </footer>
        </div>
      </div>

      <div id="app" data-tab="cal">
        <div className="top glass">
          <div className="logo" data-home title="Home">
            <img className="logo-icon" src="./icon.svg" alt="" width="28" height="28" />
              lavender<span className="lxp">.</span>
          </div>

          <div className="sg" id="tabs">
            <button type="button" data-p="cal" className="on">
              Calendar
            </button>
            <button type="button" data-p="ms">
              Assistant
            </button>
            <button type="button" data-p="diary" className="nomes-mobil">
              Diary
            </button>
            <button type="button" data-p="focus" className="nomes-mobil">
              Focus
            </button>
            <button type="button" data-p="ins" className="nomes-mobil">
              Insights
            </button>
            <button type="button" data-p="cd" className="nomes-mobil">
              Countdown
            </button>
          </div>

          <div className="dd-wrap left" id="more-tabs-dd">
            <button type="button" className="dd-btn" id="more-tabs-btn">
              <span id="more-tabs-lbl" className="dd-dynamic">
                Apps
              </span>
              <Chevron />
            </button>
            <div className="dd-menu">
              <button type="button" className="dd-item" data-p="diary">
                <span>Diary</span>
              </button>
              <button type="button" className="dd-item" data-p="focus">
                <span>Focus</span>
              </button>
              <button type="button" className="dd-item" data-p="ins">
                <span>Insights</span>
              </button>
              <button type="button" className="dd-item" data-p="cd">
                <span>Countdown</span>
              </button>
            </div>
          </div>

          <h2 id="tl" />

          <div className="sqw">
            <input id="sq" placeholder="Search events" autoComplete="off" aria-label="Search" />
            <div id="sr" className="glass" />
          </div>

          <div className="sg nav-sg">
            <button type="button" id="pr" aria-label="Previous">
              &lsaquo;
            </button>
            <button type="button" id="td">
              Today
            </button>
            <button type="button" id="nx" aria-label="Next">
              &rsaquo;
            </button>
          </div>

          <div className="dd-wrap" id="views">
            <button type="button" className="dd-btn">
              <span id="view-dd-lbl" className="dd-dynamic">
                Month
              </span>
              <Chevron />
            </button>
            <div className="dd-menu">
              <button type="button" className="dd-item" data-v="day">
                <span>Day</span>
              </button>
              <button type="button" className="dd-item" data-v="week">
                <span>Week</span>
              </button>
              <button type="button" className="dd-item on" data-v="month">
                <span>Month</span>
              </button>
              <button type="button" className="dd-item" data-v="year">
                <span>Year</span>
              </button>
              <button type="button" className="dd-item" data-v="agenda">
                <span>Agenda</span>
              </button>
              <div className="dd-sep" />
              <button type="button" className="dd-item" id="wd-btn">
                <span>World Days</span>
              </button>
              <button type="button" className="dd-item" id="sp-btn">
                <span>Holidays &amp; seasons</span>
              </button>
              <button type="button" className="dd-item" id="mo-btn">
                <span>Moon phases</span>
              </button>
            </div>
          </div>

          <span className="sp1" />

          <div className="dd-wrap" id="tools-dd">
            <button type="button" className="dd-btn" id="tools-btn">
              <span>Tools</span>
              <Chevron />
            </button>
            <div className="dd-menu">
              <button type="button" className="dd-item" id="opt">
                <span>Settings</span>
              </button>
              <button type="button" className="dd-item" id="qbtn">
                Quests
              </button>
              <button type="button" className="dd-item" id="twb">
                <span>Habits</span>
              </button>
              <div className="dd-sep" />
              <button type="button" className="dd-item" id="star-btn">
                <span>Starred</span>
              </button>
              <button type="button" className="dd-item" id="h12-btn">
                <span>12h / 24h</span>
              </button>
              <div className="dd-row">
                <span>Go to date</span>
                <input type="date" id="gd" aria-label="Go to date" />
              </div>
              <div className="dd-row">
                <span>Language</span>
                <select id="lgx" aria-label="Language" />
              </div>
            </div>
          </div>

          <button type="button" className="pfa" id="pft" aria-label="Profile" />
        </div>

        <div id="strip" />

        <div className="mid">
          <aside id="side" className="glass" />
          <main id="view" className="glass" />
          <aside id="ms" className="glass" />
        </div>

        <div id="pd" className="pn glass" />
        <div id="pn2" className="pn glass" />
      </div>

      <div id="md" />
      <div id="cm" />
      <div id="pf" />
      <div id="kb" />
      <div id="tw" className="glass" />
      <div id="snow" aria-hidden="true" />
      <div id="rain" aria-hidden="true" />
      <aside id="qp" className="glass" />
      <div id="ts" />
      <div id="ctx" className="glass" />
      <div id="tov" />
      <div id="spot" />
      <div id="tip" className="glass" />
    </>
  );
}
