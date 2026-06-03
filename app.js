// ============================================
// MBTI 测试主应用逻辑
// ============================================

// ========== 密码锁 ==========
(function() {
    // 页面加载时检查是否已解锁（sessionStorage 在关闭浏览器后失效）
    if (sessionStorage.getItem('mbti_unlocked') === 'true') {
        document.getElementById('passwordPage').classList.remove('active');
        document.getElementById('welcomePage').classList.add('active');
    }
})();

function togglePassword() {
    const input = document.getElementById('passwordInput');
    const toggle = document.getElementById('passwordToggle');
    if (input.type === 'password') {
        input.type = 'text';
        toggle.textContent = '🙈';
    } else {
        input.type = 'password';
        toggle.textContent = '👁️';
    }
}

function checkPassword() {
    const input = document.getElementById('passwordInput');
    const errorEl = document.getElementById('passwordError');
    const entered = input.value.trim();

    if (!entered) {
        errorEl.textContent = '请输入密码';
        input.classList.add('error');
        setTimeout(() => input.classList.remove('error'), 500);
        return;
    }

    // 验证密码
    if (entered === 'kj19124mjw') {
        // 解锁成功
        sessionStorage.setItem('mbti_unlocked', 'true');
        document.getElementById('passwordPage').classList.remove('active');
        document.getElementById('welcomePage').classList.add('active');
        errorEl.textContent = '';
    } else {
        errorEl.textContent = '❌ 密码错误，请重试';
        input.classList.add('error');
        input.value = '';
        input.focus();
        setTimeout(() => input.classList.remove('error'), 500);
    }
}

const TOTAL_QUESTIONS = QUESTIONS.length;
let currentIndex = 0;
let answers = {};        // { questionId: score }  score: -2,-1,0,1,2
let shuffledIndices = []; // 打乱后的题目索引

// ========== 题目选项 ==========
const OPTIONS = [
    { score: 2,  label: "非常同意", dotClass: "dot-agree",    icon: "✓✓" },
    { score: 1,  label: "同意",     dotClass: "dot-slightly",  icon: "✓" },
    { score: 0,  label: "中立",     dotClass: "dot-neutral",   icon: "—" },
    { score: -1, label: "不同意",   dotClass: "dot-disagree",  icon: "✗" },
    { score: -2, label: "非常不同意",dotClass: "dot-strongly",  icon: "✗✗" }
];

// ========== 开始测试 ==========
function startTest() {
    currentIndex = 0;
    answers = {};
    // 随机打乱题目顺序
    shuffledIndices = shuffleArray([...Array(TOTAL_QUESTIONS).keys()]);

    document.getElementById('welcomePage').classList.remove('active');
    document.getElementById('testPage').classList.add('active');
    document.getElementById('resultPage').classList.remove('active');

    renderQuestion();
    // 滚动到测试卡片位置
    document.getElementById('questionCard').scrollIntoView({ behavior: 'smooth', block: 'center' });

    // 监听滚动以改变header样式
    window.addEventListener('scroll', handleScroll);
}

function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function handleScroll() {
    const header = document.getElementById('testHeader');
    if (header && window.scrollY > 10) {
        header.classList.add('scrolled');
    } else if (header) {
        header.classList.remove('scrolled');
    }
}

// ========== 渲染题目 ==========
function renderQuestion() {
    const qIdx = shuffledIndices[currentIndex];
    const q = QUESTIONS[qIdx];

    document.getElementById('questionNumber').textContent = `问题 ${currentIndex + 1} / ${TOTAL_QUESTIONS}`;
    document.getElementById('questionText').textContent = q.text;
    document.getElementById('progressText').textContent = `第 ${currentIndex + 1} / ${TOTAL_QUESTIONS} 题`;
    const pct = Math.round(((currentIndex) / TOTAL_QUESTIONS) * 100);
    document.getElementById('progressPercent').textContent = `${pct}%`;
    document.getElementById('progressFill').style.width = `${pct}%`;

    // 渲染选项
    const optionsGroup = document.getElementById('optionsGroup');
    optionsGroup.innerHTML = '';

    OPTIONS.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        if (answers[q.id] === opt.score) {
            btn.classList.add('selected');
        }
        btn.innerHTML = `
            <span class="option-dot ${opt.dotClass}">${opt.icon}</span>
            <span>${opt.label}</span>
        `;
        btn.onclick = () => selectOption(q.id, opt.score);
        optionsGroup.appendChild(btn);
    });

    // 更新导航按钮
    updateNavButtons();
}

