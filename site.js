const researchSteps = {
  'step-propose': ['Propose', '从现有证据提出可检验的假设', '设定固定训练预算，提出一个具体假设。例如，用稀疏查表给模型补充短距离词元组合，能否在相同训练时间下降低损失？'],
  'step-implement': ['Implement', '把假设写成可运行的改动', '以独立候选版本实现改动，保留原训练配方作为对照，让后续实验可以重跑、比较或合并。'],
  'step-experiment': ['Experiment', '在匹配的预算下运行实验', '记录 GPU、训练时间、验证指标和候选版本。多个分支可以并行探索架构、优化器或底层实现。'],
  'step-validate': ['Validate', '复测候选并排除评测投机', '用多次运行检查结果能否重现，检查候选是否遵守任务和数值约束，再判断分数变化是否来自真实改进。'],
  'step-learn': ['Learn', '保留改动、失败和验证条件', '保存哪些变化有效、在哪些条件下有效，以及哪些方向已失败。后续分支可以查阅这些经验。'],
  'step-iterate': ['Iterate', '从有效分支中选择或组合改动', '保留通过验证的候选，尝试组合不同分支的收益，并对组合版本重新进行实验与验证。'],
};

const benchmarks = {
  'bench-chat': {
    prior: '社区对照',
    before: '0.9372',
    after: '0.9109',
    unit: '验证 BPB · 越低越好',
    note: '在单张 B200 上训练 5 分钟，比较验证集上每字节的预测损失。两项数值来自团队对公开方案和候选方案的复测。',
    link: 'https://github.com/recursive-org/first-steps-toward-automated-ai-research/tree/main/nanochat_autoresearch',
  },
  'bench-gpt': {
    prior: '当时公开记录',
    before: '79.7',
    after: '77.5',
    unit: '秒 · 越短越好',
    note: '在 8 张 H100 上达到 3.28 验证损失。这里是文章摘要口径，开源记录另列 80.61 秒与 77.34 秒的同机对照。',
    link: 'https://github.com/recursive-org/first-steps-toward-automated-ai-research/tree/main/nanoGPT_speedrun',
  },
  'bench-sol': {
    prior: '当时榜单对照',
    before: '0.699',
    after: '0.754',
    unit: '平均 SOL Score · 越高越好',
    note: 'Recursive 报告对 235 个 GPU 算子的结果。与估算上限 1.0 的分数差缩小约 18%，分数按评测公式由延迟换算。',
    link: 'https://github.com/recursive-org/first-steps-toward-automated-ai-research/tree/main/SOL-ExecBench',
  },
};

function enableTabs(selector, render) {
  const group = document.querySelector(selector);
  const buttons = [...group.querySelectorAll('[role="tab"]')];
  const panels = new Set(buttons.map((button) => document.getElementById(button.getAttribute('aria-controls'))));

  function select(button, moveFocus = false) {
    buttons.forEach((candidate) => {
      const selected = candidate === button;
      candidate.setAttribute('aria-selected', String(selected));
      candidate.tabIndex = selected ? 0 : -1;
    });
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    for (const candidate of panels) candidate.hidden = candidate !== panel;
    panel.setAttribute('aria-labelledby', button.id);
    if (render) render(button.id, panel);
    if (moveFocus) button.focus();
  }

  select(buttons.find((button) => button.getAttribute('aria-selected') === 'true') ?? buttons[0]);

  group.addEventListener('click', (event) => {
    const button = event.target.closest('[role="tab"]');
    if (button) select(button);
  });
  group.addEventListener('keydown', (event) => {
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    const targets = {
      ArrowLeft: (index + buttons.length - 1) % buttons.length,
      ArrowRight: (index + 1) % buttons.length,
      Home: 0,
      End: buttons.length - 1,
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    select(buttons[targets[event.key]], true);
  });
}

enableTabs('.rsi-example-tabs');

enableTabs('.loop-tabs', (id, panel) => {
  const [term, title, explanation] = researchSteps[id];
  panel.querySelector('[data-loop-en]').textContent = term;
  panel.querySelector('[data-loop-title]').textContent = title;
  panel.querySelector('[data-loop-copy]').textContent = explanation;
});

enableTabs('.evidence-tabs', (id, panel) => {
  const result = benchmarks[id];
  panel.querySelector('[data-bench-before-label]').textContent = result.prior;
  panel.querySelector('[data-bench-before]').textContent = result.before;
  panel.querySelector('[data-bench-after]').textContent = result.after;
  panel.querySelector('[data-bench-unit]').textContent = result.unit;
  panel.querySelector('[data-bench-note]').textContent = result.note;
  panel.querySelector('[data-bench-link]').href = result.link;
});

const progress = document.querySelector('.progress');
const navigation = [...document.querySelectorAll('.top nav a, .top-source')];
const destinations = navigation.map((link) => document.querySelector(link.hash));
let framePending = false;

function updateReadingPosition() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = 'scaleX(' + (maxScroll > 0 ? window.scrollY / maxScroll : 0) + ')';
  let activeIndex = -1;

  destinations.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) activeIndex = index;
  });
  navigation.forEach((link, index) => {
    if (index === activeIndex) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  framePending = false;
}

function scheduleUpdate() {
  if (!framePending) {
    framePending = true;
    window.requestAnimationFrame(updateReadingPosition);
  }
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('load', scheduleUpdate);
scheduleUpdate();
