// Opens a wiki without any theme of nikorion, gives it docs/demo-theme.js as the demos of the plugins do, and checks
// that it starts with Folio, light and dark. Run at the end of `pnpm build`: a failure stops the publication, since
// every demo would show the fault at once. Chrome is needed; CHROME gives its path if it is not at the usual place.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const PAGE = resolve(".check/index.html");
const THEME = resolve(process.argv[2] || "docs/demo-theme.js");
const CHROME = [
	process.env.CHROME,
	"/usr/bin/google-chrome",
	"C:/Program Files/Google/Chrome/Application/chrome.exe",
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((path) => path && existsSync(path));

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const fail = (message) => { throw new Error(message); };

if (!CHROME) {
	console.error("❌ demo-theme.js not checked: Chrome not found (set CHROME to its path)");
	process.exit(1);
}

// The page of the check loads the theme like a demo: a script in the head, before TiddlyWiki
const html = readFileSync(PAGE, "utf8");
if (html.includes('"title":"$:/themes/nikorion/folio"')) fail("the page of the check already holds Folio");
writeFileSync(PAGE, html.replace("</head>", () => `<script src="${pathToFileURL(THEME)}"></script>\n</head>`));

const profile = mkdtempSync(join(tmpdir(), "check-demo-theme-"));
const chrome = spawn(CHROME, [
	"--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run",
	...(process.env.CI ? ["--no-sandbox"] : []), "about:blank",
], { stdio: ["ignore", "ignore", "pipe"] });

// What a visitor would see, read in the page
const probe = `(async () => {
	for (let i = 0; i < 80 && !document.querySelector(".tc-tiddler-frame"); i++) await new Promise((r) => setTimeout(r, 250));
	await new Promise((r) => setTimeout(r, 800));
	await document.fonts.ready;
	const frame = document.querySelector(".tc-tiddler-frame"), wiki = window.$tw && $tw.wiki;
	return {
		errors: window.__errors,
		red: (document.querySelector(".tc-error-form") || {}).textContent || "",
		tiddlers: document.querySelectorAll(".tc-tiddler-frame").length,
		plugins: ["themes/nikorion/bristol", "themes/nikorion/folio", "plugins/nikorion/palettes", "plugins/nikorion/fonts", "plugins/nikorion/layout"]
			.filter((name) => !wiki || !wiki.getTiddler("$:/" + name)),
		palette: wiki ? wiki.getTiddlerText("$:/palette") : "",
		layout: wiki ? wiki.getTiddlerText("$:/layout") : "",
		background: frame ? getComputedStyle(frame).backgroundColor : "",
		fonts: [...document.fonts].filter((font) => font.status === "loaded").map((font) => font.family.replaceAll('"', "")),
	};
})()`;

async function connect() {
	const url = await new Promise((done, lost) => {
		let text = "";
		chrome.stderr.on("data", (data) => {
			text += data;
			const found = text.match(/DevTools listening on (ws:\/\/[^\s]+)/);
			if (found) done(found[1]);
		});
		chrome.on("exit", () => lost(new Error("Chrome stopped: " + text.slice(-400))));
	});
	const socket = new WebSocket(url), calls = new Map();
	let id = 0;
	await new Promise((done, lost) => { socket.onopen = done; socket.onerror = () => lost(new Error("no answer from Chrome")); });
	socket.onmessage = ({ data }) => {
		const answer = JSON.parse(data), call = calls.get(answer.id);
		if (!call) return;
		calls.delete(answer.id);
		if (answer.error) call.lost(new Error(answer.error.message)); else call.done(answer.result);
	};
	return (method, params = {}, sessionId) => new Promise((done, lost) => {
		calls.set(++id, { done, lost });
		socket.send(JSON.stringify({ id, method, params, sessionId }));
	});
}

async function look(send, scheme) {
	const { targetId } = await send("Target.createTarget", { url: "about:blank" });
	const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
	await send("Page.enable", {}, sessionId);
	await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] }, sessionId);
	await send("Page.addScriptToEvaluateOnNewDocument", {
		source: "window.__errors = []; addEventListener('error', (e) => __errors.push(e.message || 'not loaded: ' + (e.target.src || e.target.href)), true); addEventListener('unhandledrejection', (e) => __errors.push(String(e.reason)));",
	}, sessionId);
	await send("Page.navigate", { url: pathToFileURL(PAGE).href }, sessionId);
	await wait(500);
	const { result, exceptionDetails } = await send("Runtime.evaluate", { expression: probe, awaitPromise: true, returnByValue: true }, sessionId);
	if (exceptionDetails) fail(`${scheme}: ${exceptionDetails.exception?.description || exceptionDetails.text}`);
	const page = result.value, faults = [];
	if (page.errors.length) faults.push("errors: " + page.errors.join(" | "));
	if (page.red) faults.push("error shown by TiddlyWiki: " + page.red.slice(0, 300));
	if (!page.tiddlers) faults.push("no tiddler shown");
	if (page.plugins.length) faults.push("not loaded: " + page.plugins.join(", "));
	if (page.palette !== "$:/palettes/nikorion/folio-auto") faults.push("palette: " + page.palette);
	if (page.layout !== "$:/plugins/nikorion/layout/layout") faults.push("layout: " + page.layout);
	if (!page.fonts.includes("Noto Sans")) faults.push("fonts loaded: " + (page.fonts.join(", ") || "none"));
	if (faults.length) fail(`${scheme}: ${faults.join("\n   ")}`);
	return page.background;
}

let code = 0;
const late = setTimeout(() => { console.error("❌ demo-theme.js: no answer after 90 s"); chrome.kill(); process.exit(1); }, 90000);
try {
	const send = await connect();
	const [light, dark] = [await look(send, "light"), await look(send, "dark")];
	if (light === dark) fail(`same background in light and dark: ${light}`);
	console.log(`✅ demo-theme.js: a demo opens with Folio, light ${light}, dark ${dark}`);
} catch (error) {
	console.error("❌ demo-theme.js: " + error.message);
	code = 1;
}
clearTimeout(late);
const gone = new Promise((done) => chrome.once("exit", done));
chrome.removeAllListeners("exit");
chrome.once("exit", () => {});
chrome.kill();
await Promise.race([gone, wait(1500)]);
try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch { /* left to the system */ }
process.exit(code);
