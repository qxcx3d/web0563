(function () {
  var STORAGE_KEY = "family-organize-plan-v1";
  var taskData = window.FAMILY_PLAN_TASKS || [];
  var currentFilter = "all";
  var keyword = "";
  var state = loadState();

  var weekList = document.getElementById("weekList");
  var bar = document.getElementById("bar");
  var pct = document.getElementById("pct");
  var searchInput = document.getElementById("taskSearch");
  var emptyState = document.getElementById("emptyState");
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var resetButtons = Array.prototype.slice.call(document.querySelectorAll("[data-reset]"));

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
    } catch (error) {
      return {};
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("无法保存勾选状态：", error);
    }
  }

  function escapeHtml(value) {
    var entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return String(value).replace(/[&<>"']/g, function (char) {
      return entities[char];
    });
  }

  function renderWeeks() {
    weekList.innerHTML = taskData.map(function (week) {
      var tasksHtml = week.tasks.map(function (task) {
        var checked = state[task.id] ? "checked" : "";
        return [
          '<label class="task" data-id="', escapeHtml(task.id), '" data-text="', escapeHtml(task.text), '">',
          '<input type="checkbox" data-id="', escapeHtml(task.id), '" ', checked, '>',
          '<span>', escapeHtml(task.text), '</span>',
          '</label>'
        ].join("");
      }).join("");

      return [
        '<section class="week" data-week-id="', escapeHtml(week.id), '">',
        '<div class="week-head">',
        '<h3><em>', escapeHtml(week.title), '</em>', escapeHtml(week.area), '</h3>',
        '<div class="week-meta">',
        '<span class="week-count" data-count></span>',
        '<span class="mini-bar"><i data-bar></i></span>',
        '</div>',
        '</div>',
        '<div class="task-list">', tasksHtml, '</div>',
        '</section>'
      ].join("");
    }).join("");
  }

  function updateProgress() {
    var boxes = Array.prototype.slice.call(weekList.querySelectorAll('input[type="checkbox"]'));
    var doneCount = 0;

    boxes.forEach(function (box) {
      var checked = Boolean(state[box.dataset.id]);
      box.checked = checked;
      if (checked) doneCount += 1;
    });

    var totalPercent = boxes.length ? Math.round(doneCount / boxes.length * 100) : 0;
    bar.style.width = totalPercent + "%";
    pct.textContent = totalPercent + "%";

    weekList.querySelectorAll(".week").forEach(function (weekCard) {
      var weekBoxes = Array.prototype.slice.call(weekCard.querySelectorAll('input[type="checkbox"]'));
      var weekDone = weekBoxes.filter(function (box) { return box.checked; }).length;
      var weekPercent = weekBoxes.length ? Math.round(weekDone / weekBoxes.length * 100) : 0;

      weekCard.querySelector("[data-count]").textContent = weekDone + "/" + weekBoxes.length;
      weekCard.querySelector("[data-bar]").style.width = weekPercent + "%";
    });
  }

  function applyFilterAndSearch() {
    var visibleTaskCount = 0;

    weekList.querySelectorAll(".task").forEach(function (taskLabel) {
      var taskId = taskLabel.dataset.id;
      var taskText = taskLabel.dataset.text.toLowerCase();
      var isDone = Boolean(state[taskId]);

      var matchesFilter =
        currentFilter === "all" ||
        (currentFilter === "done" && isDone) ||
        (currentFilter === "todo" && !isDone);

      var matchesSearch = !keyword || taskText.indexOf(keyword) !== -1;
      var shouldShow = matchesFilter && matchesSearch;

      taskLabel.classList.toggle("is-hidden", !shouldShow);
      if (shouldShow) visibleTaskCount += 1;
    });

    weekList.querySelectorAll(".week").forEach(function (weekCard) {
      var visibleInWeek = weekCard.querySelectorAll(".task:not(.is-hidden)").length;
      weekCard.classList.toggle("is-hidden", visibleInWeek === 0);
    });

    emptyState.hidden = visibleTaskCount !== 0;
  }

  function resetTasks() {
    if (!window.confirm("确定清空所有勾选吗？")) return;

    state = {};
    saveState();
    updateProgress();
    applyFilterAndSearch();
  }

  renderWeeks();
  updateProgress();
  applyFilterAndSearch();

  weekList.addEventListener("change", function (event) {
    var box = event.target.closest('input[type="checkbox"]');
    if (!box) return;

    state[box.dataset.id] = box.checked;
    saveState();
    updateProgress();
    applyFilterAndSearch();
  });

  searchInput.addEventListener("input", function () {
    keyword = searchInput.value.trim().toLowerCase();
    applyFilterAndSearch();
  });

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentFilter = button.dataset.filter;
      filterButtons.forEach(function (item) {
        item.classList.toggle("is-active", item === button);
      });
      applyFilterAndSearch();
    });
  });

  resetButtons.forEach(function (button) {
    button.addEventListener("click", resetTasks);
  });
})();
