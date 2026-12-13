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

let days = Array.isArray(data) ? data : [data];

let widget = new ListWidget();
widget.backgroundColor = new Color("#1C1C1E");
widget.setPadding(12, 12, 12, 12);

let title = widget.addText("📚 " + group + " — неделя");
title.font = Font.boldSystemFont(14);
title.textColor = Color.white();
widget.addSpacer(8);

let hasData = false;

for (let day of days) {
  if (!day.groups || day.groups.length === 0) continue;
  let groupData = day.groups.find(g => g.name === group);
  if (!groupData || !groupData.lessons || groupData.lessons.length === 0) continue;
  
  hasData = true;
  let d = new Date(day.date + "T00:00:00");
  const daysRu = ["вс","пн","вт","ср","чт","пт","сб"];
  const monthsRu = ["янв","фев","мар","апр","май","июн","июл","авг","сен","окт","ноя","дек"];
  
  let dayHeader = widget.addText(daysRu[d.getDay()] + ", " + d.getDate() + " " + monthsRu[d.getMonth()]);
  dayHeader.font = Font.boldSystemFont(12);
  dayHeader.textColor = new Color("#5E5CE6");
  widget.addSpacer(4);
  
  let show = groupData.lessons.slice(0, 3);
  for (let l of show) {
    let row = widget.addStack();
    row.layoutHorizontally();
    
    let time = row.addText((l.start || "") + "-" + (l.end || ""));
    time.font = Font.systemFont(11);
    time.textColor = new Color("#FF9F0A");
    time.width = 70;
    
    let sub = row.addText(l.subject || "");
    sub.font = Font.systemFont(12);
    sub.textColor = Color.white();
    
    widget.addSpacer(3);
  }
  
  if (groupData.lessons.length > 3) {
    let more = widget.addText("  ...и ещё " + (groupData.lessons.length - 3));
    more.font = Font.systemFont(10);
    more.textColor = new Color("#636366");
  }
  
  widget.addSpacer(6);
}

if (!hasData) {
  let empty = widget.addText("Пар нет в ближайшие 7 дней 🎉");
  empty.font = Font.boldSystemFont(13);
  empty.textColor = new Color("#30D158");
}

Script.setWidget(widget);
Script.complete();
