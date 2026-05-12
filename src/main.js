const athletes = [
  {
    id: "a1",
    name: "陈雨桐",
    group: "A 组",
    mainStroke: "自由泳",
    mainEvent: "100m 自由泳",
    level: "专项提高",
    age: 14,
    goal: "100m 自由泳进入 1:04",
    weeklyDistance: 14800,
    completion: 92,
    fatigue: "中",
  },
  {
    id: "a2",
    name: "李思远",
    group: "A 组",
    mainStroke: "蛙泳",
    mainEvent: "200m 蛙泳",
    level: "比赛组",
    age: 15,
    goal: "提高后程稳定性",
    weeklyDistance: 13600,
    completion: 84,
    fatigue: "偏高",
  },
  {
    id: "a3",
    name: "周予安",
    group: "B 组",
    mainStroke: "仰泳",
    mainEvent: "100m 仰泳",
    level: "基础强化",
    age: 12,
    goal: "优化转身和出发",
    weeklyDistance: 9200,
    completion: 88,
    fatigue: "低",
  },
];

let selectedAthleteId = athletes[0].id;
let selectedSessionId = "s1";
let calendarFilterAthleteId = "all";
let athletePanelMode = "detail";
let currentYear = 2026;
let currentMonth = 4;

let sessions = [
  {
    id: "s1",
    athleteId: "a1",
    date: "2026-05-10",
    title: "自由泳配速训练",
    type: "耐力",
    intensity: "中高",
    status: "已安排",
    completion: "完成 15/18 组，RPE 7，平均心率 148",
    athleteFeedback: "后两组有点吃力，转身后第一下划水感觉不够连贯。",
    notes: "最后两组保持划频稳定。",
    sets: [
      createSet(8, 50, "自由泳打腿", "1:10", "中", "浮板"),
      createSet(6, 100, "自由泳配速", "1:45", "高", ""),
      createSet(4, 200, "混合泳技术", "4:00", "中", ""),
    ],
  },
  {
    id: "s2",
    athleteId: "a2",
    date: "2026-05-10",
    title: "蛙泳技术与后程",
    type: "技术",
    intensity: "中",
    status: "待反馈",
    completion: "已完成，后程 2 组速度下降明显",
    athleteFeedback: "最后 100m 腿部比较酸，呼吸节奏有点乱。",
    notes: "关注蹬夹水效率。",
    sets: [
      createSet(10, 50, "蛙泳技术", "1:20", "中", ""),
      createSet(5, 100, "蛙泳后程", "2:00", "高", ""),
    ],
  },
  {
    id: "s3",
    athleteId: "a3",
    date: "2026-05-12",
    title: "仰泳转身课",
    type: "技术",
    intensity: "中",
    status: "已安排",
    completion: "未开始",
    athleteFeedback: "",
    notes: "每组后记录转身质量。",
    sets: [
      createSet(12, 25, "仰泳转身", "0:45", "中", ""),
      createSet(6, 50, "仰泳节奏", "1:05", "中", ""),
    ],
  },
];

let testResults = [
  {
    athleteId: "a1",
    date: "2026-05-03",
    event: "100m 自由泳",
    time: "01:05.38",
    pool: "50m",
    notes: "后程较上一轮稳定。",
    score: 65.38,
  },
  {
    athleteId: "a1",
    date: "2026-04-19",
    event: "100m 自由泳",
    time: "01:06.12",
    pool: "50m",
    notes: "前 50m 速度过快。",
    score: 66.12,
  },
  {
    athleteId: "a2",
    date: "2026-05-02",
    event: "200m 蛙泳",
    time: "02:38.20",
    pool: "50m",
    notes: "第三个 50m 需要保持节奏。",
    score: 158.2,
  },
];

function createSet(rounds, distance, item, interval, intensity, equipment = "") {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    rounds,
    distance,
    item,
    interval,
    intensity,
    equipment,
  };
}

function totalDistance(sets) {
  return sets.reduce((sum, item) => sum + Number(item.rounds) * Number(item.distance), 0);
}

function getSelectedAthlete() {
  return athletes.find((athlete) => athlete.id === selectedAthleteId);
}

function getSelectedSession() {
  return (
    sessions.find((session) => session.id === selectedSessionId) ||
    sessions.find((session) => session.athleteId === selectedAthleteId) ||
    sessions[0]
  );
}