function selectOption(qId, score) {
    answers[qId] = score;
    // 更新选项样式
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    const idx = OPTIONS.findIndex(o => o.score === score);
    if (idx >= 0) {
        document.querySelectorAll('.option-btn')[idx].classList.add('selected');
    }
    // 启用下一题按钮
    const btnNext = document.getElementById('btnNext');
    btnNext.disabled = false;
    btnNext.style.opacity = '1';
    btnNext.style.cursor = 'pointer';
    // 0.6秒后自动跳转下一题
    setTimeout(() => {
        if (currentIndex === shuffledIndices.findIndex(i => QUESTIONS[i].id === qId)) {
            nextQuestion();
        }
    }, 600);
}

function updateNavButtons() {
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');

    btnPrev.style.visibility = currentIndex > 0 ? 'visible' : 'hidden';

    if (currentIndex >= TOTAL_QUESTIONS - 1) {
        btnNext.textContent = '查看结果 →';
    } else {
        btnNext.textContent = '下一题 →';
    }

    // 检查当前题是否已作答，未作答则禁用按钮
    const qIdx = shuffledIndices[currentIndex];
    const q = QUESTIONS[qIdx];
    if (answers[q.id] !== undefined) {
        btnNext.disabled = false;
        btnNext.style.opacity = '1';
        btnNext.style.cursor = 'pointer';
    } else {
        btnNext.disabled = true;
        btnNext.style.opacity = '0.5';
        btnNext.style.cursor = 'not-allowed';
    }
}

