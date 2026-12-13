const JSON_URL = "https://raw.githubusercontent.com/Wooqik/my-schedule/main/schedule.json";
const fm = FileManager.local();
const FILE_PATH = fm.documentsDirectory() + "/group.txt";

let group = "ИС-61";
if (fm.fileExists(FILE_PATH)) {
  group = fm.readString(FILE_PATH);
}

let req = new Request(JSON_URL);
req.headers = { "Cache-Control": "no-cache" };
let data = await req.loadJSON();

let targetDay = null;
let now = new Date();
let nowTime = now.getHours() * 60 + now.getMinutes();

let days = Array.isArray(data) ? data : [data];

for (let day of days) {
  if (!day.groups || day.groups.length === 0) continue;
  let groupData = day.groups.find(g => g.name === group);
  if (!groupData || !groupData.lessons || groupData.lessons.length === 0) continue;
  
  let dayDate = new Date(day.date + "T00:00:00");
  let isToday = dayDate.toDateString() === now.toDateString();
  
  if (isToday) {
    let last = groupData.lessons[groupData.lessons.length - 1];
    let parts = last.end.split(":");
    let endTime = parseInt(parts[0]) * 60 + parseInt(parts[1]);
    if (nowTime < endTime + 30) {
      targetDay = { date: day.date, lessons: groupData.lessons };
      break;
    }
  } else if (dayDate > now) {
    targetDay = { date: day.date, lessons: groupData.lessons };
    break;
  }
}

let dayName = "";
if (targetDay) {
  let d = new Date(targetDay.date + "T00:00:00");
  const daysRu = ["вс","пн","вт","ср","чт","пт","сб"];
  const monthsRu = ["янв","фев","мар","апр","май","июн","июл","авг","сен","окт","ноя","дек"];
  dayName = daysRu[d.getDay()] + ", " + d.getDate() + " " + monthsRu[d.getMonth()];
}

let widget = new ListWidget();
widget.backgroundColor = new Color("#1C1C1E");
widget.setPadding(12, 12, 12, 12);

let header = widget.addStack();
header.layoutHorizontally();
let title = header.addText("📚 " + group);
title.font = Font.boldSystemFont(15);
title.textColor = Color.white();
header.addSpacer();
if (dayName) {
  let dt = header.addText(dayName);
  dt.font = Font.systemFont(12);
  dt.textColor = new Color("#8E8E93");
}
widget.addSpacer(8);

if (!targetDay || targetDay.lessons.length === 0) {
  let empty = widget.addText("Пар нет 🎉");
  empty.font = Font.boldSystemFont(14);
  empty.textColor = new Color("#30D158");
} else {
  let show = targetDay.lessons.slice(0, 6);
  for (let i = 0; i < show.length; i++) {
    let l = show[i];
    let row = widget.addStack();
    row.layoutHorizontally();
    
    let num = row.addText((l.pair || (i+1)) + ".");
    num.font = Font.mediumSystemFont(12);
    num.textColor = new Color("#8E8E93");
    num.width = 22;
    
    let time = row.addText((l.start || "") + "-" + (l.end || ""));
    time.font = Font.mediumSystemFont(12);
    time.textColor = new Color("#FF9F0A");
    time.width = 85;
    
    let info = row.addStack();
    info.layoutVertically();
    
    let sub = info.addText(l.subject || "");
    sub.font = Font.boldSystemFont(13);
    sub.textColor = Color.white();
    
    let det = (l.room || "");
    if (l.teacher) det += " • " + l.teacher;
    let detText = info.addText(det);
    detText.font = Font.systemFont(11);
    detText.textColor = new Color("#8E8E93");
    
    widget.addSpacer(6);
  }
}

Script.setWidget(widget);
Script.complete();