function getMonthLabel() {
  return `${currentYear} 年 ${currentMonth + 1} 月`;
}

function setView(viewName) {
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  document.querySelector(`#${viewName}View`).classList.add("active");

  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });

  const titles = {
    dashboard: "教练工作台",
    athletes: "运动员管理",
    calendar: "训练日历",
    tests: "测试成绩",
    ai: "AI 助手",
  };
  document.querySelector("#pageTitle").textContent = titles[viewName];
}

function renderAthleteSelect() {
  const select = document.querySelector("#athleteSelect");
  select.innerHTML = [
    '<option value="all">全部运动员</option>',
    ...athletes.map((athlete) => `<option value="${athlete.id}">${athlete.name} · ${athlete.group}</option>`),
  ].join("");
  select.value = calendarFilterAthleteId;

  const sessionAthlete = document.querySelector("#sessionAthlete");
  sessionAthlete.innerHTML = athletes
    .map((athlete) => `<option value="${athlete.id}">${athlete.name} · ${athlete.group}</option>`)
    .join("");
  sessionAthlete.value = selectedAthleteId;
}

function renderMonthControls() {
  const yearSelect = document.querySelector("#yearSelect");
  const monthSelect = document.querySelector("#monthSelect");

  yearSelect.innerHTML = [2025, 2026, 2027, 2028]
    .map((year) => `<option value="${year}">${year} 年</option>`)
    .join("");
  monthSelect.innerHTML = Array.from({ length: 12 }, (_, index) => {
    return `<option value="${index}">${index + 1} 月</option>`;
  }).join("");

  yearSelect.value = String(currentYear);
  monthSelect.value = String(currentMonth);
  document.querySelector("#calendarTitle").textContent = `${getMonthLabel()}训练安排`;
}

function renderDashboard() {
  const today = "2026-05-10";
  const todaySessions = sessions.filter((session) => session.date === today);
  const weeklyDistance = sessions.reduce((sum, session) => sum + totalDistance(session.sets), 0);

  document.querySelector("#todaySessionCount").textContent = todaySessions.length;
  document.querySelector("#weeklyDistance").textContent = `${weeklyDistance}m`;
  document.querySelector("#todayList").innerHTML = todaySessions.map(renderSessionCard).join("");
}

function renderSessionCard(session) {
  const athlete = athletes.find((item) => item.id === session.athleteId);
  return `
    <article class="session-card">
      <div class="session-card-head">
        <div>
          <h3>${session.title}</h3>
          <p class="muted">${athlete.name} · ${session.type} · ${totalDistance(session.sets)}m</p>
        </div>
        <span class="tag status">${session.status}</span>
      </div>
      <div class="tag-row">
        ${session.sets
          .map((set) => `<span class="tag">${set.rounds} x ${set.distance}m ${set.item} @ ${set.interval}</span>`)
          .join("")}
      </div>
    </article>
  `;
}

function renderAthletes() {
  const keyword = document.querySelector("#athleteSearch").value.trim();
  const visibleAthletes = athletes.filter((athlete) => athlete.name.includes(keyword));
  document.querySelector("#athleteList").innerHTML = visibleAthletes
    .map(
      (athlete) => `
        <button class="athlete-row ${athlete.id === selectedAthleteId ? "active" : ""}" data-athlete-id="${athlete.id}">
          <strong>${athlete.name}</strong>
          <span>${athlete.group} · ${athlete.mainEvent} · ${athlete.level}</span>
        </button>
      `,
    )
    .join("");
  if (athletePanelMode === "create") {
    renderAthleteCreateForm();
  } else {
    renderAthleteDetail();
  }
}

