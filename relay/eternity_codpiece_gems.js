(function () {
	"use strict";

	var GEM_CATALOG = window.ECG_GEM_CATALOG || {};
	var SLOT_COUNT = 5;
	var NAME_RE = /^(.*?)\s*(?:\(\d+\))?\s*-\s*(.*)$/;

	function clean(text) {
		return (text || "").replace(/\s+/g, " ").trim();
	}

	function key(text) {
		return clean(text).replace(/\s*\(\d+\)\s*$/, "").toLowerCase();
	}

	function absolute(url) {
		return new URL(url, location.href).toString();
	}

	function escapeHtml(text) {
		return String(text || "").replace(/[&<>"']/g, function (ch) {
			return {
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				"\"": "&quot;",
				"'": "&#39;"
			}[ch];
		});
	}

	function catalogFor(name) {
		return GEM_CATALOG[key(name)] || {
			name: clean(name),
			effect: "",
			image: "/images/itemimages/question.gif"
		};
	}

	function optionInfo(option) {
		var text = clean(option.textContent);
		var match = text.match(NAME_RE);
		var name = match ? clean(match[1]) : text;
		var known = catalogFor(name);

		return {
			name: known.name || name,
			effect: match ? clean(match[2]) : known.effect,
			image: known.image
		};
	}

	function codpieceNode() {
		var nodes = Array.prototype.slice.call(document.querySelectorAll("a,b,font,td,span"));

		for (var i = 0; i < nodes.length; i++) {
			if (/\bThe Eternity Codpiece\b/i.test(clean(nodes[i].textContent))) return nodes[i];
		}

		return null;
	}

	function rowFor(node) {
		var cur = node;

		while (cur && cur !== document.body) {
			if (cur.tagName === "TR" || cur.tagName === "P" || cur.tagName === "DIV") return cur;
			cur = cur.parentElement;
		}

		return node.parentElement;
	}

	function accessoryBlock(row) {
		if (row.tagName === "TR") {
			var table = row.closest("table");
			if (table) return table;
		}

		return row;
	}

	function decorationLink(row) {
		var block = accessoryBlock(row);
		var candidates = Array.prototype.slice.call(block.querySelectorAll("a[href]"));

		for (var i = 0; i < candidates.length; i++) {
			var a = candidates[i];
			var text = clean(a.textContent).toLowerCase();
			var href = a.getAttribute("href") || "";
			if (text.indexOf("decorate") >= 0 || /decorat|codpiece|gem/i.test(href)) return a;
		}

		return null;
	}

	function selectedGemSlots(doc) {
		var slots = [];
		var labels = Array.prototype.slice.call(doc.body.querySelectorAll("td,div,p,span,b,font"));

		labels.forEach(function (node) {
			var match = clean(node.textContent).match(/Gem\s*(\d)\s*:\s*([^\[]+)/i);
			if (!match) return;

			var index = parseInt(match[1], 10);
			if (index < 1 || index > SLOT_COUNT || slots[index]) return;

			var text = clean(match[2]).replace(/\bpop out\b.*$/i, "");
			if (/empty/i.test(text)) {
				slots[index] = { empty: true };
			} else {
				var known = catalogFor(text);
				slots[index] = {
					name: known.name,
					effect: known.effect,
					image: known.image
				};
			}
		});

		return slots;
	}

	function selectedOptions(doc, slots) {
		var selects = Array.prototype.slice.call(doc.querySelectorAll("select"));

		selects.slice(0, SLOT_COUNT).forEach(function (select, i) {
			if (slots[i + 1]) return;

			var selected = select.options[select.selectedIndex];
			if (!selected || /^\s*$|none|empty/i.test(selected.textContent)) {
				slots[i + 1] = { empty: true };
			} else {
				slots[i + 1] = optionInfo(selected);
			}
		});

		return selects;
	}

	function popoutLinks(doc) {
		var links = [];
		var controls = Array.prototype.slice.call(doc.querySelectorAll("a[href],input[type=submit],button"));

		controls.forEach(function (el) {
			var text = clean(el.textContent || el.value).toLowerCase();
			var href = el.getAttribute && (el.getAttribute("href") || "");
			if (text.indexOf("pop") >= 0 || /pop|remove|eject/i.test(href)) links.push(el);
		});

		return links;
	}

	function clonePopout(popouts, index) {
		var source = popouts[index - 1] || popouts[0];
		if (source && source.tagName === "A") {
			return "<a class=\"ecg-action\" href=\"" + escapeHtml(absolute(source.getAttribute("href"))) + "\">[pop out]</a>";
		}

		return "";
	}

	function cloneSwap(selects, index) {
		var source = selects[index - 1] || selects[0];
		if (!source) return "<a class=\"ecg-action\" href=\"#\">[swap]</a>";

		var attrs = "";
		Array.prototype.slice.call(source.attributes).forEach(function (attr) {
			if (/^(style|class|id)$/i.test(attr.name)) return;
			attrs += " " + attr.name + "=\"" + escapeHtml(attr.value) + "\"";
		});

		var html = "<select class=\"ecg-swap\"" + attrs + " onchange=\"if(this.form){this.form.submit();}\">";
		Array.prototype.slice.call(source.options).forEach(function (option) {
			html += "<option value=\"" + escapeHtml(option.value) + "\"" + (option.selected ? " selected" : "") + ">" + escapeHtml(clean(option.textContent)) + "</option>";
		});

		return html + "</select>";
	}

	function renderGem(index, slot, popout, swap) {
		if (!slot || slot.empty) {
			return "<div class=\"ecg-row\"><span class=\"ecg-label\">Gem " + index + ":</span><span class=\"ecg-icon\"></span><span><span class=\"ecg-empty\">empty</span></span><span></span><span>" + swap + "</span></div>";
		}

		var effect = slot.effect ? " <span class=\"ecg-effect\">(" + escapeHtml(slot.effect) + ")</span>" : "";
		return "<div class=\"ecg-row\"><span class=\"ecg-label\">Gem " + index + ":</span><span class=\"ecg-icon\"><img src=\"" + escapeHtml(slot.image) + "\" alt=\"\"></span><span><span class=\"ecg-name\">" + escapeHtml(slot.name) + "</span>" + effect + "</span><span>" + popout + "</span><span>" + swap + "</span></div>";
	}

	function decorateForm(doc, inner) {
		var form = doc.querySelector("form");
		if (!form) return inner;

		var action = absolute(form.getAttribute("action") || location.href);
		var method = (form.getAttribute("method") || "get").toLowerCase();
		var hidden = "";

		Array.prototype.slice.call(form.querySelectorAll("input[type=hidden]")).forEach(function (input) {
			hidden += "<input type=\"hidden\" name=\"" + escapeHtml(input.name) + "\" value=\"" + escapeHtml(input.value) + "\">";
		});

		return "<form action=\"" + escapeHtml(action) + "\" method=\"" + escapeHtml(method) + "\">" + hidden + inner + "</form>";
	}

	function install(row, doc) {
		var slots = selectedGemSlots(doc);
		var selects = selectedOptions(doc, slots);
		var popouts = popoutLinks(doc);
		var html = "";

		for (var i = 1; i <= SLOT_COUNT; i++) {
			html += renderGem(i, slots[i], clonePopout(popouts, i), cloneSwap(selects, i));
		}

		var wrap = document.createElement("div");
		wrap.className = "ecg-gems";
		wrap.innerHTML = decorateForm(doc, html);

		if (row.tagName === "TR") {
			var tr = document.createElement("tr");
			var td = document.createElement("td");
			td.colSpan = Math.max(1, row.children.length);
			td.appendChild(wrap);
			tr.appendChild(td);
			row.parentNode.insertBefore(tr, row.nextSibling);
		} else {
			row.parentNode.insertBefore(wrap, row.nextSibling);
		}
	}

	function fallback(row) {
		var emptyDoc = document.implementation.createHTMLDocument("");
		install(row, emptyDoc);
	}

	function main() {
		if (document.getElementById("ecg-mounted")) return;

		var marker = document.createElement("meta");
		marker.id = "ecg-mounted";
		document.head.appendChild(marker);

		var node = codpieceNode();
		if (!node) return;

		var row = rowFor(node);
		var link = decorationLink(row);
		if (!link || !link.href) {
			fallback(row);
			return;
		}

		fetch(link.href, { credentials: "same-origin" })
			.then(function (response) { return response.text(); })
			.then(function (html) {
				var doc = new DOMParser().parseFromString(html, "text/html");
				install(row, doc);
			})
			.catch(function () {
				fallback(row);
			});
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", main);
	} else {
		main();
	}
})();
