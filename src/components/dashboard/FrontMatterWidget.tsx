import { WidgetType } from "@codemirror/view";

class FrontMatterWidget extends WidgetType {
    constructor(private data: Record<string, any>) { super(); }

    eq(other: FrontMatterWidget) {
        return JSON.stringify(this.data) === JSON.stringify(other.data);
    }

    toDOM() {
        const wrap = document.createElement("div");
        wrap.className = "mb-2 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800";

        const table = document.createElement("table");
        table.className = "w-full text-sm";

        Object.entries(this.data).forEach(([key, value]) => {
            const row = document.createElement("tr");
            row.className = "border-b border-slate-100 dark:border-slate-800/60 last:border-0";

            const th = document.createElement("td");
            th.className = "w-1/4 align-top px-3 py-2 font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40";
            th.textContent = key;

            const td = document.createElement("td");
            td.className = "px-3 py-2 text-slate-800 dark:text-slate-200";

            if (Array.isArray(value)) {
                value.forEach(v => {
                    const chip = document.createElement("span");
                    chip.className = "inline-block mr-1.5 mb-1 px-2 py-0.5 rounded-md bg-cyan-100/70 dark:bg-cyan-500/15 text-cyan-900 dark:text-cyan-300 text-xs";
                    chip.textContent = String(v);
                    td.appendChild(chip);
                });
            } else if (value && typeof value === "object") {
                const nested = document.createElement("div");
                nested.className = "space-y-1";
                Object.entries(value).forEach(([nk, nv]) => {
                    const row = document.createElement("div");
                    row.className = "flex gap-2 text-xs";
                    const nkEl = document.createElement("span");
                    nkEl.className = "text-slate-400 dark:text-slate-500 min-w-[70px]";
                    nkEl.textContent = nk;
                    const nvEl = document.createElement("span");
                    nvEl.className = "text-slate-700 dark:text-slate-300";
                    nvEl.textContent = String(nv);
                    row.append(nkEl, nvEl);
                    nested.appendChild(row);
                });
                td.appendChild(nested);
            } else {
                td.textContent = String(value);
            }

            row.append(th, td);
            table.appendChild(row);
        });

        wrap.appendChild(table);
        return wrap;
    }

    ignoreEvent() { return true; }
}

export default FrontMatterWidget