function renderAthleteDetail() {
  const athlete = getSelectedAthlete();
  const athleteSessions = sessions.filter((session) => session.athleteId === athlete.id);
  const distance = athleteSessions.reduce((sum, session) => sum + totalDistance(session.sets), 0);
  document.querySelector("#athleteDetail").innerHTML = `
    <div class="profile-head">
      <div class="row-between">
        <div class="avatar">${athlete.name.slice(0, 1)}</div>
        <div>
          <p class="eyebrow">运动员界面</p>
          <h2>${athlete.name}</h2>
          <p class="muted">${athlete.group} · ${athlete.age} 岁 · ${athlete.mainStroke}</p>
        </div>
      </div>
      <button class="primary-action" data-view-link="calendar">查看训练日历</button>
    </div>
    <div class="detail-grid">
      <div class="detail-card"><span>主项</span><strong>${athlete.mainEvent}</strong></div>
      <div class="detail-card"><span>本周距离</span><strong>${distance || athlete.weeklyDistance}m</strong></div>
      <div class="detail-card"><span>完成率</span><strong>${athlete.completion}%</strong></div>
      <div class="detail-card"><span>疲劳状态</span><strong>${athlete.fatigue}</strong></div>
      <div class="detail-card"><span>阶段目标</span><strong>${athlete.goal}</strong></div>
      <div class="detail-card"><span>训练课</span><strong>${athleteSessions.length} 节</strong></div>
    </div>
    <div class="session-list">
      ${athleteSessions.map(renderSessionCard).join("") || '<p class="muted">暂无训练安排。</p>'}
    </div>
  `;
}

function renderAthleteCreateForm() {
  document.querySelector("#athleteDetail").innerHTML = `
    <div class="panel-header">
      <div>
        <p class="eyebrow">添加运动员</p>
        <h2>新建运动员档案</h2>
      </div>
      <button class="ghost-action" type="button" id="cancelAthleteCreate">返回详情</button>
    </div>
    <form id="athleteForm" class="form-stack">
      <div class="form-grid">
        <label>
          姓名
          <input id="athleteName" required placeholder="例如：林子墨" />
        </label>
        <label>
          年龄
          <input id="athleteAge" type="number" min="4" max="80" value="12" />
        </label>
        <label>
          分组
          <select id="athleteGroup">
            <option>A 组</option>
            <option>B 组</option>
            <option>C 组</option>
            <option>基础班</option>
          </select>
        </label>
        <label>
          主泳姿
          <select id="athleteStroke">
            <option>自由泳</option>
            <option>蛙泳</option>
            <option>仰泳</option>
            <option>蝶泳</option>
            <option>混合泳</option>
          </select>
        </label>
        <label>
          主项
          <input id="athleteEvent" value="100m 自由泳" />
        </label>
        <label>
          当前水平
          <input id="athleteLevel" value="基础强化" />
        </label>
        <label class="full-row">
          阶段目标
          <textarea id="athleteGoal" rows="3">建立稳定训练节奏，完善技术动作。</textarea>
        </label>
      </div>
      <button class="primary-action" type="submit">保存运动员</button>
    </form>
  `;
}

function saveAthlete(event) {
  event.preventDefault();
  const newAthlete = {
    id: crypto.randomUUID ? crypto.randomUUID() : `a${Date.now()}`,
    name: document.querySelector("#athleteName").value.trim(),
    group: document.querySelector("#athleteGroup").value,
    mainStroke: document.querySelector("#athleteStroke").value,
    mainEvent: document.querySelector("#athleteEvent").value.trim(),
    level: document.querySelector("#athleteLevel").value.trim(),
    age: Number(document.querySelector("#athleteAge").value),
    goal: document.querySelector("#athleteGoal").value.trim(),
    weeklyDistance: 0,
    completion: 0,
    fatigue: "未评估",
  };

  if (!newAthlete.name) {
    return;
  }

  athletes.push(newAthlete);
  selectedAthleteId = newAthlete.id;
  calendarFilterAthleteId = newAthlete.id;
  athletePanelMode = "detail";
  renderAll();
}

function renderCalendar() {
  const monthDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOffset = new Date(currentYear, currentMonth, 1).getDay();
  const cells = [];
  for (let i = 0; i < firstDayOffset; i += 1) {
    cells.push('<div class="calendar-cell"></div>');
  }
  for (let day = 1; day <= monthDays; day += 1) {
    const date = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const daySessions = sessions.filter((session) => {
      const matchDate = session.date === date;
      const matchAthlete = calendarFilterAthleteId === "all" || session.athleteId === calendarFilterAthleteId;
      return matchDate && matchAthlete;
    });
    cells.push(`
      <div class="calendar-cell">
        <div class="calendar-day">${day}</div>
        ${daySessions
          .map((session) => {
            const athlete = athletes.find((item) => item.id === session.athleteId);
            const completedClass = session.status === "已完成" ? "completed" : "";
            const activeClass = session.id === selectedSessionId ? "active" : "";
            return `
              <div class="calendar-event-row ${activeClass} ${completedClass}">
                <button class="calendar-event" data-session-id="${session.id}">${athlete.name}</button>
                <button class="calendar-delete" title="删除计划" data-delete-session="${session.id}">×</button>
              </div>
            `;
          })
          .join("")}
      </div>
    `);
  }
  document.querySelector("#calendarGrid").innerHTML = cells.join("");
  renderDayDetail();
}

