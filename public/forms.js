/*! MiniSites Forms · https://minisites.codelove.in · entries appear in Dashboard → Forms → Entries
 *
 * 1. Ready form:      <div data-minisites-form="FORM_ID"></div>
 * 2. Your own form:   <form data-minisites-submit="FORM_ID"> … inputs with the field names … </form>
 * 3. Any JavaScript:  await MiniSitesForms.send("FORM_ID", { name: "…", email: "…" })
 * Load once:          <script src="https://minisites.codelove.in/forms.js" async></script>
 */
(function () {
  "use strict";
  if (window.MiniSitesForms && window.MiniSitesForms.__v) return;

  var PROJECT = "minisites-98ba5";
  var KEY = "AIzaSyAmuyRkhchtbylwG_atCoEhPzAr_0Xlhcs";
  var DOCS = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents";
  var forms = {};

  /* ---------------------------------------------------------------- Firestore REST */

  function fromValue(v) {
    if (!v) return null;
    if ("stringValue" in v) return v.stringValue;
    if ("booleanValue" in v) return v.booleanValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return v.doubleValue;
    if ("nullValue" in v) return null;
    if ("timestampValue" in v) return v.timestampValue;
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromValue);
    if ("mapValue" in v) return fromFields(v.mapValue.fields || {});
    return null;
  }
  function fromFields(fields) {
    var out = {};
    for (var k in fields) out[k] = fromValue(fields[k]);
    return out;
  }
  function str(s) {
    return { stringValue: String(s == null ? "" : s) };
  }

  function getForm(id) {
    if (!forms[id]) {
      forms[id] = fetch(DOCS + "/forms/" + encodeURIComponent(id) + "?key=" + KEY)
        .then(function (r) {
          if (!r.ok) throw new Error(r.status === 404 ? "Form not found. Check the form ID." : "Could not load the form.");
          return r.json();
        })
        .then(function (d) {
          var f = fromFields(d.fields || {});
          f.id = id;
          f.fields = f.fields || [];
          return f;
        });
      forms[id].catch(function () {
        delete forms[id];
      });
    }
    return forms[id];
  }

  function newId() {
    var c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", s = "", a = new Uint8Array(20);
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < 20; i++) s += c[a[i] % 62];
    return s;
  }

  function asText(field, v) {
    if (Array.isArray(v)) return v.join(", ");
    v = v == null ? "" : String(v).trim();
    if (field && field.type === "rating" && v) return v + " / 5";
    if (field && field.type === "consent") return v && v !== "false" && v !== "No" ? "Yes" : "No";
    return v;
  }

  /** Answers in the form's order; extra keys the form does not know are kept too. */
  function answersFor(form, data) {
    var out = [], seen = {};
    form.fields.forEach(function (f) {
      if (f.type === "heading") return;
      var v = data[f.id];
      if (v === undefined) v = data[f.label];
      seen[f.id] = seen[f.label] = 1;
      out.push({ id: f.id, label: f.label, value: asText(f, v) });
    });
    Object.keys(data).forEach(function (k) {
      if (seen[k] || k.charAt(0) === "_" || out.length >= 50) return;
      out.push({ id: k.slice(0, 60), label: k.slice(0, 200), value: asText(null, data[k]) });
    });
    return out.map(function (a) {
      return { mapValue: { fields: { id: str(a.id), label: str(a.label.slice(0, 200)), value: str(a.value.slice(0, 5000)) } } };
    });
  }

  function send(formId, data) {
    data = data || {};
    if (data._msf_hp) return Promise.resolve({ ok: true });
    return getForm(formId).then(function (form) {
      if (form.active === false) throw new Error("This form is not taking answers right now.");
      var missing = form.fields.filter(function (f) {
        if (!f.required || f.type === "heading") return false;
        var v = data[f.id] !== undefined ? data[f.id] : data[f.label];
        return Array.isArray(v) ? !v.length : !String(v == null ? "" : v).trim();
      })[0];
      if (missing) throw new Error('Please fill in "' + missing.label + '".');
      var name = "projects/" + PROJECT + "/databases/(default)/documents/formEntries/" + newId();
      var body = {
        writes: [
          {
            update: {
              name: name,
              fields: {
                formId: str(formId),
                owner: str(form.owner),
                formName: str(String(form.name || "Form").slice(0, 80)),
                answers: { arrayValue: { values: answersFor(form, data) } },
                source: str(String(location.href).slice(0, 300)),
                read: { booleanValue: false },
              },
            },
            currentDocument: { exists: false },
            updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }],
          },
        ],
      };
      return fetch(DOCS.replace(/\/documents$/, "/documents:commit") + "?key=" + KEY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).then(function (r) {
        if (!r.ok) throw new Error("Could not send right now. Please try again.");
        return { ok: true, message: form.successMessage || "Thank you! Your answer was sent." };
      });
    });
  }

  /** Reads a <form> into { name: value } (ticked boxes with one name become a list). */
  function readForm(el) {
    var data = {}, multi = {};
    Array.prototype.forEach.call(el.elements, function (i) {
      if (!i.name || i.disabled || /^(submit|button|reset|file)$/.test(i.type)) return;
      if (i.type === "checkbox") {
        var group = el.querySelectorAll('input[type="checkbox"][name="' + i.name.replace(/"/g, '\\"') + '"]').length > 1;
        if (group) {
          multi[i.name] = 1;
          data[i.name] = data[i.name] || [];
          if (i.checked) data[i.name].push(i.value);
        } else data[i.name] = i.checked ? i.value && i.value !== "on" ? i.value : "Yes" : "";
        return;
      }
      if (i.type === "radio") {
        if (!(i.name in data)) data[i.name] = "";
        if (i.checked) data[i.name] = i.value;
        return;
      }
      if (i.tagName === "SELECT" && i.multiple) {
        data[i.name] = Array.prototype.filter.call(i.options, function (o) { return o.selected; }).map(function (o) { return o.value; });
        return;
      }
      data[i.name] = i.value;
    });
    return data;
  }

  /* ---------------------------------------------------------------- your own <form> */

  function statusOf(el) {
    return el.querySelector("[data-minisites-status]");
  }
  document.addEventListener(
    "submit",
    function (e) {
      var el = e.target;
      if (!el || !el.getAttribute || !el.getAttribute("data-minisites-submit")) return;
      e.preventDefault();
      if (el.__msfBusy) return;
      var id = el.getAttribute("data-minisites-submit");
      var st = statusOf(el), btn = el.querySelector('[type="submit"],button:not([type])');
      el.__msfBusy = true;
      if (btn) btn.disabled = true;
      if (st) st.textContent = "Sending…";
      send(id, readForm(el))
        .then(function (res) {
          el.reset();
          if (st) st.textContent = res.message || "Thank you!";
          else alert(res.message || "Thank you!");
          el.dispatchEvent(new CustomEvent("minisites:sent", { bubbles: true }));
        })
        .catch(function (err) {
          if (st) st.textContent = err.message;
          else alert(err.message);
          el.dispatchEvent(new CustomEvent("minisites:error", { bubbles: true, detail: err.message }));
        })
        .then(function () {
          el.__msfBusy = false;
          if (btn) btn.disabled = false;
        });
    },
    true
  );

  /* ---------------------------------------------------------------- ready-made form */

  var CSS =
    ".msf{--a:#4f46e5;--at:#fff;--t:#0f172a;--m:#64748b;--f:#fff;--b:#e2e8f0;--c:#fff;--r:12px;box-sizing:border-box;color:var(--t);font:15px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:var(--c);border:1px solid var(--b);border-radius:calc(var(--r) + 6px);padding:28px;box-shadow:0 18px 50px -30px rgba(15,23,42,.45);max-width:640px;margin:0 auto;text-align:left}" +
    ".msf[data-theme=dark]{color-scheme:dark;--t:#f1f5f9;--m:#94a3b8;--f:#0b1220;--b:#1e293b;--c:#111827}" +
    ".msf *{box-sizing:border-box}.msf h3{margin:0;font-size:22px;line-height:1.25;font-weight:700;color:var(--t)}.msf .msf-intro{margin:6px 0 0;color:var(--m);font-size:14px}" +
    ".msf form{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:20px 0 0}.msf .msf-row{grid-column:span 2;min-width:0}.msf .msf-half{grid-column:span 1}" +
    "@media(max-width:560px){.msf{padding:20px}.msf .msf-half{grid-column:span 2}}" +
    ".msf label.msf-l,.msf .msf-l{display:block;font-size:14px;font-weight:600;margin:0 0 6px}.msf .msf-req{color:var(--a)}.msf .msf-help{display:block;margin-top:6px;font-size:12px;color:var(--m)}" +
    ".msf input.msf-i,.msf textarea,.msf select{width:100%;font:inherit;font-size:14px;color:var(--t);background:var(--f);border:1px solid var(--b);border-radius:var(--r);padding:12px 14px;outline:none;transition:border-color .15s,box-shadow .15s;margin:0}" +
    ".msf textarea{resize:vertical;min-height:110px}.msf input.msf-i:focus,.msf textarea:focus,.msf select:focus{border-color:var(--a);box-shadow:0 0 0 3px color-mix(in srgb,var(--a) 25%,transparent)}" +
    ".msf select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--m) 50%),linear-gradient(135deg,var(--m) 50%,transparent 50%);background-position:calc(100% - 20px) 52%,calc(100% - 15px) 52%;background-size:5px 5px;background-repeat:no-repeat;padding-right:36px}" +
    ".msf .msf-opts{display:flex;flex-wrap:wrap;gap:8px}.msf .msf-o{display:inline-flex;align-items:center;gap:8px;cursor:pointer;padding:9px 14px;border:1px solid var(--b);border-radius:var(--r);background:var(--f);font-size:14px;font-weight:500;user-select:none}" +
    ".msf .msf-o input{accent-color:var(--a);margin:0;width:16px;height:16px}.msf .msf-o:has(input:checked){border-color:var(--a);box-shadow:0 0 0 1px var(--a);background:color-mix(in srgb,var(--a) 8%,var(--f))}" +
    ".msf .msf-stars{display:flex;gap:2px;direction:rtl;justify-content:flex-end}.msf .msf-stars input{position:absolute;opacity:0;width:1px;height:1px}.msf .msf-stars label{cursor:pointer;font-size:32px;line-height:1;color:var(--b);transition:transform .1s}" +
    ".msf .msf-stars label:hover,.msf .msf-stars label:hover~label,.msf .msf-stars input:checked~label{color:#f59e0b}.msf .msf-stars label:hover{transform:scale(1.12)}" +
    ".msf .msf-consent{display:flex;gap:10px;align-items:flex-start;font-size:14px;cursor:pointer}.msf .msf-consent input{accent-color:var(--a);width:18px;height:18px;margin:2px 0 0;flex:none}" +
    ".msf .msf-head b{display:block;font-size:16px}.msf .msf-head span{display:block;color:var(--m);font-size:14px;margin-top:4px}.msf .msf-head hr{border:0;border-top:1px solid var(--b);margin:12px 0 0}" +
    ".msf .msf-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}" +
    ".msf button.msf-btn{grid-column:span 2;width:100%;height:48px;border:0;border-radius:var(--r);background:var(--a);color:var(--at);font:inherit;font-weight:700;font-size:15px;cursor:pointer;transition:filter .15s,transform .1s}.msf button.msf-btn:hover{filter:brightness(1.1)}.msf button.msf-btn:active{transform:scale(.99)}.msf button.msf-btn:disabled{opacity:.6;cursor:not-allowed}" +
    ".msf .msf-err{grid-column:span 2;margin:0;padding:9px 12px;border-radius:8px;background:rgba(239,68,68,.1);color:#dc2626;font-size:14px;font-weight:500}" +
    ".msf .msf-done{text-align:center;padding:28px 8px}.msf .msf-tick{width:56px;height:56px;border-radius:50%;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--a) 14%,transparent);color:var(--a);font-size:28px;font-weight:700}" +
    ".msf .msf-done p{font-weight:600;margin:0 0 10px}.msf .msf-again{background:none;border:0;color:var(--a);font:inherit;font-weight:600;cursor:pointer;font-size:14px}" +
    ".msf .msf-note{margin:14px 0 0;text-align:center;font-size:11px;color:var(--m)}.msf .msf-note a{color:inherit}";

  function addCss() {
    if (document.getElementById("msf-css")) return;
    var s = document.createElement("style");
    s.id = "msf-css";
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    for (var k in attrs || {}) {
      if (attrs[k] === false || attrs[k] == null) continue;
      if (k === "text") el.textContent = attrs[k];
      else if (k === "class") el.className = attrs[k];
      else el.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (kids || []).forEach(function (c) {
      if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return el;
  }

  var uidN = 0;
  function fieldEl(f) {
    var id = "msf" + ++uidN + "-" + f.id;
    var req = f.required ? h("span", { class: "msf-req", text: " *" }) : null;
    var help = f.help ? h("span", { class: "msf-help", text: f.help }) : null;
    var row = h("div", { class: "msf-row" + (f.half ? " msf-half" : "") });
    var types = { text: "text", email: "email", phone: "tel", number: "number", date: "date", time: "time", url: "url" };
    switch (f.type) {
      case "heading":
        row.appendChild(h("div", { class: "msf-head" }, [h("b", { text: f.label }), f.help ? h("span", { text: f.help }) : null, h("hr")]));
        return row;
      case "textarea":
        row.appendChild(h("label", { class: "msf-l", for: id }, [f.label, req]));
        row.appendChild(h("textarea", { id: id, name: f.id, rows: 4, placeholder: f.placeholder || false, required: !!f.required }));
        break;
      case "select": {
        row.appendChild(h("label", { class: "msf-l", for: id }, [f.label, req]));
        var sel = h("select", { id: id, name: f.id, required: !!f.required }, [h("option", { value: "", text: f.placeholder || "Choose…" })]);
        (f.options || []).forEach(function (o) { sel.appendChild(h("option", { text: o })); });
        row.appendChild(sel);
        break;
      }
      case "radio":
      case "checkbox": {
        var box = h("div", { class: "msf-opts", role: f.type === "radio" ? "radiogroup" : "group", "aria-label": f.label });
        (f.options || []).forEach(function (o, i) {
          box.appendChild(h("label", { class: "msf-o" }, [h("input", { type: f.type, name: f.id, value: o, required: f.type === "radio" && f.required && i === 0 }), o]));
        });
        row.appendChild(h("div", { class: "msf-l" }, [f.label, req]));
        row.appendChild(box);
        break;
      }
      case "rating": {
        var stars = h("div", { class: "msf-stars", role: "radiogroup", "aria-label": f.label });
        for (var n = 5; n >= 1; n--) {
          var sid = id + "-" + n;
          stars.appendChild(h("input", { type: "radio", id: sid, name: f.id, value: String(n) }));
          stars.appendChild(h("label", { for: sid, title: n + " / 5", "aria-label": n + " stars", text: "★" }));
        }
        row.appendChild(h("div", { class: "msf-l" }, [f.label, req]));
        row.appendChild(h("div", { style: "display:flex" }, [stars]));
        break;
      }
      case "consent":
        row.appendChild(h("label", { class: "msf-consent" }, [h("input", { type: "checkbox", name: f.id, value: "Yes" }), h("span", {}, [f.label, req, help])]));
        return row;
      default:
        row.appendChild(h("label", { class: "msf-l", for: id }, [f.label, req]));
        row.appendChild(h("input", { class: "msf-i", id: id, type: types[f.type] || "text", name: f.id, placeholder: f.placeholder || false, required: !!f.required, inputmode: f.type === "phone" ? "tel" : false }));
    }
    if (help) row.appendChild(help);
    return row;
  }

  function render(el, id) {
    id = id || el.getAttribute("data-minisites-form");
    if (!id || el.__msfDone === id) return;
    el.__msfDone = id;
    addCss();
    el.textContent = "";
    var card = h("div", { class: "msf", "data-theme": el.getAttribute("data-theme") || false });
    el.appendChild(card);
    card.appendChild(h("p", { class: "msf-intro", text: "Loading form…" }));
    getForm(id)
      .then(function (form) {
        card.textContent = "";
        var accent = el.getAttribute("data-accent") || form.accent;
        if (accent) card.style.setProperty("--a", accent);
        if (form.title && el.getAttribute("data-hide-title") == null) card.appendChild(h("h3", { text: form.title }));
        if (form.intro && el.getAttribute("data-hide-title") == null) card.appendChild(h("p", { class: "msf-intro", text: form.intro }));
        var f = h("form", { novalidate: true });
        form.fields.forEach(function (x) { f.appendChild(fieldEl(x)); });
        f.appendChild(h("input", { class: "msf-hp", type: "text", name: "_msf_hp", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" }));
        var err = h("p", { class: "msf-err", role: "alert", hidden: true });
        var btn = h("button", { class: "msf-btn", type: "submit", text: form.submitLabel || "Submit" });
        if (form.active === false) {
          btn.disabled = true;
          err.hidden = false;
          err.textContent = "This form is not taking answers right now.";
        }
        f.appendChild(err);
        f.appendChild(btn);
        card.appendChild(f);
        card.appendChild(h("p", { class: "msf-note" }, ["Form by ", h("a", { href: "https://minisites.codelove.in", target: "_blank", rel: "noopener", text: "MiniSites" })]));
        f.addEventListener("submit", function (e) {
          e.preventDefault();
          var data = readForm(f);
          var bad = Array.prototype.filter.call(f.querySelectorAll("input.msf-i,textarea,select"), function (i) { return !i.checkValidity(); })[0];
          if (bad) {
            err.hidden = false;
            var lab = bad.closest(".msf-row").querySelector(".msf-l");
            err.textContent = (lab ? lab.firstChild.textContent + ": " : "") + (bad.validationMessage || "please check this field.");
            bad.focus();
            return;
          }
          err.hidden = true;
          btn.disabled = true;
          btn.textContent = "Sending…";
          send(id, data)
            .then(function (res) {
              card.textContent = "";
              var again = h("button", { class: "msf-again", type: "button", text: "Send another answer" });
              card.appendChild(h("div", { class: "msf-done", role: "status" }, [h("div", { class: "msf-tick", text: "✓" }), h("p", { text: res.message }), again]));
              again.onclick = function () {
                el.__msfDone = "";
                render(el, id);
              };
              el.dispatchEvent(new CustomEvent("minisites:sent", { bubbles: true }));
            })
            .catch(function (e2) {
              err.hidden = false;
              err.textContent = e2.message;
              btn.disabled = false;
              btn.textContent = form.submitLabel || "Submit";
            });
        });
      })
      .catch(function (e) {
        card.textContent = "";
        card.appendChild(h("p", { class: "msf-err", text: e.message }));
      });
  }

  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.getAttribute && root.getAttribute("data-minisites-form")) render(root);
    Array.prototype.forEach.call(root.querySelectorAll("[data-minisites-form]"), function (el) { render(el); });
  }

  window.MiniSitesForms = { __v: 1, send: send, render: render, scan: function () { scan(document); } };

  function start() {
    scan(document);
    // Sites made with React, Vue… add the box later: draw it when it appears.
    try {
      new MutationObserver(function (list) {
        list.forEach(function (m) {
          Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) scan(n); });
        });
      }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
