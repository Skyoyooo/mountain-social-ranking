const climbs = [
  { mountain: "泰山", climber: "小尧", type: "名山", elevation: 1545, location: "山东泰安" },
  { mountain: "华山", climber: "小尧", type: "名山", elevation: 2154, location: "陕西渭南" },
  { mountain: "四姑娘山二峰", climber: "阿岚", type: "雪山", elevation: 5276, location: "四川阿坝" },
  { mountain: "武功山", climber: "阿岚", type: "徒步线", elevation: 1918, location: "江西萍乡" },
  { mountain: "香山", climber: "林野", type: "城市山", elevation: 575, location: "北京海淀" },
  { mountain: "黄山", climber: "林野", type: "名山", elevation: 1864, location: "安徽黄山" },
  { mountain: "南山", climber: "小尧", type: "城市山", elevation: 336, location: "深圳南山" }
];

const posts = [
  {
    author: "小尧",
    text: "今天把泰山日出补上了。风很硬，但天边亮起来那一下，感觉排行榜都不重要了。",
    image: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=80",
    video: "",
    time: "刚刚"
  },
  {
    author: "阿岚",
    text: "四姑娘山二峰完成，雪线以上每一步都很慢。记录给下一次更稳的自己。",
    image: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?auto=format&fit=crop&w=1200&q=80",
    video: "",
    time: "2小时前"
  }
];

const $ = (selector) => document.querySelector(selector);

function groupBy(items, key) {
  return items.reduce((acc, item) => {
    const value = item[key];
    acc[value] = acc[value] || [];
    acc[value].push(item);
    return acc;
  }, {});
}

function renderStats() {
  const mountains = new Set(climbs.map((item) => item.mountain));
  const people = new Set(climbs.map((item) => item.climber));
  const highest = climbs.reduce((max, item) => Math.max(max, item.elevation), 0);
  $("#totalMountains").textContent = mountains.size;
  $("#totalClimbs").textContent = climbs.length;
  $("#totalPeople").textContent = people.size;
  $("#highestPeak").textContent = `${highest}m`;
}

function renderLeaderboard() {
  const byClimber = Object.entries(groupBy(climbs, "climber"))
    .map(([name, records]) => ({
      name,
      count: records.length,
      types: [...new Set(records.map((record) => record.type))].join(" / "),
      highest: Math.max(...records.map((record) => record.elevation))
    }))
    .sort((a, b) => b.count - a.count || b.highest - a.highest);

  $("#leaderboardList").innerHTML = byClimber
    .map(
      (item, index) => `
        <article class="leader-row">
          <span class="rank">${index + 1}</span>
          <span>
            <span class="row-title">${item.name}</span>
            <span class="row-meta">${item.types} · 最高 ${item.highest}m</span>
          </span>
          <span class="count-pill">${item.count} 座</span>
        </article>
      `
    )
    .join("");

  const select = $("#profileSelect");
  const current = select.value;
  select.innerHTML = byClimber.map((item) => `<option value="${item.name}">${item.name}</option>`).join("");
  if (current && byClimber.some((item) => item.name === current)) {
    select.value = current;
  }
}

function renderMountains() {
  const byMountain = Object.entries(groupBy(climbs, "mountain"))
    .map(([name, records]) => ({
      name,
      count: records.length,
      type: records[0].type,
      location: records[0].location,
      elevation: records[0].elevation
    }))
    .sort((a, b) => b.count - a.count || b.elevation - a.elevation);

  $("#mountainList").innerHTML = byMountain
    .map(
      (item) => `
        <article class="mountain-row">
          <span class="rank">峰</span>
          <span>
            <span class="row-title">${item.name}</span>
            <span class="row-meta">${item.type} · ${item.location} · ${item.elevation}m</span>
          </span>
          <span class="count-pill">${item.count} 次</span>
        </article>
      `
    )
    .join("");
}

function renderTypeBreakdown() {
  const selected = $("#profileSelect").value || climbs[0]?.climber;
  const personal = climbs.filter((item) => item.climber === selected);
  const byType = Object.entries(groupBy(personal, "type"))
    .map(([type, records]) => ({ type, count: records.length }))
    .sort((a, b) => b.count - a.count);
  const max = Math.max(...byType.map((item) => item.count), 1);

  $("#typeBreakdown").innerHTML = byType
    .map(
      (item) => `
        <article class="type-row">
          <span>
            <span class="row-title">${item.type}</span>
            <span class="bar"><span style="width: ${(item.count / max) * 100}%"></span></span>
          </span>
          <span class="count-pill">${item.count} 座</span>
        </article>
      `
    )
    .join("");
}

function renderFeed() {
  $("#feedList").innerHTML = posts
    .map(
      (post) => `
        <article class="post-card">
          <div class="post-head">
            <span class="post-author">${post.author}</span>
            <span class="post-time">${post.time}</span>
          </div>
          <p>${post.text}</p>
          ${post.image ? `<img src="${post.image}" alt="${post.author} 发布的爬山图片" />` : ""}
          ${post.video ? `<video src="${post.video}" controls></video>` : ""}
        </article>
      `
    )
    .join("");
}

function renderAll() {
  renderStats();
  renderLeaderboard();
  renderMountains();
  renderTypeBreakdown();
  renderFeed();
}

$("#climbForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  climbs.push({
    mountain: form.get("mountainName").trim(),
    climber: form.get("climberName").trim(),
    type: form.get("mountainType"),
    elevation: Number(form.get("elevation")),
    location: form.get("location").trim()
  });
  event.currentTarget.reset();
  renderAll();
});

$("#postForm").addEventListener("submit", (event) => {
  event.preventDefault();
  posts.unshift({
    author: $("#postAuthor").value.trim(),
    text: $("#postText").value.trim(),
    image: $("#postImage").value.trim(),
    video: $("#postVideo").value.trim(),
    time: "刚刚"
  });
  event.currentTarget.reset();
  renderFeed();
});

$("#profileSelect").addEventListener("change", renderTypeBreakdown);
$("#quickPostBtn").addEventListener("click", () => $("#postAuthor").focus());

renderAll();
