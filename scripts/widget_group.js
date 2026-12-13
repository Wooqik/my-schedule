const GROUPS_URL = "https://raw.githubusercontent.com/Wooqik/my-schedule/main/groups.json";
const fm = FileManager.local();
const FILE_PATH = fm.documentsDirectory() + "/group.txt";

const DEFAULT_GROUPS = [
  "ИС-61","ИС-51","ИС-52","ИС-41","ИС-42",
  "ПД-61","ПД-51","ПД-41","ПД-42","ПД-43","ПД-44","ПД-45","ПД-46","ПД-47","ПД-48",
  "ПД-51","ПД-52","ПД-53","ПД-54","ПД-55","ПД-61","ПД-62","ПД-63","ПД-64","ПД-65","ПД-66",
  "Б-51","Б-61","Б-62",
  "Д-41","Д-42","Д-43","Д-51","Д-52","Д-53","Д-61","Д-62","Д-63",
  "Ю-51","Ю-52","Ю-53","Ю-54","Ю-61","Ю-62","Ю-63","Ю-64","Ю-65",
  "Р-41","Р-51","Р-61",
  "ТД-51","ТД-52","ТД-61","ТД-62",
  "ТиГ-51","ТиГ-52","ТиГ-61","ТиГ-62",
  "ПДТ-41","ПДТ-42","ПДТ-43","ПДТ-51","ПДТ-52","ПДТ-53","ПДТ-61","ПДТ-62","ПДТ-63",
  "ПКД-41","ПКД-51","ПКД-61",
  "ПД(Ц)-41","ПД(Ц)-42","ПД(Ц)-51","ПД(Ц)-52","ПД(Ц)-61","ПД(Ц)-62",
  "261","262","263","264","265","266","267","268","269",
  "2610","2611","2612","2613","2614","2615","2616","2617","2618","2619","2620","2621","2622","2623","2624"
];

let currentGroup = "ИС-61";
if (fm.fileExists(FILE_PATH)) {
  currentGroup = fm.readString(FILE_PATH);
}

let groups = DEFAULT_GROUPS;
try {
  let req = new Request(GROUPS_URL);
  let data = await req.loadJSON();
  if (Array.isArray(data)) {
    groups = data.map(g => typeof g === 'string' ? g : (g.name || g.id || String(g)));
  } else if (data.groups && Array.isArray(data.groups)) {
    groups = data.groups.map(g => typeof g === 'string' ? g : (g.name || g.id || String(g)));
  }
} catch (e) {}

groups.sort((a, b) => a.localeCompare(b, 'ru'));

// Виджет показывает текущую группу
let widget = new ListWidget();
widget.backgroundColor = new Color("#1C1C1E");
widget.setPadding(12, 12, 12, 12);

let title = widget.addText("👥 Группа");
title.font = Font.boldSystemFont(14);
title.textColor = Color.white();
widget.addSpacer(8);

let groupText = widget.addText(currentGroup);
groupText.font = Font.boldSystemFont(20);
groupText.textColor = new Color("#FF9F0A");
widget.addSpacer(12);

let hint = widget.addText("Нажми чтобы сменить");
hint.font = Font.systemFont(11);
hint.textColor = new Color("#8E8E93");

Script.setWidget(widget);

// Если запущен не из виджета — показать Alert для выбора
if (!config.runsInWidget) {
  let alert = new Alert();
  alert.title = "Выбери группу";
  alert.message = "Текущая: " + currentGroup;
  
  for (let g of groups) {
    let label = (g === currentGroup ? "✓ " : "") + g;
    alert.addAction(label);
  }
  alert.addCancelAction("Отмена");
  
  let idx = await alert.presentAlert();
  
  if (idx >= 0 && idx < groups.length) {
    let chosen = groups[idx];
    fm.writeString(FILE_PATH, chosen);
    
    let ok = new Alert();
    ok.title = "✅ Готово";
    ok.message = "Теперь группа: " + chosen;
    await ok.presentAlert();
    
    Widget.reloadAllTimelines();
  }
}

Script.complete();