// ========== 导航 ==========
function nextQuestion() {
    // 校验当前题是否已作答
    const qIdx = shuffledIndices[currentIndex];
    const q = QUESTIONS[qIdx];
    if (answers[q.id] === undefined) {
        showToast('请先选择你的答案再继续');
        shakeElement(document.getElementById('questionCard'));
        return;
    }

    if (currentIndex < TOTAL_QUESTIONS - 1) {
        currentIndex++;
        renderQuestion();
        document.getElementById('questionCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
        // 检查是否全部答完
        const unanswered = TOTAL_QUESTIONS - Object.keys(answers).length;
        if (unanswered > 0) {
            if (!confirm(`还有 ${unanswered} 道题未作答，是否确认提交？`)) {
                return;
            }
        }
        showResults();
    }
}

function prevQuestion() {
    if (currentIndex > 0) {
        currentIndex--;
        renderQuestion();
        document.getElementById('questionCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// ========== 键盘操作 ==========
document.addEventListener('keydown', (e) => {
    const testActive = document.getElementById('testPage').classList.contains('active');
    if (!testActive) return;

    switch(e.key) {
        case '1': selectOptionByIndex(0); break;
        case '2': selectOptionByIndex(1); break;
        case '3': selectOptionByIndex(2); break;
        case '4': selectOptionByIndex(3); break;
        case '5': selectOptionByIndex(4); break;
        case 'ArrowRight':
        case 'Enter':
            e.preventDefault();
            nextQuestion();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            prevQuestion();
            break;
    }
});

function selectOptionByIndex(idx) {
    const q = QUESTIONS[shuffledIndices[currentIndex]];
    if (idx < OPTIONS.length) {
        selectOption(q.id, OPTIONS[idx].score);
    }
}

// ============================================
// 计算分数
// ============================================
function calculateScores() {
    // 初始化维度分数
    let dimScores = { EI: 0, SN: 0, TF: 0, JP: 0 };
    // 初始化八维分数
    let funcScores = { Ni:0, Ne:0, Si:0, Se:0, Ti:0, Te:0, Fi:0, Fe:0 };
    // 每维度/每功能的问题数
    let dimCounts = { EI: 0, SN: 0, TF: 0, JP: 0 };
    let funcCounts = { Ni:0, Ne:0, Si:0, Se:0, Ti:0, Te:0, Fi:0, Fe:0 };

    QUESTIONS.forEach(q => {
        const rawScore = answers[q.id] || 0;
        // 维度分数: rawScore * direction → 正值=右侧(E/N/F/J), 负值=左侧(I/S/T/P)
        const dimScore = rawScore * q.direction;
        dimScores[q.dimension] += dimScore;
        dimCounts[q.dimension]++;

        // 功能分数: rawScore * direction → 正值=该功能突出
        const funcScore = rawScore * q.direction;
        funcScores[q.func] += funcScore;
        funcCounts[q.func]++;
    });

    // 标准化为百分比 (0~100)
    // 每个维度满分 = 题数 * 2，最小 = 题数 * (-2)
    let normalizedDims = {};
    for (let dim of ['EI','SN','TF','JP']) {
        const maxPossible = dimCounts[dim] * 2;
        const minPossible = -maxPossible;
        // 映射到 0~100: 50 为中性点
        const raw = dimScores[dim];
        const pct = 50 + (raw / maxPossible) * 50;
        normalizedDims[dim] = Math.max(0, Math.min(100, Math.round(pct)));
    }

    // 标准化功能分数为 0~100
    let normalizedFuncs = {};
    for (let f of ['Ni','Ne','Si','Se','Ti','Te','Fi','Fe']) {
        const maxPossible = funcCounts[f] * 2 || 1;
        const raw = funcScores[f];
        const pct = 50 + (raw / maxPossible) * 50;
        normalizedFuncs[f] = Math.max(0, Math.min(100, Math.round(pct)));
    }

    return { dimScores: normalizedDims, funcScores: normalizedFuncs };
}

// ========== 确定 MBTI 类型 ==========
function determineType(dimScores) {
    const E_I = dimScores.EI >= 50 ? 'E' : 'I';
    const S_N = dimScores.SN >= 50 ? 'N' : 'S';
    const T_F = dimScores.TF >= 50 ? 'F' : 'T';
    const J_P = dimScores.JP >= 50 ? 'J' : 'P';
    return E_I + S_N + T_F + J_P;
}

// ========== 子维度计算 ==========
function calculateSubDimensions() {
    let subScores = {};
    let subCounts = {};

    QUESTIONS.forEach(q => {
        if (!q.subdim) return;
        const rawScore = answers[q.id] || 0;
        const adjusted = rawScore * q.direction;
        subScores[q.subdim] = (subScores[q.subdim] || 0) + adjusted;
        subCounts[q.subdim] = (subCounts[q.subdim] || 0) + 1;
    });

    // 标准化为 0~100 (50为中性)
    let normalized = {};
    for (let key of Object.keys(subScores)) {
        const maxPossible = subCounts[key] * 2;
        const raw = subScores[key];
        const pct = 50 + (raw / maxPossible) * 50;
        normalized[key] = Math.max(0, Math.min(100, Math.round(pct)));
    }
    return normalized;
}

// ============================================
// 显示结果
// ============================================
function showResults() {
    const { dimScores, funcScores } = calculateScores();
    const subScores = calculateSubDimensions();
    const mbtiType = determineType(dimScores);

    document.getElementById('testPage').classList.remove('active');
    document.getElementById('resultPage').classList.add('active');
    window.removeEventListener('scroll', handleScroll);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    renderHero(mbtiType);
    renderDimensions(dimScores, mbtiType);
    renderSubDimensions(subScores, mbtiType);
    renderCognitiveFunctions(funcScores, mbtiType);
    renderPersonality(mbtiType);
    renderCareerReport(mbtiType);

    // 延迟渲染动画
    setTimeout(() => {
        animateDimensionBars();
        animateFunctionBars();
        animateSubdimBars();
    }, 300);
}

// ========== 渲染结果 Hero ==========
function renderHero(mbtiType) {
    const data = TYPE_DATA[mbtiType];
    const hero = document.getElementById('resultHero');
    hero.innerHTML = `
        <div class="result-type-badge" style="background:${data.color}; box-shadow: 0 12px 40px ${data.color}44;">
            ${mbtiType}
        </div>
        <div class="result-type-name">${data.emoji} ${data.name} · ${data.category}</div>
        <div class="result-type-nickname">"${data.nickname}"</div>
    `;
}

// ========== 渲染四维条形图 ==========
function renderDimensions(dimScores, mbtiType) {
    const dims = [
        { dim: 'EI', left: '外向 (E)', right: '内向 (I)', color: '#FD79A8', color2: '#6C5CE7' },
        { dim: 'SN', left: '直觉 (N)', right: '实感 (S)', color: '#00B894', color2: '#0984E3' },
        { dim: 'TF', left: '情感 (F)', right: '思考 (T)', color: '#E17055', color2: '#636E72' },
        { dim: 'JP', left: '判断 (J)', right: '感知 (P)', color: '#6C5CE7', color2: '#FDCB6E' }
    ];

    let html = '<h3>📊 维度分析</h3>';

    dims.forEach(d => {
        const score = dimScores[d.dim];
        const leftPct = score;
        const rightPct = 100 - score;
        const markerPos = score;
        const chosen = score >= 50 ? d.left : d.right;

        html += `
            <div class="dimension-bar">
                <div class="dimension-labels">
                    <span style="color:${d.color}; font-weight: ${score >= 50 ? '700' : '400'}">${d.left}</span>
                    <span style="color:${d.color2}; font-weight: ${score < 50 ? '700' : '400'}">${d.right}</span>
                </div>
                <div class="dimension-track">
                    <div class="dimension-fill-left" data-width="${leftPct}" style="background:${d.color};width:0"></div>
                    <div class="dimension-fill-right" data-width="${rightPct}" style="background:${d.color2};width:0"></div>
                    <div class="dimension-marker" data-pos="${markerPos}" style="left:0"></div>
                </div>
                <div class="dimension-percent">
                    <span>${leftPct}%</span>
                    <span style="color: var(--primary); font-weight:700">→ ${chosen}</span>
                    <span>${rightPct}%</span>
                </div>
            </div>
        `;
    });

    document.getElementById('dimensionSection').innerHTML = html;
}

// ========== 荣格八维渲染 ==========
function renderCognitiveFunctions(funcScores, mbtiType) {
    const stack = THEORETICAL_STACKS[mbtiType];
    const stackOrder = [stack.dominant, stack.auxiliary, stack.tertiary, stack.inferior];

    // 排序功能分数从高到低
    const sorted = Object.entries(funcScores).sort((a, b) => b[1] - a[1]);

    const isDominant = (func) => func === stack.dominant;
    const isAuxiliary = (func) => func === stack.auxiliary;
    const isTertiary = (func) => func === stack.tertiary;
    const isInferior = (func) => func === stack.inferior;

    let barsHtml = sorted.map(([func, score]) => {
        let fillClass = '';
        if (isDominant(func)) fillClass = 'dominant';
        else if (isAuxiliary(func)) fillClass = 'auxiliary';
        else if (isTertiary(func)) fillClass = 'tertiary';
        else if (isInferior(func)) fillClass = 'inferior';

        return `
            <div class="function-bar-item">
                <span class="function-label" style="color:${FUNC_COLORS[func]}">${func}</span>
                <span class="function-name">${COGNITIVE_DESC[func].name}</span>
                <div class="function-track-wrap">
                    <div class="function-fill ${fillClass}" data-width="${score}" style="width:0"></div>
                </div>
                <span class="function-score">${score}</span>
            </div>
        `;
    }).join('');

    // 理论功能栈
    let stackHtml = stackOrder.map((func, i) => {
        const badges = ['badge-dom', 'badge-aux', 'badge-ter', 'badge-inf'];
        const labels = ['主导功能', '辅助功能', '第三功能', '劣势功能'];
        const actualScore = funcScores[func];
        return `
            <div class="stack-item">
                <span class="stack-badge ${badges[i]}">${labels[i]}</span>
                <strong>${func}</strong>
                <span>${COGNITIVE_DESC[func].name}</span>
                <span style="color:${FUNC_COLORS[func]};font-weight:700;margin-left:auto;">得分: ${actualScore}</span>
            </div>
        `;
    }).join('');

    const highFunc = sorted[0][0];
    const lowFunc = sorted[7][0];

    document.getElementById('cognitiveSection').innerHTML = `
        <h3>🧩 荣格八维 认知功能分析</h3>
        <p class="desc">基于你的答题数据，以下是你八大认知功能的得分分布。颜色标识对应你的人格类型（${mbtiType}）的理论功能栈。</p>
        <div class="function-bars">${barsHtml}</div>
        <div class="function-stack-info">
            <h4>${mbtiType} 理论功能栈</h4>
            ${stackHtml}
            <p style="margin-top:12px; font-size:0.85em; color:var(--text-light);">
                💡 <strong>${highFunc}（${COGNITIVE_DESC[highFunc].name}）</strong>是你得分最高的功能：${COGNITIVE_DESC[highFunc].highDesc}<br>
                📌 <strong>${lowFunc}（${COGNITIVE_DESC[lowFunc].name}）</strong>是你得分最低的功能：${COGNITIVE_DESC[lowFunc].lowDesc}
            </p>
        </div>
    `;
}

// ========== 性格描述 ==========
function renderPersonality(mbtiType) {
    const data = TYPE_DATA[mbtiType];

    const tagsHtml = [data.type, data.name, data.category].map(t =>
        `<span class="trait-tag">${t}</span>`
    ).join('');

    const strengthsHtml = data.strengths.map(s =>
        `<li>${s}</li>`
    ).join('');

    const weaknessesHtml = data.weaknesses.map(w =>
        `<li>${w}</li>`
    ).join('');

    document.getElementById('personalitySection').innerHTML = `
        <h3>📝 ${data.type} 性格画像</h3>
        <div class="trait-tags">${tagsHtml}</div>
        <p><strong>整体描述：</strong>${data.overview}</p>
        <h4 style="margin-top:16px;color:#00B894;">✅ 核心优势</h4>
        <ul style="padding-left:20px;color:var(--text-light);line-height:2;">
            ${strengthsHtml}
        </ul>
        <h4 style="margin-top:16px;color:#E17055;">⚠️ 成长空间</h4>
        <ul style="padding-left:20px;color:var(--text-light);line-height:2;">
            ${weaknessesHtml}
        </ul>
        <h4 style="margin-top:16px;color:var(--primary);">💼 职业倾向</h4>
        <p style="color:var(--text-light);">${data.career}</p>
        <h4 style="margin-top:16px;color:var(--accent);">💕 人际关系</h4>
        <p style="color:var(--text-light);">${data.relationships}</p>
        <h4 style="margin-top:16px;color:#FDCB6E;">🌱 成长建议</h4>
        <p style="color:var(--text-light);">${data.growth}</p>
    `;
}

// ========== 子维度分析渲染 ==========
function renderSubDimensions(subScores, mbtiType) {
    const dimGroups = [
        { label: '外向-内向 (E-I) 子维度', key: 'EI', color: '#6C5CE7', icon: '🗣️' },
        { label: '直觉-实感 (N-S) 子维度', key: 'SN', color: '#00B894', icon: '💭' },
        { label: '思考-情感 (T-F) 子维度', key: 'TF', color: '#E17055', icon: '⚖️' },
        { label: '判断-感知 (J-P) 子维度', key: 'JP', color: '#0984E3', icon: '📋' }
    ];

    let html = '<h3>🔬 子维度深度分析</h3>';
    html += '<p class="desc">以下20个子维度从更精细的层面揭示你的性格偏好。分数越高越偏向右侧特质（E/N/F/J）。</p>';

    dimGroups.forEach(group => {
        const items = Object.entries(SUBDIMENSIONS).filter(([k, v]) => v.dim === group.key);
        html += `<div class="subdim-group">
            <h4 class="subdim-group-title"><span>${group.icon}</span> ${group.label}</h4>
            <div class="subdim-grid">`;

        items.forEach(([key, info]) => {
            const score = subScores[key] || 50;
            let barColor;
            if (score >= 70) barColor = group.color;
            else if (score >= 50) barColor = group.color + '88';
            else barColor = '#B2BEC3';
            html += `
                <div class="subdim-item">
                    <div class="subdim-header">
                        <span class="subdim-name">${key}</span>
                        <span class="subdim-score" style="color:${barColor}">${score}分</span>
                    </div>
                    <div class="subdim-track">
                        <div class="subdim-fill" data-width="${score}" style="width:0;background:${barColor}"></div>
                    </div>
                    <div class="subdim-desc">${info.desc}</div>
                </div>`;
        });

        html += `</div></div>`;
    });

    document.getElementById('subdimSection').innerHTML = html;
}

// ========== 职业发展报告渲染 ==========
function renderCareerReport(mbtiType) {
    const cd = CAREER_DATA[mbtiType];
    if (!cd) return;

    const fieldsHtml = cd.topFields.map(f => `<span class="career-tag">${f}</span>`).join('');

    document.getElementById('careerSection').innerHTML = `
        <h3>💼 职业发展报告</h3>
        
        <div class="career-block">
            <h4><span>🏆</span> 推荐职业方向</h4>
            <div class="career-tags">${fieldsHtml}</div>
        </div>

        <div class="career-grid">
            <div class="career-block">
                <h4><span>🏢</span> 理想工作环境</h4>
                <p>${cd.workStyle}</p>
            </div>
            <div class="career-block">
                <h4><span>👥</span> 团队角色</h4>
                <p>${cd.teamRole}</p>
            </div>
        </div>

        <div class="career-block">
            <h4><span>🚀</span> 职业发展路径</h4>
            <p>${cd.devPath}</p>
        </div>

        <div class="career-block highlight">
            <h4><span>💰</span> 薪资谈判风格</h4>
            <p>${cd.salary}</p>
        </div>
    `;
}

function animateSubdimBars() {
    document.querySelectorAll('.subdim-fill').forEach(el => {
        el.style.width = el.dataset.width + '%';
    });
}

// ========== 动画 ==========
function animateDimensionBars() {
    document.querySelectorAll('.dimension-fill-left').forEach(el => {
        el.style.width = el.dataset.width + '%';
    });
    document.querySelectorAll('.dimension-fill-right').forEach(el => {
        el.style.width = el.dataset.width + '%';
    });
    document.querySelectorAll('.dimension-marker').forEach(el => {
        el.style.left = el.dataset.pos + '%';
    });
}

function animateFunctionBars() {
    document.querySelectorAll('.function-fill').forEach(el => {
        el.style.width = el.dataset.width + '%';
    });
}

// ========== 提示与动画 ==========
function showToast(msg) {
    // 移除已有toast
    const existing = document.querySelector('.toast-msg');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.textContent = msg;
    document.body.appendChild(toast);

    // 触发动画
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

function shakeElement(el) {
    el.style.animation = 'none';
    el.offsetHeight; // 触发回流
    el.style.animation = 'shake 0.5s ease';
    setTimeout(() => {
        el.style.animation = '';
    }, 500);
}

// ========== 重新测试 ==========
function restartTest() {
    document.getElementById('resultPage').classList.remove('active');
    document.getElementById('testPage').classList.remove('active');
    document.getElementById('welcomePage').classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    currentIndex = 0;
    answers = {};
}

// ========== 页面初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
    // 确保欢迎页显示
    document.getElementById('welcomePage').classList.add('active');
});
