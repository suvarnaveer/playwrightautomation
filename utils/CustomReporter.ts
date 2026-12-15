import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';

type TestStepRecord = {
  title: string;
  status: string;
  duration: number;
  error: string;
};

type TestRecord = {
  title: string;
  file: string;
  status: string;
  duration: number;
  retry: number;
  error: string;
  logs: string[];
  steps: TestStepRecord[];
  attachments: AttachmentRecord[];
};

type AttachmentRecord = {
  name: string;
  path: string;
  contentType: string;
};

class CustomReporter implements Reporter {
  private readonly tests: TestRecord[] = [];
  private startedAt = new Date();
  private totalTests = 0;
  private readonly outputFile = path.resolve('tta-report/index.html');

  onBegin(_config: FullConfig, suite: Suite): void {
    this.startedAt = new Date();
    this.totalTests = suite.allTests().length;
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const logs = [...result.stdout, ...result.stderr].map((entry) =>
      (typeof entry === 'string' ? entry : entry.toString()).trim(),
    ).filter(Boolean);

    const steps = result.steps?.map((step) => ({
      title: step.title,
      status: step.error ? 'failed' : 'passed',
      duration: step.duration,
      error: step.error?.message ?? '',
    })) ?? [];

    const attachments = result.attachments
      .filter((attachment) => Boolean(attachment.path))
      .map((attachment) => ({
        name: attachment.name,
        path: attachment.path ?? '',
        contentType: attachment.contentType,
      }));

    this.tests.push({
      title: test.titlePath().join(' › '),
      file: path.relative(process.cwd(), test.location.file),
      status: result.status,
      duration: result.duration,
      retry: result.retry,
      error: result.error?.message ?? '',
      logs,
      steps,
      attachments,
    });
  }