function renderSetEditor() {
  document.querySelector("#sessionAthlete").value = selectedAthleteId;
  document.querySelector("#sessionTitle").value = "新训练安排";
  document.querySelector("#sessionDate").value = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-10`;
  document.querySelector("#sessionType").value = "技术";
  document.querySelector("#coachNotes").value = "记录本次训练重点和完成反馈。";

  const defaultSets = [
    createSet(8, 50, "技术热身", "1:10", "中", ""),
    createSet(6, 100, "专项训练", "1:45", "中", ""),
  ];

  document.querySelector("#setTable").innerHTML = defaultSets
    .map(
      (set) => `
      <div class="set-row" data-set-id="${set.id}">
        <input class="set-rounds" type="number" min="1" value="${set.rounds}" aria-label="组数" />
        <input class="set-distance" type="number" min="1" value="${set.distance}" aria-label="距离" />
        <input class="set-item" value="${set.item}" aria-label="项目" />
        <input class="set-interval" value="${set.interval}" aria-label="包干时间" />
        <select class="set-intensity" aria-label="强度">
          ${["低", "中", "高"].map((level) => `<option ${set.intensity === level ? "selected" : ""}>${level}</option>`).join("")}
        </select>
        <button class="icon-button" type="button" title="删除训练组" data-delete-set="${set.id}">×</button>
      </div>
    `,
    )
    .join("");
}

function renderDayDetail() {
  const detail = document.querySelector("#dayDetail");
  const selectedSession = getSelectedSession();
  const selectedDate = selectedSession ? new Date(`${selectedSession.date}T00:00:00`) : null;
  const isVisibleMonth =
    selectedDate &&
    selectedDate.getFullYear() === currentYear &&
    selectedDate.getMonth() === currentMonth;

  if (!selectedSession || !isVisibleMonth) {
    detail.className = "day-detail empty";
    detail.textContent = "点击日历中的运动员姓名，查看当天训练计划和完成情况。";
    return;
  }

  const athlete = athletes.find((item) => item.id === selectedSession.athleteId);
  detail.className = "day-detail";
  detail.innerHTML = `
    <div class="row-between">
      <div>
        <p class="eyebrow">${selectedSession.date}</p>
        <h3>${athlete.name} · ${selectedSession.title}</h3>
        <p class="muted">${selectedSession.type} · ${totalDistance(selectedSession.sets)}m · ${selectedSession.status}</p>
      </div>
      <div class="detail-actions">
        <span class="tag status">${selectedSession.completion || "未填写完成情况"}</span>
        <button class="primary-action compact-action" data-complete-session="${selectedSession.id}">
          ${selectedSession.status === "已完成" ? "已完成" : "标记已完成"}
        </button>
      </div>
    </div>
    <div class="detail-set-list">
      ${selectedSession.sets
        .map(
          (set) => `
            <div class="detail-set">
              <strong>${set.rounds} x ${set.distance}m</strong>
              <span>${set.item}</span>
              <span>@ ${set.interval}</span>
            </div>
          `,
        )
        .join("")}
    </div>
    <div class="feedback-panel">
      <div>
        <p class="eyebrow">运动员训练反馈</p>
        <h3>课后反馈</h3>
      </div>
      <textarea id="athleteFeedbackInput" rows="3" placeholder="记录运动员本次训练后的感受、疲劳、动作问题或完成难点。">${selectedSession.athleteFeedback || ""}</textarea>
      <button class="ghost-action" type="button" data-save-feedback="${selectedSession.id}">保存反馈</button>
    </div>
  `;
}

function readSetRows() {
  return [...document.querySelectorAll(".set-row")].map((row) =>
    createSet(
      row.querySelector(".set-rounds").value,
      row.querySelector(".set-distance").value,
      row.querySelector(".set-item").value,
      row.querySelector(".set-interval").value,
      row.querySelector(".set-intensity").value,
    ),
  );
}

function saveSession(event) {
  event.preventDefault();
  const newSessionId = createSet(1, 1, "", "").id;
  const nextSession = {
    id: newSessionId,
    athleteId: document.querySelector("#sessionAthlete").value,
    date: document.querySelector("#sessionDate").value,
    title: document.querySelector("#sessionTitle").value,
    type: document.querySelector("#sessionType").value,
    intensity: "中",
    status: "已安排",
    completion: "未开始",
    athleteFeedback: "",
    notes: document.querySelector("#coachNotes").value,
    sets: readSetRows(),
  };

  sessions.push(nextSession);

  selectedSessionId = nextSession.id;
  selectedAthleteId = nextSession.athleteId;
  calendarFilterAthleteId = nextSession.athleteId;
  const nextDate = new Date(`${nextSession.date}T00:00:00`);
  currentYear = nextDate.getFullYear();
  currentMonth = nextDate.getMonth();
  renderAll();
  setView("calendar");
}

function renderTests() {
  const athlete = getSelectedAthlete();
  const results = testResults.filter((result) => result.athleteId === athlete.id);
  document.querySelector("#testTitle").textContent = `${athlete.name} · 测试历史`;
  document.querySelector("#testHistory").innerHTML = `
    ${results
      .map(
        (result) => `
          <article class="test-row">
            <div class="row-between">
              <div>
                <strong>${result.event}</strong>
                <p class="muted">${result.date} · ${result.pool}</p>
              </div>
              <span class="tag status">${result.time}</span>
            </div>
            <p class="muted">${result.notes}</p>
          </article>
        `,
      )
      .join("") || '<p class="muted">暂无测试成绩。</p>'}
    <div class="bar-chart">
      ${results
        .map((result) => {
          const width = Math.max(20, 100 - (result.score % 100));
          return `
            <div class="bar-line">
              <span>${result.date.slice(5)}</span>
              <div class="bar-track"><div class="bar-fill" style="width: ${width}%"></div></div>
              <strong>${result.time}</strong>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function saveTest(event) {
  event.preventDefault();
  testResults.unshift({
    athleteId: selectedAthleteId,
    date: "2026-05-10",
    event: document.querySelector("#testEvent").value,
    time: document.querySelector("#testTime").value,
    pool: document.querySelector("#poolLength").value,
    notes: document.querySelector("#testNotes").value,
    score: Math.random() * 30 + 60,
  });
  renderTests();
}

function renderInsight() {
  const athlete = getSelectedAthlete();
  const athleteSessions = sessions.filter((session) => session.athleteId === athlete.id);
  const distance = athleteSessions.reduce((sum, session) => sum + totalDistance(session.sets), 0);
  document.querySelector("#aiInsight").innerHTML = `
    <strong>${athlete.name} 训练摘要</strong>
    <p>本周已安排 ${athleteSessions.length} 节训练，总计划距离 ${distance}m。主要内容集中在 ${athlete.mainStroke} 和专项节奏控制。</p>
    <p>建议下一阶段继续保留结构化训练组记录，并在每次训练后补充 RPE、心率和完成组数，方便后续生成更准确的训练负荷分析。</p>
  `;
}

function renderAll() {
  renderAthleteSelect();
  renderMonthControls();
  renderDashboard();
  renderAthletes();
  renderCalendar();
  renderSetEditor();
  renderTests();
  renderInsight();
}

function bindEvents() {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  document.body.addEventListener("click", (event) => {
    const deleteSessionButton = event.target.closest("[data-delete-session]");
    if (deleteSessionButton) {
      const sessionId = deleteSessionButton.dataset.deleteSession;
      sessions = sessions.filter((session) => session.id !== sessionId);
      if (selectedSessionId === sessionId) {
        selectedSessionId = sessions[0]?.id || "";
        selectedAthleteId = sessions[0]?.athleteId || athletes[0].id;
      }
      renderAll();
      return;
    }

    const completeSessionButton = event.target.closest("[data-complete-session]");
    if (completeSessionButton) {
      const session = sessions.find((item) => item.id === completeSessionButton.dataset.completeSession);
      if (session) {
        session.status = "已完成";
        session.completion = "已完成训练";
        selectedSessionId = session.id;
        selectedAthleteId = session.athleteId;
      }
      renderAll();
      return;
    }

    const saveFeedbackButton = event.target.closest("[data-save-feedback]");
    if (saveFeedbackButton) {
      const session = sessions.find((item) => item.id === saveFeedbackButton.dataset.saveFeedback);
      if (session) {
        session.athleteFeedback = document.querySelector("#athleteFeedbackInput").value.trim();
        selectedSessionId = session.id;
        selectedAthleteId = session.athleteId;
      }
      renderAll();
      return;
    }

    const viewLink = event.target.closest("[data-view-link]");
    if (viewLink) {
      setView(viewLink.dataset.viewLink);
    }

    const athleteButton = event.target.closest("[data-athlete-id]");
    if (athleteButton) {
      selectedAthleteId = athleteButton.dataset.athleteId;
      selectedSessionId = sessions.find((session) => session.athleteId === selectedAthleteId)?.id || selectedSessionId;
      athletePanelMode = "detail";
      renderAll();
    }

    const sessionButton = event.target.closest("[data-session-id]");
    if (sessionButton) {
      selectedSessionId = sessionButton.dataset.sessionId;
      const session = getSelectedSession();
      selectedAthleteId = session.athleteId;
      renderAll();
    }

    const deleteSet = event.target.closest("[data-delete-set]");
    if (deleteSet) {
      deleteSet.closest(".set-row").remove();
    }
  });

  document.querySelector("#athleteSelect").addEventListener("change", (event) => {
    calendarFilterAthleteId = event.target.value;
    if (calendarFilterAthleteId !== "all") {
      selectedAthleteId = calendarFilterAthleteId;
      selectedSessionId =
        sessions.find((session) => {
          const sessionDate = new Date(`${session.date}T00:00:00`);
          return (
            session.athleteId === selectedAthleteId &&
            sessionDate.getFullYear() === currentYear &&
            sessionDate.getMonth() === currentMonth
          );
        })?.id ||
        sessions.find((session) => session.athleteId === selectedAthleteId)?.id ||
        selectedSessionId;
    }
    renderAll();
  });

  document.querySelector("#yearSelect").addEventListener("change", (event) => {
    currentYear = Number(event.target.value);
    renderAll();
  });

  document.querySelector("#monthSelect").addEventListener("change", (event) => {
    currentMonth = Number(event.target.value);
    renderAll();
  });

  document.querySelector("#prevMonth").addEventListener("click", () => {
    currentMonth -= 1;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear -= 1;
    }
    renderAll();
  });

  document.querySelector("#nextMonth").addEventListener("click", () => {
    currentMonth += 1;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear += 1;
    }
    renderAll();
  });

  document.querySelector("#athleteSearch").addEventListener("input", renderAthletes);
  document.querySelector("#newAthlete").addEventListener("click", () => {
    athletePanelMode = "create";
    renderAthletes();
    document.querySelector("#athleteName").focus();
  });
  document.querySelector("#sessionForm").addEventListener("submit", saveSession);
  document.querySelector("#testForm").addEventListener("submit", saveTest);
  document.querySelector("#generateInsight").addEventListener("click", renderInsight);
  document.querySelector("#newSession").addEventListener("click", () => {
    setView("calendar");
    renderSetEditor();
    document.querySelector("#sessionTitle").focus();
  });
  document.querySelector("#sessionAthlete").addEventListener("change", (event) => {
    selectedAthleteId = event.target.value;
  });

  document.body.addEventListener("submit", (event) => {
    if (event.target.matches("#athleteForm")) {
      saveAthlete(event);
    }
  });

  document.body.addEventListener("click", (event) => {
    if (event.target.closest("#cancelAthleteCreate")) {
      athletePanelMode = "detail";
      renderAthletes();
    }
  });

  document.querySelector("#addSet").addEventListener("click", () => {
    const row = document.createElement("div");
    row.className = "set-row";
    row.dataset.setId = createSet(1, 50, "新训练组", "1:00", "中").id;
    row.innerHTML = `
      <input class="set-rounds" type="number" min="1" value="1" aria-label="组数" />
      <input class="set-distance" type="number" min="1" value="50" aria-label="距离" />
      <input class="set-item" value="新训练组" aria-label="项目" />
      <input class="set-interval" value="1:00" aria-label="包干时间" />
      <select class="set-intensity" aria-label="强度">
        <option>低</option>
        <option selected>中</option>
        <option>高</option>
      </select>
      <button class="icon-button" type="button" title="删除训练组" data-delete-set="${row.dataset.setId}">×</button>
    `;
    document.querySelector("#setTable").appendChild(row);
  });
}

bindEvents();
renderAll();
