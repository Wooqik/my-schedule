const url = args.queryParameters.url;
const name = args.queryParameters.name || "Новый скрипт";
let a = new Alert();
if (!url) {
  a.title = "Нет ссылки";
  a.message = "Передай ?url=... в ссылке";
  await a.presentAlert();
  return;
}
try {
  let req = new Request(url);
  req.headers = { "Cache-Control": "no-cache" };
  let code = await req.loadString();
  let fm = FileManager.iCloud();
  let dir = fm.documentsDirectory();
  let path = dir + "/" + name + ".js";
  fm.writeString(path, code);
  a.title = "✅ Установлено";
  a.message = name + " готов. Обнови виджеты.";
} catch (e) {
  a.title = "❌ Ошибка";
  a.message = String(e);
}
await a.presentAlert();