  onEnd(_result: FullResult): void {
    const endedAt = new Date();
    const counts = this.tests.reduce<Record<string, number>>((summary, test) => {
      summary[test.status] = (summary[test.status] ?? 0) + 1;
      return summary;
    }, {});
    const totalDuration = this.tests.reduce((sum, test) => sum + test.duration, 0);
    const passedCount = counts.passed ?? 0;
    const passRate = this.tests.length ? ((passedCount / this.tests.length) * 100).toFixed(1) : '0.0';

    const rows = this.tests.map((test, index) => {
      const stepRows = test.steps.map((step) => {
        const screenshots = test.attachments.filter((attachment) =>
          attachment.name.startsWith(`${step.title} | screenshot`),
        );
        const screenshotLinks = screenshots.map((attachment) => {
          const href = pathToFileURL(path.resolve(attachment.path)).href;
          return `<a href="${href}" target="_blank"><img class="step-image" src="${href}" alt="${this.escapeHtml(step.title)} screenshot"></a>`;
        }).join('');

        return `<li>
          <div class="step-head"><span class="badge ${this.escapeHtml(step.status)}">${this.escapeHtml(step.status)}</span><strong>${this.escapeHtml(step.title)}</strong><small>${(step.duration / 1000).toFixed(2)}s</small></div>
          ${screenshotLinks ? `<div class="step-attachments">${screenshotLinks}</div>` : ''}
          ${step.error ? `<pre>${this.escapeHtml(step.error)}</pre>` : ''}
        </li>`;
      }).join('');

      const screenshots = test.attachments.filter((attachment) =>
        attachment.contentType.startsWith('image/') && attachment.name.includes(' | screenshot'),
      );
      const screenshotCell = screenshots.length
        ? screenshots.map((attachment, screenshotIndex) => {
            const href = pathToFileURL(path.resolve(attachment.path)).href;
            return `<a class="screen-link" href="${href}" target="_blank">${screenshots.length === 1 ? 'View' : `View ${screenshotIndex + 1}`}</a>`;
          }).join('')
        : '<span class="muted">N/A</span>';

      return `<tr data-status="${this.escapeHtml(test.status)}">
        <td class="row-number">${index + 1}</td>
        <td><span class="badge ${this.escapeHtml(test.status)}">${this.escapeHtml(test.status)}</span></td>
        <td><div class="test-name">${this.escapeHtml(test.title.split(' › ').pop() ?? test.title)}</div><div class="test-file">${this.escapeHtml(test.file)}</div></td>
        <td><span class="browser">chromium</span></td>
        <td><span class="tag">TTA</span></td>
        <td>${(test.duration / 1000).toFixed(2)}s</td>
        <td>${test.retry}</td>
        <td>${screenshotCell}</td>
        <td><details><summary>Steps (${test.steps.length})</summary><ol class="step-list">${stepRows || '<li>No step details</li>'}</ol>${test.error ? `<pre>${this.escapeHtml(test.error)}</pre>` : ''}</details></td>
      </tr>`;
    }).join('\n');
    const generatedAt = endedAt.toLocaleString();

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Playwright Test Report</title>
  <style>
    :root { font-family: Arial, Helvetica, sans-serif; color: #1f2d3d; background: #edf3f1; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #edf3f1; }
    header { background: linear-gradient(135deg, #087f83, #0b5d72); color: white; text-align: center; padding: 22px 20px 18px; }
    header h1 { margin: 0 0 4px; font-size: 22px; }
    header p { margin: 0; color: #d7eceb; font-size: 12px; }
    main { max-width: 1380px; margin: 18px auto 40px; padding: 0 18px; }
    .summary { display: grid; grid-template-columns: repeat(6, minmax(130px, 1fr)); gap: 16px; margin-bottom: 18px; }
    .summary div { min-height: 92px; background: white; border: 1px solid #dde7e3; border-left: 4px solid #18a77a; border-radius: 10px; padding: 17px 18px; box-shadow: 0 2px 8px rgba(27,70,60,.05); }
    .summary div.failed-card { border-left-color: #e35d55; }
    .summary strong { display: block; font-size: 26px; line-height: 1.1; }
    .summary span { display: block; margin-top: 8px; color: #748078; font-size: 11px; text-transform: uppercase; }
    .environment { display: flex; flex-wrap: wrap; gap: 8px 18px; color: #59665f; background: white; border-radius: 8px; padding: 10px 12px; margin-bottom: 12px; font-size: 11px; }
    .environment strong { color: #1d604f; }
    .tabs { display: flex; gap: 8px; margin: 12px 0; }
    .tab { border: 0; background: #dde7e3; color: #59665f; border-radius: 7px; padding: 9px 14px; font-size: 12px; cursor: pointer; }
    .tab.active { background: #087f83; color: white; }
    .filters { display: flex; align-items: center; gap: 14px; margin: 12px 0; color: #65736b; font-size: 12px; }
    .filters input { margin-right: 5px; }
    .search { margin-left: auto; width: 220px; padding: 8px 10px; border: 1px solid #cad7d2; border-radius: 5px; }
    .table-wrap { overflow-x: auto; background: white; border: 1px solid #dde7e3; border-radius: 4px; }
    table { width: 100%; min-width: 1120px; border-collapse: collapse; }
    th { padding: 11px 10px; background: #16343b; color: white; font-size: 10px; text-align: left; text-transform: uppercase; }
    td { padding: 10px; border-bottom: 1px solid #edf1ef; font-size: 12px; vertical-align: top; }
    tr:last-child td { border-bottom: 0; }
    .row-number { width: 42px; color: #7a8680; }
    .test-name { font-weight: 700; color: #263d4a; }
    .test-file { margin-top: 4px; color: #84918b; font-size: 10px; }
    .badge { display: inline-block; border-radius: 12px; padding: 4px 9px; color: #216348; background: #dff3e7; font-size: 10px; font-weight: 700; text-transform: lowercase; }
    .badge.failed, .badge.timedOut { color: #9e352d; background: #fde7e4; }
    .badge.skipped, .badge.interrupted { color: #71674f; background: #f1eddc; }
    .browser { background: #f1f5ff; color: #52699a; border: 1px solid #dae3f5; border-radius: 10px; padding: 3px 8px; }
    .tag { background: #daf1ec; color: #1c7467; border-radius: 10px; padding: 3px 8px; }
    .screen-link { display: inline-block; margin-right: 5px; color: #087f83; font-weight: 700; text-decoration: none; }
    .muted { color: #9aa49f; }
    details summary { color: #087f83; cursor: pointer; font-weight: 700; }
    .step-list { margin: 10px 0 0; padding-left: 20px; }
    .step-list li { margin: 10px 0; }
    .step-head { display: flex; align-items: center; gap: 8px; }
    .step-head small { color: #84918b; }
    .step-image { display: block; width: 420px; max-width: 100%; margin-top: 8px; border: 1px solid #dce5e0; border-radius: 5px; }
    pre { max-width: 520px; overflow: auto; white-space: pre-wrap; color: #8a3a31; background: #fff2ef; padding: 8px; }
    footer { text-align: center; color: #77827d; padding: 18px; font-size: 11px; }
    .ai-panel { background: white; border: 1px solid #dde7e3; border-radius: 8px; padding: 18px; margin-bottom: 12px; }
    .ai-panel h2 { margin: 0 0 14px; color: #1d604f; font-size: 16px; }
    .ai-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .ai-grid div { padding: 14px; border-radius: 7px; background: #edf7f4; }
    .ai-grid strong { display: block; font-size: 22px; }
    .ai-grid span { color: #748078; font-size: 11px; }
    @media (max-width: 900px) { .summary { grid-template-columns: repeat(2, 1fr); } .search { width: 180px; } }
  </style>
</head>
<body>
  <header>
    <h1>TTA Automation Report</h1>
    <p>The Testing Academy · Playwright Framework</p>
  </header>
  <main>
    <section class="summary" aria-label="Test summary">
      <div><strong>${this.tests.length}</strong><span>Total tests</span></div>
      <div><strong>${passedCount}</strong><span>Passed</span></div>
      <div class="failed-card"><strong>${counts.failed ?? 0}</strong><span>Failed</span></div>
      <div><strong>${counts.skipped ?? 0}</strong><span>Skipped</span></div>
      <div><strong>${passRate}%</strong><span>Pass rate</span></div>
      <div><strong>${(totalDuration / 1000).toFixed(1)}s</strong><span>Duration</span></div>
    </section>

    <section class="environment">
      <span><strong>ENVIRONMENT</strong> Chrome</span>
      <span><strong>BROWSER</strong> Chromium</span>
      <span><strong>PLATFORM</strong> Mac</span>
      <span><strong>WORKERS</strong> ${this.tests.length}</span>
      <span><strong>STARTED</strong> ${this.escapeHtml(this.startedAt.toLocaleString())}</span>
      <span><strong>STATUS</strong> ${counts.failed ? 'Failed' : 'Passed'}</span>
    </section>

    <nav class="tabs">
      <button class="tab active" data-view="all">Test Results</button>
      <button class="tab" data-view="all">All Data</button>
      <button class="tab" data-view="passed">Passed (${passedCount})</button>
      <button class="tab" data-view="failed">Failed (${counts.failed ?? 0})</button>
      <button class="tab" data-view="ai-data">AI Data</button>
      <button class="tab" data-view="ai-verdict">AI Verdict</button>
      <button class="tab" data-view="screenshots">Screenshot</button>
    </nav>

    <section id="aiDataPanel" class="ai-panel" hidden>
      <h2>AI Data</h2>
      <div class="ai-grid">
        <div><strong>${passRate}%</strong><span>Current pass confidence</span></div>
        <div><strong>${counts.failed ?? 0}</strong><span>Failures detected</span></div>
        <div><strong>${this.tests.length}</strong><span>Total test cases</span></div>
      </div>
    </section>

    <section id="aiVerdictPanel" class="ai-panel" hidden>
      <h2>AI Verdict</h2>
      <p>${counts.failed ? 'The suite needs attention. Review the failed step and captured screenshots to identify the root cause.' : 'The suite passed successfully. No immediate failure pattern was detected.'}</p>
    </section>

    <section id="screenshotsPanel" class="ai-panel" hidden>
      <h2>Screenshots</h2>
      <p>Open each screenshot from the Screenshot column or expand a test step to view its captured images.</p>
    </section>

    <div class="filters">
      <label><input type="checkbox" id="priority"> Priority</label>
      <label><input type="checkbox" id="browserFilter"> Browser</label>
      <label><input type="checkbox" id="chromeFilter"> Chromium</label>
      <input id="search" class="search" type="search" placeholder="Search tests">
    </div>

    <div class="table-wrap">
      <table>
        <thead><tr><th>#</th><th>Status</th><th>Test name</th><th>Browser</th><th>Tag</th><th>Duration</th><th>Retry</th><th>Screenshot</th><th>Steps</th></tr></thead>
        <tbody id="results">${rows || '<tr><td colspan="9">No tests ran.</td></tr>'}</tbody>
      </table>
    </div>
  </main>
  <footer>Built with Playwright · TTA Automation Report</footer>
  <script>
    const search = document.querySelector('#search');
    let activeStatus = 'all';

    function applyFilters() {
      const query = search.value.toLowerCase();
      document.querySelectorAll('#results tr').forEach((row) => {
        const statusMatches = activeStatus === 'all' || row.dataset.status === activeStatus;
        const searchMatches = row.textContent.toLowerCase().includes(query);
        row.hidden = !(statusMatches && searchMatches);
      });
    }

    function showView(view) {
      document.querySelector('#aiDataPanel').hidden = view !== 'ai-data';
      document.querySelector('#aiVerdictPanel').hidden = view !== 'ai-verdict';
      document.querySelector('#screenshotsPanel').hidden = view !== 'screenshots';
      const tableView = ['all', 'passed', 'failed'].includes(view);
      document.querySelector('.table-wrap').hidden = !tableView;
      document.querySelector('.filters').hidden = !tableView;
    }

    search.addEventListener('input', applyFilters);
    document.querySelectorAll('.tab').forEach((button) => {
      button.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach((tab) => tab.classList.remove('active'));
        button.classList.add('active');
        activeStatus = button.dataset.view;
        showView(activeStatus);
        applyFilters();
      });
    });
  </script>
</body>
</html>`;

    fs.mkdirSync(path.dirname(this.outputFile), { recursive: true });
    fs.writeFileSync(this.outputFile, html, 'utf8');
    console.log(`Custom HTML report generated: ${this.outputFile}`);
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };
      return entities[character];
    });
  }
}

export default CustomReporter;